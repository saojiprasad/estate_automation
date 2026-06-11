# RealEstate Lead Automation System

Production-style local application for converting Facebook real estate leads into booked site visits using WhatsApp, OpenAI, Google Calendar, Gmail, Telegram, n8n, PostgreSQL, Express, Prisma, React, and Docker.

## What It Automates

1. Receives Facebook Lead Ads webhook payloads.
2. Stores leads in PostgreSQL.
3. Sends an instant WhatsApp response.
4. Reads customer replies from WhatsApp webhooks.
5. Uses OpenAI to detect customer intent.
6. Offers site visit slots and books appointments.
7. Creates Google Calendar events.
8. Notifies sales agents by Gmail and Telegram.
9. Sends automatic follow-ups to inactive leads.
10. Shows leads, conversations, bookings, and follow-up status in a React dashboard.

## Run On Another Machine

```bash
git clone <YOUR_PROJECT_REPOSITORY_URL>
cd real-estate-automation
cp .env.example .env
```

Fill the `.env` file, then run:

```bash
docker compose up --build
```

Open:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:4000
n8n:      http://localhost:5678
```

Default seeded admin login:

```text
Email:    admin@example.com
Password: Admin123!
```

## Manual Development

Backend:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

n8n:

```bash
n8n start
```

## Environment Variables

Copy `.env.example` to `.env`. Required production services:

```text
Meta Facebook Lead Ads API
WhatsApp Business Cloud API
OpenAI API
Google Calendar API
Gmail API
Telegram Bot API
n8n
PostgreSQL
```

Detailed credential instructions are in:

```text
WHAT_COMMANDS_TO_RUN_AND_CLIENT_SETUP_GUIDE.md
docs/CLIENT_SETUP.md
```

## Main API Endpoints

```text
POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me

POST   /api/leads
GET    /api/leads
GET    /api/leads/:id
PATCH  /api/leads/:id/status

GET    /api/appointments
POST   /api/appointments
PATCH  /api/appointments/:id

GET    /webhooks/facebook
POST   /webhooks/facebook
GET    /webhooks/whatsapp
POST   /webhooks/whatsapp
```

## n8n Workflows

Import JSON workflows from:

```text
n8n/workflows/
```

Workflows included:

```text
facebook-lead-processing.json
whatsapp-processing.json
booking-flow.json
follow-up-flow.json
```

## Notes

If third-party API keys are not configured, the backend logs the missing integration and uses safe local behavior where possible. This lets the local demo run while still supporting real production integrations once credentials are added.

