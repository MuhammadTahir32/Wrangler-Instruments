# Production Cutover & Rollback Operations Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-07`)  
**Parent PRD:** [`01-PRD.md` (§11.3, §15.5)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md) · **Roadmap:** [`04-ROADMAP.md` (§P11-07)](file:///W:/Wrangler/All%20docs/04-ROADMAP.md)

---

## 1. Executive Summary & Strategy

The production cutover transitions Wrangler Surgical Instruments from the legacy WordPress/WooCommerce site to the modern high-performance Cloudflare Workers edge architecture backed by Supabase PostgreSQL.

The core tenets of this cutover are:
1. **Zero Downtime:** Visitors will not see maintenance pages; DNS cutover occurs seamlessly at the edge.
2. **Search Equity & Link Preservation:** 100% of legacy product URLs, category taxonomies, and corporate pages redirect via edge HTTP 301 with query parameters preserved.
3. **Pre-Reduced DNS TTL (300 Seconds):** Lowering DNS TTL to 5 minutes 48 hours in advance guarantees that any unexpected issue can be reversed globally within 5 minutes.
4. **Multi-Tier Rehearsed Rollback:** Defined procedures allow rolling back at the edge worker level ($\le 1\text{ min}$), the DNS level ($\le 5\text{ min}$), or the database state level ($\le 15\text{ min}$).

---

## 2. DNS TTL Transition Schedule

| Phase | Window | Record Name | Type | Target TTL | Purpose |
|---|---|---|---|---|---|
| **Phase 1: Pre-Cutover Reduction** | $T - 48\text{ Hours}$ | `wranglersurgical.com`<br>`www.wranglersurgical.com` | `CNAME` | **$300\text{ seconds}$** ($5\text{ min}$) | Flushes legacy DNS caches worldwide so changes propagate within minutes |
| **Phase 2: Live Cutover Active** | $T - 00:00$ to $T + 72\text{h}$ | `wranglersurgical.com`<br>`www.wranglersurgical.com` | `CNAME` | **$300\text{ seconds}$** ($5\text{ min}$) | Retains rapid-fallback agility throughout the 72-hour hypercare observation period |
| **Phase 3: Post-Stabilization** | $T + 72\text{ Hours}$ | `wranglersurgical.com`<br>`www.wranglersurgical.com` | `CNAME` | **$3,600\text{ seconds}$** ($1\text{ hour}$) | Restores high-performance DNS caching once production stability is proven |

---

## 3. Minute-by-Minute Cutover Timeline

```
T - 48h ──────► DNS TTL lowered to 300s globally
T - 24h ──────► Freeze WordPress changes; execute differential catalog snapshot
T - 2h  ──────► Staging Dress Rehearsal sign-off (pnpm run verify:rehearsal)
T - 00m ──────► Point Cloudflare apex/www CNAME to wrangler-surgical-prod
T + 05m ──────► Edge cache warmup & 301 canonical apex verification
T + 15m ──────► Live quote RFQ and domestic COD test transactions
T + 72h ──────► Hypercare completion; restore DNS TTL to 3600s; decommission legacy host
```

### Detailed Operational Checklist:
1. **$T - 48\text{ Hours}$ — Pre-Cutover TTL Adjustment:**
   ```bash
   # Verify TTL on active nameservers
   dig +noall +answer wranglersurgical.com
   ```
2. **$T - 24\text{ Hours}$ — Freeze Legacy Writes & Differential Snapshot:**
   - Put legacy WordPress in read-only catalog mode.
   - Run `pnpm run migrate:db` against production Supabase.
3. **$T - 2\text{ Hours}$ — Staging Verification & Edge Secrets Check:**
   - Execute `pnpm run verify:rehearsal` $\to$ verify `GO FOR PRODUCTION CUTOVER`.
   - Run `pnpm run verify:env` to confirm all production secrets on Cloudflare Workers.
4. **$T - 00:00$ — The Cutover Moment:**
   - In Cloudflare Dashboard ➔ DNS Records:
     - Point `@` (apex) CNAME to `wrangler-surgical-prod.workers.dev`.
     - Point `www` CNAME to `wrangler-surgical-prod.workers.dev`.
     - Ensure Proxy Status is **Proxied (Orange Cloud)**.
     - Verify SSL/TLS mode is set to **Full (Strict)** with minimum TLS 1.3.
5. **$T + 5\text{ Minutes}$ — Edge Warmup & Redirects Audit:**
   - Verify 301 redirects from apex to `https://wranglersurgical.com`:
     ```bash
     curl -I https://wranglersurgical.com/about-us
     # Expected: HTTP/2 301 -> location: /company
     ```
6. **$T + 15\text{ Minutes}$ — Live Commerce Smoke Test:**
   - Ping `/api/health` to confirm database connection pool latency $< 100\text{ ms}$.
   - Submit real proforma RFQ and verify receipt at `export@wranglersurgical.com`.

---

## 4. Edge 301 Redirects & Backlink Preservation

All incoming URLs from historical Google rankings and client bookmarks are intercepted at the Cloudflare Worker edge router before application hydration, resolving in **$< 0.05\text{ ms}$**:

| Legacy Path | Canonical Destination | Status | Category | Query / UTM Preserved |
|---|---|---|---|---|
| `/about-us` | `/company` | `301` | Corporate | ✅ Yes |
| `/contact-us` | `/contact` | `301` | Corporate | ✅ Yes |
| `/quality-assurance` | `/quality` | `301` | Corporate | ✅ Yes |
| `/certificates` | `/quality/certifications` | `301` | Corporate | ✅ Yes |
| `/wishlist` | `/quote` | `301` | Retail Deprecation | ✅ Yes |
| `/book-appointment` | `/quote` | `301` | Retail Deprecation | ✅ Yes |
| `/product-category/scissors-shears` | `/categories/scissors-shears` | `301` | Category | ✅ Yes |
| `/product/mayo-dissecting-scissors-straight` | `/products/mayo-dissecting-scissors-straight` | `301` | Catalog | ✅ Yes |
| `/sustainability/environmental-policy` | `/resources/environmental-policy` | `301` | Corporate | ✅ Yes |

---

## 5. Rehearsed Multi-Tier Rollback Protocols

If an unexpected condition arises post-cutover, staff follow one of three rehearsed playbooks:

### Tier 1: Instant Worker Edge Rollback (Target RTO $\le 1\text{ Minute}$)
- **Trigger:** Unhandled SSR crash, edge JavaScript syntax failure, or edge 5xx error rate $\ge 1.0\%$.
- **Action:** Roll back to the preceding deployment on Cloudflare Workers without touching DNS:
  ```bash
  # 1. View deployment IDs
  npx wrangler deployments list --env production

  # 2. Instant rollback
  npx wrangler rollback <previous-deployment-id> --env production
  ```
- **Result:** Edge routing reverts instantaneously across all Cloudflare points of presence.

### Tier 2: DNS Fallback to Legacy Host (Target RTO $\le 5\text{ Minutes}$)
- **Trigger:** Cloudflare Workers platform outage or unresolvable edge network routing defect.
- **Action:** Re-point apex `@` and `www` DNS records back to legacy server IP:
  ```bash
  cf-cli dns update wranglersurgical.com --type A --content <legacy-ip> --ttl 300
  ```
- **Result:** Because DNS TTL was pre-set to 300s ($5\text{ min}$), ISP caches clear rapidly worldwide.

### Tier 3: Supabase Point-in-Time Database Rollback (Target RTO $\le 15\text{ Minutes}$)
- **Trigger:** Corrupted migration or catastrophic data loss occurring during live transactions.
- **Action:** Execute Supabase PITR to target timestamp $T_{\text{cutover}}$:
  ```bash
  supabase db restore --target-time "2026-10-28T00:00:00.000Z"
  ```
- **Result:** PostgreSQL transaction logs roll back cleanly to pre-cutover state.

---

## 6. Verification Command

Run the automated cutover and rollback audit suite:
```bash
pnpm run verify:cutover
```
Output report saved to: `data/cutover-rollback-audit-report.json`.
