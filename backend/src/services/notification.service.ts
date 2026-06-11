import type { Agent, Appointment, Lead } from "@prisma/client";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { sendGmailMessage } from "./calendar.service.js";

export async function sendTelegramMessage(chatId: string | null | undefined, message: string) {
  const targetChatId = chatId ?? env.TELEGRAM_DEFAULT_CHAT_ID;

  if (!env.TELEGRAM_BOT_TOKEN || !targetChatId) {
    logger.info("Telegram credentials missing; notification logged instead of sent", { message });
    return { mocked: true };
  }

  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: targetChatId,
      text: message
    })
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    logger.error("Telegram notification failed", { status: response.status, payload });
    throw new Error("Failed to send Telegram notification");
  }

  return payload;
}

export async function notifyAgentOfBooking(input: {
  lead: Lead;
  appointment: Appointment;
  agent?: Agent | null;
}) {
  const agent = input.agent;
  const lines = [
    "New Site Visit Booked",
    "",
    `Customer: ${input.lead.name}`,
    `Phone: ${input.lead.phone}`,
    `Project: ${input.lead.projectInterest}`,
    `Budget: ${input.lead.budget ?? "Not provided"}`,
    `Visit: ${input.appointment.slotLabel}`
  ];

  const message = lines.join("\n");

  await Promise.all([
    agent?.email
      ? sendGmailMessage({
          to: agent.email,
          subject: "New Site Visit Booked",
          body: message
        })
      : Promise.resolve(),
    sendTelegramMessage(agent?.telegramChatId, message)
  ]);
}

