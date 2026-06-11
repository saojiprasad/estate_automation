import { prisma } from "../lib/prisma.js";
import { sendWhatsAppText } from "./whatsapp.service.js";

const followUpMessages = [
  {
    offsetMs: 24 * 60 * 60 * 1000,
    message: "Hi {{name}}, would you still like information about {{project}}?"
  },
  {
    offsetMs: 3 * 24 * 60 * 60 * 1000,
    message: "We currently have attractive offers available for {{project}}. Would you like to book a site visit?"
  },
  {
    offsetMs: 7 * 24 * 60 * 60 * 1000,
    message: "We could not reach you about {{project}}. Reply anytime if you want to continue."
  }
];

export async function scheduleInitialFollowUps(leadId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) return;

  const now = Date.now();

  await prisma.followUp.createMany({
    data: followUpMessages.map((item) => ({
      leadId,
      scheduledAt: new Date(now + item.offsetMs),
      message: item.message
        .replace("{{name}}", lead.name)
        .replace("{{project}}", lead.projectInterest)
    })),
    skipDuplicates: true
  });
}

export async function processDueFollowUps(now = new Date()) {
  const due = await prisma.followUp.findMany({
    where: {
      sent: false,
      scheduledAt: {
        lte: now
      },
      lead: {
        status: {
          in: ["NEW", "CONTACTED", "QUALIFIED"]
        }
      }
    },
    include: {
      lead: true
    },
    orderBy: { scheduledAt: "asc" },
    take: 50
  });

  const results = [];

  for (const followUp of due) {
    await sendWhatsAppText(followUp.lead.phone, followUp.message);

    await prisma.$transaction([
      prisma.conversation.create({
        data: {
          leadId: followUp.leadId,
          sender: "BOT",
          message: followUp.message
        }
      }),
      prisma.followUp.update({
        where: { id: followUp.id },
        data: { sent: true }
      })
    ]);

    const ageMs = now.getTime() - followUp.lead.createdAt.getTime();
    if (ageMs >= 7 * 24 * 60 * 60 * 1000) {
      await prisma.lead.update({
        where: { id: followUp.leadId },
        data: { status: "COLD" }
      });
    }

    results.push(followUp.id);
  }

  return {
    processed: results.length,
    followUpIds: results
  };
}

