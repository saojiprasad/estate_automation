import { google } from "googleapis";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

function hasGoogleCredentials() {
  return Boolean(
    env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET &&
      env.GOOGLE_REDIRECT_URI &&
      env.GOOGLE_REFRESH_TOKEN
  );
}

function getOAuthClient() {
  const auth = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_REDIRECT_URI
  );
  auth.setCredentials({ refresh_token: env.GOOGLE_REFRESH_TOKEN });
  return auth;
}

export async function createCalendarEvent(input: {
  summary: string;
  description: string;
  start: Date;
  end: Date;
  attendeeEmail?: string;
}) {
  if (!hasGoogleCredentials()) {
    logger.info("Google Calendar credentials missing; event logged instead of created", input);
    return `mock-calendar-${Date.now()}`;
  }

  const calendar = google.calendar({ version: "v3", auth: getOAuthClient() });

  const event = await calendar.events.insert({
    calendarId: env.GOOGLE_CALENDAR_ID,
    requestBody: {
      summary: input.summary,
      description: input.description,
      start: {
        dateTime: input.start.toISOString()
      },
      end: {
        dateTime: input.end.toISOString()
      },
      attendees: input.attendeeEmail ? [{ email: input.attendeeEmail }] : undefined
    }
  });

  return event.data.id ?? `calendar-${Date.now()}`;
}

export async function sendGmailMessage(input: { to: string; subject: string; body: string }) {
  if (!hasGoogleCredentials() || !env.GMAIL_SENDER_EMAIL) {
    logger.info("Gmail credentials missing; email logged instead of sent", input);
    return { mocked: true };
  }

  const gmail = google.gmail({ version: "v1", auth: getOAuthClient() });
  const rawMessage = [
    `From: ${env.GMAIL_SENDER_EMAIL}`,
    `To: ${input.to}`,
    `Subject: ${input.subject}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    input.body
  ].join("\r\n");

  const raw = Buffer.from(rawMessage)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return gmail.users.messages.send({
    userId: "me",
    requestBody: { raw }
  });
}

