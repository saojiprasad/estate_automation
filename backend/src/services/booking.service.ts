import { prisma } from "../lib/prisma.js";
import type { IntentResult } from "../types/intent.js";
import { getAvailableVisitSlots } from "../utils/date.js";
import { HttpError } from "../utils/http-error.js";
import { createCalendarEvent } from "./calendar.service.js";
import { notifyAgentOfBooking } from "./notification.service.js";
import { sendWhatsAppText } from "./whatsapp.service.js";

export function formatSlotOptions() {
  return getAvailableVisitSlots()
    .map((slot, index) => `${index + 1}. ${slot.label}`)
    .join("\n");
}

export function resolveSlotFromMessage(message: string) {
  const slots = getAvailableVisitSlots();
  const text = message.toLowerCase();
  const number = text.match(/\b([1-5])\b/)?.[1];

  if (number) {
    return slots[Number(number) - 1];
  }

  return slots.find((slot) => text.includes(slot.label.toLowerCase()) || text.includes(slot.day.toLowerCase()));
}

export async function offerVisitSlots(leadId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });

  if (!lead) {
    throw new HttpError(404, "Lead not found");
  }

  const message = ["Great. Please choose a site visit slot:", "", formatSlotOptions()].join("\n");
  await sendWhatsAppText(lead.phone, message);

  await prisma.conversation.create({
    data: {
      leadId,
      sender: "BOT",
      message
    }
  });

  return { message };
}

export async function bookVisit(leadId: string, slotLabel: string) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { assignedAgent: true }
  });

  if (!lead) {
    throw new HttpError(404, "Lead not found");
  }

  const slot = getAvailableVisitSlots().find((item) => item.label.toLowerCase() === slotLabel.toLowerCase());

  if (!slot) {
    throw new HttpError(400, "Invalid visit slot");
  }

  const end = new Date(slot.date);
  end.setHours(end.getHours() + 1);

  const calendarEventId = await createCalendarEvent({
    summary: `Site Visit - ${lead.name} - ${lead.projectInterest}`,
    description: [`Phone: ${lead.phone}`, `Budget: ${lead.budget ?? "Not provided"}`].join("\n"),
    start: slot.date,
    end,
    attendeeEmail: lead.assignedAgent?.email
  });

  const appointment = await prisma.appointment.create({
    data: {
      leadId,
      visitDate: slot.date,
      visitTime: slot.time,
      slotLabel: slot.label,
      calendarEventId,
      status: "BOOKED"
    }
  });

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: { status: "SITE_VISIT_BOOKED" }
    }),
    prisma.conversation.create({
      data: {
        leadId,
        sender: "BOT",
        message: `Your site visit is booked for ${slot.label}. Our sales team will contact you soon.`
      }
    })
  ]);

  await sendWhatsAppText(
    lead.phone,
    `Confirmed. Your site visit for ${lead.projectInterest} is booked for ${slot.label}.`
  );

  await notifyAgentOfBooking({
    lead,
    appointment,
    agent: lead.assignedAgent
  });

  return appointment;
}

export async function handleIntent(leadId: string, intent: IntentResult, customerMessage: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });

  if (!lead) {
    throw new HttpError(404, "Lead not found");
  }

  switch (intent.intent) {
    case "BOOK_VISIT": {
      const slot = resolveSlotFromMessage(customerMessage);
      if (slot) {
        return bookVisit(leadId, slot.label);
      }

      await prisma.lead.update({
        where: { id: leadId },
        data: { status: "QUALIFIED" }
      });
      return offerVisitSlots(leadId);
    }

    case "ASK_PRICE": {
      const message = lead.budget
        ? `The expected budget for ${lead.projectInterest} is around ${lead.budget}. Would you like to book a site visit?`
        : `Pricing depends on unit and availability for ${lead.projectInterest}. Would you like to book a site visit?`;
      await sendWhatsAppText(lead.phone, message);
      return prisma.conversation.create({ data: { leadId, sender: "BOT", message } });
    }

    case "ASK_LOCATION": {
      const message = `Our sales agent will share the exact location for ${lead.projectInterest}. Would you like to schedule a visit this weekend?`;
      await sendWhatsAppText(lead.phone, message);
      return prisma.conversation.create({ data: { leadId, sender: "BOT", message } });
    }

    case "RESCHEDULE": {
      await prisma.lead.update({ where: { id: leadId }, data: { status: "QUALIFIED" } });
      return offerVisitSlots(leadId);
    }

    case "NOT_INTERESTED": {
      await prisma.lead.update({ where: { id: leadId }, data: { status: "LOST" } });
      const message = "No problem. Thank you for your time. Reply here anytime if you need more details later.";
      await sendWhatsAppText(lead.phone, message);
      return prisma.conversation.create({ data: { leadId, sender: "BOT", message } });
    }

    default: {
      const message = "Thanks for your message. Our sales team will review it and get back to you soon.";
      await sendWhatsAppText(lead.phone, message);
      return prisma.conversation.create({ data: { leadId, sender: "BOT", message } });
    }
  }
}

