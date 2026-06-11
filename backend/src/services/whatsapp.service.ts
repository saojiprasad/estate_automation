import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

function toWhatsAppPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export async function sendWhatsAppText(phone: string, message: string) {
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    logger.info("WhatsApp credentials missing; message logged instead of sent", {
      phone,
      message
    });
    return { id: `mock-whatsapp-${Date.now()}`, mocked: true };
  }

  const response = await fetch(
    `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toWhatsAppPhone(phone),
        type: "text",
        text: {
          preview_url: false,
          body: message
        }
      })
    }
  );

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    logger.error("WhatsApp send failed", { status: response.status, payload });
    throw new Error("Failed to send WhatsApp message");
  }

  return payload;
}

export function createLeadGreeting(name: string, project: string) {
  return [
    `Hi ${name},`,
    "",
    `Thank you for your interest in ${project}.`,
    "",
    "When would you like to schedule a site visit?",
    "",
    "1. Today",
    "2. Tomorrow",
    "3. This Weekend"
  ].join("\n");
}

export async function sendLeadGreeting(input: { phone: string; name: string; project: string }) {
  return sendWhatsAppText(input.phone, createLeadGreeting(input.name, input.project));
}

