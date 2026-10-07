# Environments & Secrets Architecture
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P2-05`)
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§2)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md)

---

## 1. Environment Topology

Wrangler Surgical Instruments operates across 3 isolated deployment tiers:

| Tier | Cloudflare Worker | Supabase Postgres | Domain / Origin | Purpose |
|---|---|---|---|---|
| **Development** | Local `wrangler dev` (port 3000) | Local / Shared Staging DB | `http://localhost:3000` | Feature development & local testing |
| **Staging** | `wrangler-surgical-staging` | Dedicated Staging Project | `https://staging.wranglersurgical.com` | Client review, test COD orders, RFQ testing |
| **Production** | `wrangler-surgical-prod` | Dedicated Production Project | `https://wranglersurgical.com` | High-availability live commerce & export portal |

---

## 2. Secrets Segmentation & Fail-Fast Validation

To eliminate security vulnerabilities, variables are strictly partitioned into two categories:

### 2.1 Public Client Variables (`src/lib/env.ts`)
* Prefixed with `PUBLIC_` or `VITE_PUBLIC_`.
* Bundled into browser assets.
* Contains non-sensitive metadata: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_SITE_URL`.

### 2.2 Server-Only Secrets (`src/server/env.ts`)
* Validated with Zod on the Cloudflare Worker edge runtime.
* Strictly excluded from client-side bundles via tree-shaking and runtime isolation.
* Secrets:
  * `SUPABASE_SERVICE_ROLE_KEY`: Master service-role key for backend operations.
  * `CLOUDFLARE_TURNSTILE_SECRET_KEY`: Turnstile bot verification secret.
  * `SESSION_SECRET`: Cryptographic secret for signing session cookies.
  * `RESEND_API_KEY`: API key for sending transactional proforma and order emails.
  * `SUPPORT_NOTIFICATION_EMAIL`: Internal notification recipient address.

---

## 3. Secret Management Workflows

1. **Local Development:**
   * Public variables live in `.env.example` ➔ copied locally to `.env.local`.
   * Server secrets live in `.dev.vars.example` ➔ copied locally to `.dev.vars`.
   * Both `.env*` and `.dev.vars*` are permanently ignored by [`.gitignore`](file:///W:/Wrangler/.gitignore).
2. **Staging & Production Deployment:**
   * Secrets are set directly on Cloudflare Workers via Wrangler CLI:
     ```bash
     wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env staging
     wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env production
     ```
   * Secrets are never written to disk on build runners or in continuous integration logs.
