# RealEstate Lead Automation System - Run Commands and Client Setup Guide

This guide is for setting up the RealEstate Lead Automation System on another machine. Nothing needs to be installed on the current machine.

The project idea is a local production-style app that receives Facebook leads, sends WhatsApp messages, uses AI to understand replies, books site visits, updates Google Calendar, notifies agents, and follows up automatically.

## 1. What This Project Does

The system automates the full real estate lead journey:

1. A customer submits a Facebook Lead Form.
2. The backend receives the lead through `/webhooks/facebook`.
3. The lead is saved in PostgreSQL using Prisma.
4. WhatsApp Business Cloud API sends an instant message to the customer.
5. The customer replies on WhatsApp.
6. The backend receives the reply through `/webhooks/whatsapp`.
7. OpenAI detects the customer's intent, such as booking a visit, asking price, asking location, rescheduling, or not interested.
8. If the customer wants a site visit, the app offers available slots.
9. After slot selection, Google Calendar creates the site visit event.
10. The sales agent receives notifications by Gmail and Telegram.
11. If the customer becomes inactive, the follow-up engine sends reminders after 24 hours, 3 days, and 7 days.
12. The frontend dashboard lets the sales team view leads, statuses, conversations, appointments, and follow-ups.

## 2. Recommended Project Structure

Create the project with this structure:

```text
real-estate-automation/
  backend/
  frontend/
  n8n/
  docker/
  docs/
  docker-compose.yml
  README.md
  .env.example
```

Backend:

```text
backend/
  src/
    app.ts
    server.ts
    routes/
    controllers/
    services/
    middleware/
    prisma/
    webhooks/
    jobs/
    utils/
  prisma/
    schema.prisma
    seed.ts
  tests/
  package.json
  tsconfig.json
```

Frontend:

```text
frontend/
  src/
    pages/
    components/
    services/
    hooks/
    types/
    App.tsx
    main.tsx
  package.json
  vite.config.ts
```

## 3. Commands To Run On Another Machine

Run these commands on the machine where you want to install and run the project.

### Option A: Run With Docker Compose

Use this if you want the easiest client deployment.

```bash
git clone <YOUR_PROJECT_REPOSITORY_URL>
cd real-estate-automation
cp .env.example .env
```

Edit `.env` and add all required API keys.

Then run:

```bash
docker compose up --build
```

If your Docker uses the old command format:

```bash
docker-compose up --build
```

Open:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:4000
n8n:      http://localhost:5678
```

To stop the project:

```bash
docker compose down
```

To stop and delete the database volume:

```bash
docker compose down -v
```

### Option B: Run Manually Without Docker

Install these on the other machine:

```text
Node.js 20+
PostgreSQL 15+
n8n
Git
```

Then run:

```bash
git clone <YOUR_PROJECT_REPOSITORY_URL>
cd real-estate-automation
cp .env.example .env
```

Install backend dependencies:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

In a second terminal, run the frontend:

```bash
cd frontend
npm install
npm run dev
```

In a third terminal, run n8n:

```bash
n8n start
```

## 4. Environment Variables Needed In `.env`

Create `.env` from `.env.example` and fill these values.

```env
# App
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:4000

# Database
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/real_estate_automation

# JWT
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

# Facebook Lead Ads
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
FACEBOOK_API_VERSION=v20.0
FACEBOOK_VERIFY_TOKEN=
FACEBOOK_PAGE_ACCESS_TOKEN=
FACEBOOK_PAGE_ID=

# WhatsApp Business Cloud API
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_VERIFY_TOKEN=
WHATSAPP_API_VERSION=v20.0

# OpenAI
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# Google Calendar and Gmail
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
GOOGLE_REFRESH_TOKEN=
GOOGLE_CALENDAR_ID=
GMAIL_SENDER_EMAIL=

# Telegram
TELEGRAM_BOT_TOKEN=
TELEGRAM_DEFAULT_CHAT_ID=

# n8n
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=change_this_password
N8N_WEBHOOK_URL=http://localhost:5678

# Security
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

For local manual PostgreSQL, use this instead:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/real_estate_automation
```

## 5. Where To Get Each API Key

### Facebook Lead Ads API

Needed values:

```text
FACEBOOK_APP_ID
FACEBOOK_APP_SECRET
FACEBOOK_API_VERSION
FACEBOOK_VERIFY_TOKEN
FACEBOOK_PAGE_ACCESS_TOKEN
FACEBOOK_PAGE_ID
```

Where to get them:

```text
https://developers.facebook.com/
```

Steps:

1. Create a Meta Developer account.
2. Create an app.
3. Add Facebook Login or Webhooks if required by your app flow.
4. Connect the client's Facebook Page.
5. Generate a Page Access Token with lead access permissions.
6. Subscribe the app to Leadgen webhooks.
7. Use your own random string as `FACEBOOK_VERIFY_TOKEN`.

Client requirement:

The client must have admin access to the Facebook Page and the Facebook Ad Account running lead ads.

### WhatsApp Business Cloud API

Needed values:

```text
WHATSAPP_ACCESS_TOKEN
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_BUSINESS_ACCOUNT_ID
WHATSAPP_VERIFY_TOKEN
```

Where to get them:

```text
https://developers.facebook.com/docs/whatsapp/cloud-api
https://business.facebook.com/
```

Steps:

1. Create or use the client's Meta Business account.
2. Add WhatsApp Business Cloud API to the Meta app.
3. Add or verify a WhatsApp phone number.
4. Get the Phone Number ID and WhatsApp Business Account ID.
5. Generate a permanent or system-user access token.
6. Configure webhook callback URL: `<BACKEND_URL>/webhooks/whatsapp`.
7. Use your own random string as `WHATSAPP_VERIFY_TOKEN`.

Client requirement:

The client needs a verified business account for production WhatsApp messaging. Message templates may need Meta approval.

### OpenAI API

Needed values:

```text
OPENAI_API_KEY
OPENAI_MODEL
```

Where to get them:

```text
https://platform.openai.com/api-keys
```

Steps:

1. Create or sign in to an OpenAI Platform account.
2. Add billing.
3. Create an API key.
4. Add the key to `.env`.

Recommended model:

```env
OPENAI_MODEL=gpt-4o-mini
```

Use OpenAI for:

```text
Intent detection
Reply classification
Conversation summarization
Suggested agent notes
```

### Google Calendar API And Gmail API

Needed values:

```text
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI
GOOGLE_REFRESH_TOKEN
GOOGLE_CALENDAR_ID
GMAIL_SENDER_EMAIL
```

Where to get them:

```text
https://console.cloud.google.com/
```

Steps:

1. Create a Google Cloud project.
2. Enable Google Calendar API.
3. Enable Gmail API.
4. Configure OAuth consent screen.
5. Create OAuth 2.0 credentials.
6. Generate a refresh token for the Google account that owns the calendar and sends emails.
7. Copy the target calendar ID from Google Calendar settings.

Use Google Calendar for:

```text
Creating site visit events
Updating rescheduled visits
Storing calendar event IDs
```

Use Gmail for:

```text
Sending booking notifications to agents
Sending internal status updates
```

### Telegram Bot API

Needed values:

```text
TELEGRAM_BOT_TOKEN
TELEGRAM_DEFAULT_CHAT_ID
```

Where to get them:

```text
https://t.me/BotFather
```

Steps:

1. Open Telegram.
2. Start a chat with BotFather.
3. Create a bot using `/newbot`.
4. Copy the bot token.
5. Add the bot to the agent group or send it a message directly.
6. Get the chat ID using the Telegram `getUpdates` API.

Example:

```bash
curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates"
```

Use Telegram for:

```text
Instant agent notifications
New booking alerts
Hot lead alerts
```

### n8n

Needed values:

```text
N8N_BASIC_AUTH_USER
N8N_BASIC_AUTH_PASSWORD
N8N_WEBHOOK_URL
```

Where to get n8n:

```text
https://n8n.io/
```

Use n8n for visual workflows:

```text
Facebook Lead Processing
WhatsApp Processing
Booking Flow
Follow-Up Flow
```

For local Docker:

```text
http://localhost:5678
```

For production:

Use a real domain, for example:

```text
https://automation.clientdomain.com
```

## 6. Main Backend APIs

Lead APIs:

```text
POST   /api/leads
GET    /api/leads
GET    /api/leads/:id
PATCH  /api/leads/:id/status
```

Webhook APIs:

```text
POST   /webhooks/facebook
GET    /webhooks/facebook
POST   /webhooks/whatsapp
GET    /webhooks/whatsapp
```

Authentication APIs:

```text
POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me
```

Appointment APIs:

```text
GET    /api/appointments
POST   /api/appointments
PATCH  /api/appointments/:id
```

Conversation APIs:

```text
GET    /api/leads/:id/conversations
POST   /api/leads/:id/conversations
```

## 7. Database Tables

Recommended Prisma models:

```text
Lead
Conversation
Appointment
Agent
FollowUp
User
```

Lead statuses:

```text
NEW
CONTACTED
QUALIFIED
SITE_VISIT_BOOKED
VISITED
COLD
LOST
```

Conversation senders:

```text
CUSTOMER
BOT
AGENT
```

## 8. n8n Workflows To Import

Create or import these workflows in n8n:

```text
1. Facebook Lead Processing
2. WhatsApp Processing
3. Booking Flow
4. Follow-Up Flow
```

Workflow 1: Facebook Lead Processing

```text
Webhook
Validate Payload
Save Lead In Backend
Send WhatsApp Message
Create Follow-Up Schedule
```

Workflow 2: WhatsApp Processing

```text
Webhook
Save Conversation
OpenAI Intent Detection
Route By Intent
Send WhatsApp Reply
```

Workflow 3: Booking Flow

```text
Intent BOOK_VISIT
Offer Available Slots
Customer Chooses Slot
Create Google Calendar Event
Update Appointment
Notify Agent By Gmail
Notify Agent By Telegram
```

Workflow 4: Follow-Up Flow

```text
Cron Trigger
Find Inactive Leads
Send Reminder
Update Lead Status
Notify Agent If Needed
```

## 9. How To Set This Up For A Client

Use this deployment checklist:

1. Buy or select a domain for the client.
2. Create a production server, for example AWS, DigitalOcean, Render, Railway, or a VPS.
3. Install Docker and Docker Compose on the server.
4. Clone the project repository.
5. Create a production `.env` file.
6. Add the client's Meta, WhatsApp, OpenAI, Google, Gmail, and Telegram credentials.
7. Start the app using `docker compose up -d --build`.
8. Point the domain to the server.
9. Add SSL using a reverse proxy such as Nginx Proxy Manager, Caddy, Traefik, or Cloudflare Tunnel.
10. Configure Facebook Lead webhook URL:

```text
https://api.clientdomain.com/webhooks/facebook
```

11. Configure WhatsApp webhook URL:

```text
https://api.clientdomain.com/webhooks/whatsapp
```

12. Import n8n workflows.
13. Test one Facebook lead form submission.
14. Test one WhatsApp reply.
15. Test one site visit booking.
16. Confirm the Google Calendar event is created.
17. Confirm Gmail and Telegram notifications are received.
18. Train the client's sales team on the dashboard.

## 10. How To Sell This To A Real Estate Client

Position it as a lead conversion automation system, not just a software dashboard.

Main sales pitch:

```text
This system helps real estate teams respond to Facebook leads instantly, qualify customers automatically, book site visits on WhatsApp, remind inactive leads, and notify sales agents without manual follow-up.
```

Client benefits:

```text
Faster response time
More site visits booked
Less manual calling and WhatsApp typing
No missed leads
Central dashboard for all leads
Automatic reminders
Better agent accountability
Better reporting for marketing spend
```

Problem it solves:

```text
Most real estate businesses lose leads because the sales team replies late, forgets follow-ups, or does not track the full customer conversation. This system responds immediately and keeps the lead moving until a site visit is booked.
```

Good client types:

```text
Builders
Real estate agencies
Property consultants
Channel partners
Broker teams
Marketing agencies that run property ads
```

Pricing ideas:

```text
Setup fee:        charge for installation, configuration, and deployment
Monthly fee:      charge for hosting, maintenance, monitoring, and small changes
Per-location fee: charge extra for multiple projects or branches
Customization:    charge separately for custom CRM, reports, or workflows
```

Example pricing:

```text
Small client:   setup + monthly maintenance
Medium client:  setup + monthly + per project
Large client:   setup + monthly + custom integrations
```

Important note:

API usage costs are separate. The client should pay directly for Meta WhatsApp messages, OpenAI usage, server hosting, and any Google or third-party services.

## 11. Client Demo Script

Use this demo flow:

1. Show a sample Facebook lead form submission.
2. Show the lead appearing in the dashboard.
3. Show instant WhatsApp message sent to the customer.
4. Reply as the customer: `This weekend works for me`.
5. Show AI detecting booking intent.
6. Show available site visit slots.
7. Select a slot.
8. Show Google Calendar event created.
9. Show Telegram notification to the sales agent.
10. Show Gmail notification to the sales agent.
11. Show lead status changed to `SITE_VISIT_BOOKED`.
12. Show follow-up timeline.

## 12. Production Checklist

Before giving the project to a client, confirm:

```text
Production `.env` is complete
Database backups are enabled
SSL is active
Webhook URLs are public HTTPS URLs
Facebook webhook verification passes
WhatsApp webhook verification passes
WhatsApp message templates are approved
OpenAI API billing is active
Google OAuth refresh token works
Telegram bot can message the correct agent/group
Admin login is changed from default credentials
Rate limiting is enabled
CORS is restricted to the client domain
Logs are monitored
Seed/test data is removed from production
```

## 13. Common Problems And Fixes

Problem:

```text
Facebook webhook verification fails.
```

Fix:

```text
Check that the verify token in Meta matches FACEBOOK_VERIFY_TOKEN exactly.
Make sure the backend is reachable on HTTPS.
```

Problem:

```text
WhatsApp messages are not sending.
```

Fix:

```text
Check WHATSAPP_ACCESS_TOKEN.
Check WHATSAPP_PHONE_NUMBER_ID.
Check that the recipient number includes country code.
Check if an approved template is required.
```

Problem:

```text
OpenAI intent detection fails.
```

Fix:

```text
Check OPENAI_API_KEY.
Check API billing.
Check the selected OPENAI_MODEL.
Log the raw AI response before parsing JSON.
```

Problem:

```text
Google Calendar event is not created.
```

Fix:

```text
Check GOOGLE_REFRESH_TOKEN.
Check GOOGLE_CALENDAR_ID.
Confirm Calendar API is enabled.
Confirm the OAuth account has calendar access.
```

Problem:

```text
n8n webhook does not trigger.
```

Fix:

```text
Use the production webhook URL, not the test webhook URL.
Activate the workflow.
Make sure N8N_WEBHOOK_URL is public if Meta needs to call it.
```

## 14. What To Tell The Client Before Starting

Ask the client for:

```text
Facebook Page admin access
Facebook Ad Account access
Meta Business Manager access
WhatsApp Business number
Google account for Calendar and Gmail
Sales agent names, emails, and phone numbers
Telegram group or agent Telegram accounts
List of projects/properties
Site visit available slots
Lead form fields
Message templates
Domain or hosting preference
```

## 15. Delivery Package For Client

Give the client:

```text
Live app URL
Admin login
Dashboard training
Webhook setup proof
API credentials handover checklist
n8n workflow export
Backup and maintenance plan
Monthly support terms
```

## 16. Quick Start Summary

For Docker:

```bash
git clone <YOUR_PROJECT_REPOSITORY_URL>
cd real-estate-automation
cp .env.example .env
# Fill .env values
docker compose up --build
```

For manual development:

```bash
git clone <YOUR_PROJECT_REPOSITORY_URL>
cd real-estate-automation
cp .env.example .env
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

Then in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Important:

The current machine was not used to install dependencies. Run the install and Docker commands only on the other machine where you want to start the project.
