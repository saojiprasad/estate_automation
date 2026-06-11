# Architecture

## System Flow

```text
Facebook Lead Form
  -> Backend /webhooks/facebook
  -> PostgreSQL Lead
  -> WhatsApp Business Cloud API
  -> Customer Reply
  -> Backend /webhooks/whatsapp
  -> OpenAI Intent Detection
  -> Booking Service
  -> Google Calendar
  -> Gmail + Telegram Agent Notifications
  -> Follow-Up Engine
  -> React Dashboard
```

## Services

Backend:

```text
Express API
Prisma ORM
PostgreSQL
JWT authentication
Webhook verification
Integration services
Follow-up jobs
```

Frontend:

```text
React
TypeScript
Vite
Dashboard pages
Lead detail view
Calendar view
```

Automation:

```text
n8n importable workflow JSON files
```

## Integration Boundaries

Facebook and WhatsApp call the backend through HTTPS webhooks.

The backend owns database writes, AI intent detection, appointment booking, and notifications.

n8n can call the backend APIs for visual automation workflows, but the backend also contains the core logic so the system can run without depending only on n8n.

