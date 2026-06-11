# Client Setup Guide

Use this checklist when deploying the system for a real estate client.

## Client Access Needed

Ask the client for:

```text
Meta Business Manager access
Facebook Page admin access
Facebook Ad Account access
WhatsApp Business phone number
Google account for Calendar and Gmail
Sales agent names, emails, phone numbers, and Telegram chat IDs
Project/property names
Available site visit slots
Approved WhatsApp templates
Domain name or hosting access
```

## Production Setup

1. Create a server with Docker installed.
2. Clone this repository.
3. Copy `.env.example` to `.env`.
4. Add all API credentials.
5. Run `docker compose up -d --build`.
6. Put the backend behind HTTPS.
7. Set Facebook webhook to `https://api.clientdomain.com/webhooks/facebook`.
8. Set WhatsApp webhook to `https://api.clientdomain.com/webhooks/whatsapp`.
9. Import n8n workflows from `n8n/workflows`.
10. Test a full lead-to-booking flow.

## Selling Points

Position this as a lead conversion automation system.

```text
Instant response to Facebook leads
Automated WhatsApp qualification
AI intent detection
Automatic site visit booking
Calendar event creation
Sales agent alerts
Follow-up reminders
Dashboard for tracking every lead
```

## Billing Suggestion

Charge separately for:

```text
Setup and deployment
Monthly hosting and maintenance
Workflow customization
Additional projects or branches
API usage costs
WhatsApp conversation costs
```

