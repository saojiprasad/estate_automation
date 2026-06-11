# n8n Workflow Imports

Import the JSON files from `n8n/workflows` into n8n.

Recommended n8n environment variables:

```text
BACKEND_URL=http://backend:4000
BACKEND_JWT=<admin jwt token if calling protected APIs>
```

Workflows:

```text
facebook-lead-processing.json
whatsapp-processing.json
booking-flow.json
follow-up-flow.json
```

The backend contains the main business logic. n8n is used to make webhook processing and scheduled automation visible to non-developers.

