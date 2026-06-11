import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { handleIntent } from "../services/booking.service.js";
import { detectCustomerIntent } from "../services/openai.service.js";
import { scheduleInitialFollowUps } from "../services/followup.service.js";
import { createLead, findLeadByPhone } from "../services/lead.service.js";
import { sendLeadGreeting } from "../services/whatsapp.service.js";
import { HttpError } from "../utils/http-error.js";

function verifyMetaChallenge(req: Request, expectedToken: string) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && challenge && (!expectedToken || token === expectedToken)) {
    return String(challenge);
  }

  throw new HttpError(403, "Webhook verification failed");
}

function mapFieldData(fieldData: Array<{ name: string; values?: string[]; value?: string }>) {
  const result: Record<string, string> = {};

  for (const field of fieldData) {
    const value = field.values?.[0] ?? field.value;
    if (!value) continue;

    const key = field.name.toLowerCase();

    if (key.includes("name")) result.name = value;
    if (key.includes("phone") || key.includes("mobile")) result.phone = value;
    if (key.includes("project") || key.includes("property")) result.projectInterest = value;
    if (key.includes("budget")) result.budget = value;
  }

  return result;
}

function extractFacebookLead(body: any) {
  if (body?.name && body?.phone) {
    return {
      name: body.name,
      phone: body.phone,
      projectInterest: body.projectInterest ?? body.project_interest ?? body.project ?? "General Enquiry",
      budget: body.budget
    };
  }

  const changes = body?.entry?.flatMap((entry: any) => entry.changes ?? []) ?? [];
  const leadValue = changes.map((change: any) => change.value).find(Boolean);

  if (leadValue?.field_data) {
    const mapped = mapFieldData(leadValue.field_data);
    if (mapped.name && mapped.phone) return mapped;
  }

  return null;
}

function extractFacebookLeadgenId(body: any) {
  const changes = body?.entry?.flatMap((entry: any) => entry.changes ?? []) ?? [];
  const leadValue = changes.map((change: any) => change.value).find(Boolean);
  return leadValue?.leadgen_id;
}

async function fetchFacebookLeadDetails(leadgenId: string) {
  if (!env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    throw new HttpError(
      400,
      "Facebook sent a leadgen_id, but FACEBOOK_PAGE_ACCESS_TOKEN is missing. Add it to .env so the backend can fetch lead form field data."
    );
  }

  const url = new URL(`https://graph.facebook.com/${env.FACEBOOK_API_VERSION}/${leadgenId}`);
  url.searchParams.set("fields", "field_data,created_time");
  url.searchParams.set("access_token", env.FACEBOOK_PAGE_ACCESS_TOKEN);

  const response = await fetch(url);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new HttpError(502, "Unable to fetch Facebook lead details", payload);
  }

  if (!payload?.field_data) {
    throw new HttpError(400, "Facebook lead details did not include field_data", payload);
  }

  const mapped = mapFieldData(payload.field_data);

  if (!mapped.name || !mapped.phone) {
    throw new HttpError(400, "Facebook lead field_data is missing name or phone", payload);
  }

  return mapped;
}

function extractWhatsAppMessages(body: any) {
  if (body?.phone && body?.message) {
    return [
      {
        phone: body.phone,
        name: body.name ?? "WhatsApp Lead",
        message: body.message,
        raw: body
      }
    ];
  }

  const messages = [];
  const entries = body?.entry ?? [];

  for (const entry of entries) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const contactName = value?.contacts?.[0]?.profile?.name;

      for (const message of value?.messages ?? []) {
        const text =
          message.text?.body ??
          message.button?.text ??
          message.interactive?.button_reply?.title ??
          message.interactive?.list_reply?.title;

        if (message.from && text) {
          messages.push({
            phone: message.from,
            name: contactName ?? "WhatsApp Lead",
            message: text,
            raw: message
          });
        }
      }
    }
  }

  return messages;
}

export async function verifyFacebookWebhook(req: Request, res: Response) {
  res.status(200).send(verifyMetaChallenge(req, env.FACEBOOK_VERIFY_TOKEN));
}

export async function receiveFacebookLead(req: Request, res: Response) {
  let leadInput = extractFacebookLead(req.body);

  if (!leadInput) {
    const leadgenId = extractFacebookLeadgenId(req.body);

    if (!leadgenId) {
      throw new HttpError(400, "Invalid Facebook lead payload");
    }

    leadInput = await fetchFacebookLeadDetails(leadgenId);
  }

  const lead = await createLead({
    ...leadInput,
    source: "FACEBOOK"
  });

  await scheduleInitialFollowUps(lead.id);

  const greeting = await sendLeadGreeting({
    phone: lead.phone,
    name: lead.name,
    project: lead.projectInterest
  });

  await prisma.conversation.create({
    data: {
      leadId: lead.id,
      sender: "BOT",
      message: `Initial WhatsApp greeting sent for ${lead.projectInterest}.`,
      metadata: greeting
    }
  });

  res.status(201).json({ lead });
}

export async function verifyWhatsAppWebhook(req: Request, res: Response) {
  res.status(200).send(verifyMetaChallenge(req, env.WHATSAPP_VERIFY_TOKEN));
}

export async function receiveWhatsAppMessage(req: Request, res: Response) {
  const incomingMessages = extractWhatsAppMessages(req.body);

  if (incomingMessages.length === 0) {
    throw new HttpError(400, "No WhatsApp text messages found");
  }

  const processed = [];

  for (const incoming of incomingMessages) {
    let lead = await findLeadByPhone(incoming.phone);

    if (!lead) {
      lead = await createLead({
        name: incoming.name,
        phone: incoming.phone,
        projectInterest: "WhatsApp Enquiry",
        source: "WHATSAPP"
      });
      await scheduleInitialFollowUps(lead.id);
    }

    await prisma.$transaction([
      prisma.conversation.create({
        data: {
          leadId: lead.id,
          sender: "CUSTOMER",
          message: incoming.message,
          metadata: incoming.raw
        }
      }),
      prisma.lead.update({
        where: { id: lead.id },
        data: {
          lastMessageAt: new Date(),
          status: lead.status === "NEW" ? "CONTACTED" : lead.status
        }
      })
    ]);

    const intent = await detectCustomerIntent(incoming.message);
    await handleIntent(lead.id, intent, incoming.message);

    processed.push({
      leadId: lead.id,
      intent
    });
  }

  res.json({ processed });
}
