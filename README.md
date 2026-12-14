# AI Lead Triage

Reads incoming leads from email, web forms and WhatsApp, extracts the details, scores them Hot / Warm / Cold / Spam, files them in a CRM and drafts a reply for approval.

**Live demo:** https://deeloc206.github.io/ai-lead-triage/ (press **▶ Play the demo** for a 30-second walkthrough, then try it yourself)

> Demo project with sample data (a fictional estate agency). The live demo uses an in-browser extraction and scoring engine so it works without API keys; in production Claude or OpenAI returns the same fields through a JSON schema in the n8n workflow in `n8n/`.

## The problem
Leads arrive in several places, mixed with spam. Hot leads wait hours while someone sorts the inbox by hand.

## What it does
- Extracts name, email, phone, intent, property, budget and timeline into fixed fields
- Scores readiness 0-100 with readable reasons; rules are plain English and easy to change
- Adds the lead to a CRM sheet (or HubSpot, Pipedrive, GoHighLevel, Airtable)
- Saves a reply in the sender's language as a Gmail draft for one-click approval
- Pings the agent on WhatsApp for hot leads; spam is filtered out

## How it works
```mermaid
flowchart LR
  E[Gmail] --> N[n8n]
  F[Website form] --> N
  N --> A[Claude + JSON schema]
  A -->|Spam| X[Ignore]
  A -->|Lead| C[(CRM sheet)]
  C --> D[Gmail draft reply]
  D -->|Hot| H[WhatsApp ping to agent]
```

## Stack
n8n · Gmail · form webhook · Claude or OpenAI (structured output) · Google Sheets or any CRM · WhatsApp Cloud API

## Repository
| Path | What |
|---|---|
| `index.html`, `app.js`, `engine.js`, `guide.js`, `guide.css` | Live demo page with the guided walkthrough (static, GitHub Pages) |
| `n8n/lead-triage.json` | Workflow |

## Run the demo locally
Open `index.html`, or run `npx serve .`.

## Deploy
1. n8n env vars: `BUSINESS_NAME`, `AGENT_NAME`, `AGENT_PHONE`, `CRM_SHEET_ID`, `WA_PHONE_NUMBER_ID`.
2. Credentials: Gmail, Google Sheets, Anthropic, WhatsApp Header Auth.
3. Import `n8n/lead-triage.json`, activate, and point your website form to `/webhook/lead-form`.

The workflow is a template checked for structure; connect your own credentials and test before going live.

## License
MIT
