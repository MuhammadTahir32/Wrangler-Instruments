# Production Environments & Deployment Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-01`)
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md)

---

## 1. Environment Topology

Wrangler Surgical operates across three strictly isolated deployment tiers:

| Tier | Cloudflare Worker | Supabase PostgreSQL | Domain / Origin | Cache Purge Mode | Purpose |
|---|---|---|---|---|---|
| **Development** | `wrangler-surgical` | Local / Staging DB | `http://localhost:3000` | `urls` | Local development & unit/E2E test runs |
| **Staging** | `wrangler-surgical-staging` | Dedicated Staging Project | `https://staging.wranglersurgical.com` | `urls` | Client review, test COD orders, RFQ workflow validation |
| **Production** | `wrangler-surgical-prod` | Dedicated Production Project | `https://wranglersurgical.com` | `auto` | High-availability live medical commerce & export portal |

---

## 2. Secrets Management & Provisioning Matrix

### 2.1 Public Client Variables (Bundled into Browser)
*Validated in `src/lib/env.ts` with strict Zod parsing:*
- `PUBLIC_SUPABASE_URL`: Supabase project HTTPS endpoint.
- `PUBLIC_SUPABASE_ANON_KEY`: Supabase client anonymous API key.
- `PUBLIC_SITE_URL`: Canonical root URL for OpenGraph and sitemaps.
- `PUBLIC_ENVIRONMENT`: Deployment tier identifier (`development` | `staging` | `production`).

### 2.2 Server-Only Secrets (Exclusively on Cloudflare Worker Runtime)
*Validated in `src/server/env.ts` with fail-fast exception handling:*
- `SUPABASE_SERVICE_ROLE_KEY`: Administrative database service key (bypasses RLS for secure transactional RPCs).
- `CLOUDFLARE_TURNSTILE_SECRET_KEY`: Bot verification secret for quotation and contact forms.
- `SESSION_SECRET`: Cryptographic key (min 32 characters) for signing secure customer session cookies.
- `RESEND_API_KEY`: API key for transactional email deliveries (proforma quotes, order notifications).
- `SUPPORT_NOTIFICATION_EMAIL`: Internal factory alert recipient (`export@wranglersurgical.com`).

### 2.3 Secret Provisioning via Wrangler CLI

Run these commands in terminal to provision secrets on Cloudflare edge workers:

#### Staging Environment:
```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env staging
npx wrangler secret put SESSION_SECRET --env staging
npx wrangler secret put RESEND_API_KEY --env staging
npx wrangler secret put CLOUDFLARE_TURNSTILE_SECRET_KEY --env staging
```

#### Production Environment:
```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env production
npx wrangler secret put SESSION_SECRET --env production
npx wrangler secret put RESEND_API_KEY --env production
npx wrangler secret put CLOUDFLARE_TURNSTILE_SECRET_KEY --env production
```

> [!CAUTION]
> Never write live secrets into `.env`, `.dev.vars`, or commit them to version control. GitHub Actions and local pre-commit hooks actively scan all client bundles for `SUPABASE_SERVICE_ROLE_KEY` signatures.

---

## 3. Database Migration Sequence

All 11 migrations in `supabase/migrations/` must be applied in strict alphanumeric order:

```
01_core_catalog.sql             ──► Base categories, products, variants, images, documents
02_facets_and_stock.sql         ──► Facet dictionaries, stock levels, inventory movements
03_people_and_orders.sql        ──► Customers, addresses, orders, items, COD collections
04_quotes.sql                   ──► RFQ dossier, wholesale pricing, messages, SLA trackers
05_content_and_system.sql       ──► Clinical articles, CSR policies, audit log, email outbox
06_auth_roles_permissions.sql   ──► RBAC roles, staff roster, 20 granular permissions
07_rls_policies_and_views.sql   ──► 100% RLS coverage across all 19 tables
08_storage_buckets.sql          ──► Specimen images, IFU PDFs, quote dossiers
09_business_functions.sql       ──► RPC: catalog_search, place_cod_order, submit_quote_rfq
10_seed_data.sql                ──► 28 categories, 140 instruments, authentic Sialkot specs
11_tuned_query_plan_indexes.sql ──► Composite & covering indexes (INCLUDE url/pricing)
```

### Applying Migrations to Production:

1. **Dry-Run Validation:**
   ```bash
   pnpm run migrate:db
   ```
2. **Push to Linked Supabase Project:**
   ```bash
   supabase link --project-ref <your-production-ref>
   supabase db push
   ```
3. **Verify Database Indexes & Policies:**
   ```bash
   pnpm run audit:db
   ```

---

## 4. GitHub Actions CI/CD Deployment Workflow

The continuous integration pipeline (`.github/workflows/ci.yml`) enforces the following gates before any deployment:
1. `typecheck`: Strict TypeScript (`tsc --noEmit`).
2. `lint`: Oxlint and Stylelint.
3. `verify:contrast`: WCAG 2.2 AA automated contrast ratio checker.
4. `audit:db`: Migration 11 and 85 database index coverage verification.
5. `build`: Production Vite client bundle generation.
6. `verify:bundle`: Zero server secret leak scanner on `dist/client/`.
7. `audit:bundle`: Bundle weight and chunk isolation budgets (entry JS $\le 180\text{ KB gz}$).
8. `audit:lighthouse`: Core Web Vitals and Lighthouse CI budget verification.
9. `preview-deploy`: Dry-run validation of `wrangler.jsonc` staging deployment.

---

## 5. Rollback Procedures & Key Rotation

### 5.1 Instant Cloudflare Worker Rollback
If an unexpected edge exception occurs post-launch:
```bash
# List previous successful deployments
npx wrangler deployments list --env production

# Instantly rollback to previous known-good deployment ID
npx wrangler rollback <deployment-id> --env production
```

### 5.2 Supabase Point-in-Time Recovery (PITR)
1. Navigate to Supabase Dashboard ➔ Project Settings ➔ Backups.
2. Select desired restoration timestamp (available with 7-day or 30-day continuous archiving).
3. Clone or restore to target environment.

### 5.3 Emergency Secret Rotation Protocol
If `SUPABASE_SERVICE_ROLE_KEY` or `SESSION_SECRET` is suspected to be compromised:
1. Generate new API secret in Supabase Dashboard ➔ Project Settings ➔ API.
2. Immediately update the secret on Cloudflare Workers:
   ```bash
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env production
   ```
3. Invalidate active user sessions by rotating `SESSION_SECRET`.
