import { z } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import type { IntentResult } from "../types/intent.js";

const intentSchema = z.object({
  intent: z.enum(["BOOK_VISIT", "ASK_PRICE", "ASK_LOCATION", "NOT_INTERESTED", "RESCHEDULE", "UNKNOWN"]),
  preferred_time: z.string().optional(),
  message: z.string().optional()
});

export function detectIntentHeuristic(message: string): IntentResult {
  const text = message.toLowerCase();

  if (/(not interested|stop|don't call|do not call|no thanks|cancel)/.test(text)) {
    return { intent: "NOT_INTERESTED" };
  }

  if (/(reschedule|change|another time|postpone)/.test(text)) {
    return { intent: "RESCHEDULE" };
  }

  if (/(price|cost|rate|budget|emi|payment|expensive)/.test(text)) {
    return { intent: "ASK_PRICE" };
  }

  if (/(location|address|where|map|distance|near)/.test(text)) {
    return { intent: "ASK_LOCATION" };
  }

  if (/(visit|site|book|schedule|today|tomorrow|weekend|saturday|sunday|\b[1-5]\b)/.test(text)) {
    const preferredTime = text.includes("weekend")
      ? "WEEKEND"
      : text.includes("tomorrow")
        ? "TOMORROW"
        : text.includes("today")
          ? "TODAY"
          : undefined;

    return {
      intent: "BOOK_VISIT",
      preferred_time: preferredTime
    };
  }

  return { intent: "UNKNOWN" };
}

export async function detectCustomerIntent(message: string): Promise<IntentResult> {
  if (!env.OPENAI_API_KEY) {
    return detectIntentHeuristic(message);
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You classify real estate WhatsApp replies. Return compact JSON only with intent and optional preferred_time. Valid intents: BOOK_VISIT, ASK_PRICE, ASK_LOCATION, NOT_INTERESTED, RESCHEDULE, UNKNOWN."
        },
        {
          role: "user",
          content: message
        }
      ]
    })
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    logger.error("OpenAI intent detection failed; falling back to heuristic", {
      status: response.status,
      payload
    });
    return detectIntentHeuristic(message);
  }

  try {
    const content = payload.choices?.[0]?.message?.content ?? "{}";
    return intentSchema.parse(JSON.parse(content));
  } catch (error) {
    logger.warn("OpenAI returned unparseable intent; falling back to heuristic", { error, payload });
    return detectIntentHeuristic(message);
  }
}

