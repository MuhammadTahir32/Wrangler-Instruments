# Observability, Health Probes & Monitoring Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-04`)  
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md)

---

## 1. Observability Architecture Overview

Wrangler Surgical deploys continuous, real-time observability across four telemetry pillars:

| Pillar | Engine | Target | SLA / Threshold |
|---|---|---|---|
| **1. Error Tracking** | Sentry (Edge & Browser) | Unhandled exceptions & runtime errors | 100% capture with aggressive PII scrubbing |
| **2. Synthetic Health** | HTTP Health Probes | `/api/health/live`, `/api/health/ready`, `/api/health` | 60-second ping interval; < 1,500ms response SLA |
| **3. Privacy Analytics** | Cookie-Free Event Hub | Commercial conversion funnels | GDPR/PECR compliant; zero third-party cookies |
| **4. Operational Alerts** | Outbox & 5xx Watchdog | Transactional mail queues & edge 5xx rate | Alert on >= 1 dead-letter or > 1.0% 5xx error rate |

---

## 2. Sentry Error Tracking Configuration

### 2.1 Worker Edge Secret Provisioning
Provision the official Sentry DSN on Cloudflare edge workers:
```bash
# Staging Environment
npx wrangler secret put SENTRY_DSN --env staging

# Production Environment
npx wrangler secret put SENTRY_DSN --env production
```

### 2.2 PII Scrubbing Compliance (GDPR / ISO 13485)
All outgoing Sentry payloads automatically pass through `scrubSensitiveData()` in `src/server/observability/sentry.ts`. This strips:
- Authorization tokens, session cookies, Turnstile secrets, and database service keys.
- Customer passwords, bank wire account numbers, and credit card numbers.
- Patient health identifiers or clinical file names.

---

## 3. Synthetic Health & Uptime Probes

Configure an external monitor (Cloudflare Health Checks, BetterStack, or UptimeRobot) with these probes:

### 3.1 Fast Liveness Probe (`/api/health/live`)
- **URL**: `https://wranglersurgical.com/api/health/live`
- **Method**: `GET`
- **Expected Status**: `HTTP 200 OK`
- **Expected Body**: `{"status": "alive"}`
- **Interval**: 60 seconds
- **Purpose**: Verifies that Cloudflare Worker event loop is active and not deadlocked.

### 3.2 Readiness Probe (`/api/health/ready`)
- **URL**: `https://wranglersurgical.com/api/health/ready`
- **Method**: `GET`
- **Expected Status**: `HTTP 200 OK`
- **Expected Body**: `{"ready": true}`
- **Interval**: 60 seconds
- **Purpose**: Verifies that PostgreSQL connection pools on Supabase are ready to serve queries.

### 3.3 Deep Diagnostic Dossier (`/api/health`)
- **URL**: `https://wranglersurgical.com/api/health`
- **Method**: `GET`
- **Expected Status**: `HTTP 200 OK` (or `503` if database is down)
- **Response**: Full telemetry JSON reporting database latency, storage bucket reachability, and email outbox queue depth.

---

## 4. Privacy-Preserving Commercial Analytics

Track critical medical e-commerce events without cookies or GDPR banner requirements:

| Event Name | Commercial Funnel Milestone | Tracked Properties |
|---|---|---|
| `quote_requested` | B2B RFQ Dossier Transmitted | `quoteId`, `linesCount`, `destinationCountry`, `totalEstimatedUsd` |
| `cod_order_placed` | Domestic COD Order Placed | `orderId`, `deliveryZone`, `totalPkr`, `itemsCount` |
| `catalog_search` | Instrument Catalog Search | `query`, `category`, `resultsCount` |
| `specimen_downloaded`| Compliance Specimen Inspection | `documentType` (`ifu`, `ce_declaration`, `iso_certificate`), `documentId` |

---

## 5. Operational Alerts & Outbox Dead-Letter Watchdog

### 5.1 Outbox Dead-Letter Failure Triage
If an email in `public.email_outbox` reaches `status = 'failed'` after 3 retry attempts:
1. **Trigger**: An automated alert is sent to `export@wranglersurgical.com`.
2. **Investigation Query** in Supabase SQL Editor:
   ```sql
   SELECT id, recipient_email, template_name, error_message, attempts, updated_at
   FROM public.email_outbox
   WHERE status = 'failed'
   ORDER BY updated_at DESC;
   ```
3. **Recovery Procedure**:
   - Verify recipient email validity or Resend API key status.
   - Reset failed row to pending for immediate re-delivery:
     ```sql
     UPDATE public.email_outbox
     SET status = 'pending', attempts = 0, error_message = NULL
     WHERE id = '<FAILED_OUTBOX_ID>';
     ```

### 5.2 5xx Server Error Rate Spike Alerting
- **Threshold**: 5xx error rate `>= 1.0%` over a 5-minute rolling window.
- **Action**: Alert dispatched immediately; engineering checks Sentry error dashboard for root cause stack traces.

---

## 6. Automated Verification & Diagnostics

Run the automated observability auditor anytime:
```bash
pnpm run verify:observability
```
Report artifact is generated at [`data/observability-audit-report.json`](file:///W:/Wrangler/data/observability-audit-report.json).
