# AI Enterprise Outreach & Compliance Simulator

A production-style **enterprise outreach simulator** that demonstrates how to deploy AI-driven messaging **with compliance guardrails** and **audit-ready logs**.

This project is built to mirror the day-to-day work of a **Forward Deployed Engineer**: ingest messy customer data, apply customer-specific policies, generate safe messages, simulate delivery failures, and produce evidence trails.

## What it does

- **Customer Intake**: upload/paste a CSV and validate contact coverage
- **Compliance Rules**: configure a do-not-contact list, contact windows, forbidden phrases, escalation triggers, and SMS opt-out requirements
- **Outreach Simulation**: generate channel decisions (voice/SMS/email), create policy-safe messages, inject realistic delivery failures (queued/failed), and compute metrics
- **Audit Log**: export results as **JSON/CSV** for traceability

## Tech stack

- Next.js (App Router) + TypeScript
- TailwindCSS
- Zod (API payload validation)
- Papaparse (CSV parsing)

## Quickstart

```bash
# 1) Install
npm install

# 2) Run
npm run dev

# 3) Open
http://localhost:3000
```

## Demo data

- Download sample CSV from the UI (“Download sample CSV”) or open:
  - `public/sample_customers.csv`
- Optional sample rules JSON:
  - `public/sample_rules.json`

## API

### `POST /api/simulate`
Payload:
- `customers`: list of customer objects
- `rules`: compliance rules
- `scenario`: tone/purpose/companyName/touches

Returns:
- `metrics` summary
- per-customer `attempts` (audit entries)

## Notes

- The message generator is intentionally **deterministic** (safe by default), but the structure is designed so you can swap in an LLM provider later.

