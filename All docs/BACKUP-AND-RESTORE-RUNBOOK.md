# Database Backup, PITR & Staging Restore Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-05`)  
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md) · **Roadmap:** [`04-ROADMAP.md` (§P11-05)](file:///W:/Wrangler/All%20docs/04-ROADMAP.md)

---

## 1. Disaster Recovery & Continuity Architecture

Wrangler Surgical operates under strict Recovery Point and Recovery Time Objectives to guarantee zero data loss for surgical catalogs, clinical quotations, domestic COD orders, and regulatory compliance records:

| Pillar | Specification | Implementation Detail | SLA / Target |
|---|---|---|---|
| **Recovery Point Objective (RPO)** | $\le 5\text{ minutes}$ | Continuous PostgreSQL Write-Ahead Log (WAL) physical streaming | Max 5 minutes data loss in catastrophic disaster |
| **Recovery Time Objective (RTO)** | $\le 15\text{ minutes}$ | Automated point-in-time database restoration to staging/production | Database service fully operational within 15 minutes |
| **Continuous PITR Window** | 7 Days (Pro) / 30 Days (Enterprise) | Continuous physical WAL backup archived to durable Amazon S3 / Google Cloud Storage | Sub-second recovery target time granularity |
| **Daily Logical Snapshots** | 30 Days Rolling | Automated `pg_dump` with zstd compression at 02:00 UTC | Full logical schema and data dump |
| **Weekly Cold Storage Vault** | 52 Weeks Rolling | Encrypted cold export (`AES-256-GCM`) at 03:00 UTC Sunday | Long-term disaster recovery baseline |
| **Regulatory Compliance Vault** | 7 Years Archive | Immutable write-once-read-many (WORM) storage | ISO 13485:2016 §4.2.5 & FDA 21 CFR 820.180 DHR compliance |
| **Geographical Redundancy** | Multi-Region Active/Cold | Frankfurt (`eu-central-1`) primary $\to$ London (`eu-west-2`) secondary | Cross-border regional disaster survival |

---

## 2. Supabase Point-in-Time Recovery (PITR) Setup

Point-in-Time Recovery allows restoring the database to the exact second prior to an operational accident, rogue query, or hardware failure.

### 2.1 Enabling PITR on Production Supabase
1. Navigate to the **Supabase Dashboard** ➔ Select Project (`wrangler-surgical-prod`).
2. Go to **Project Settings** ➔ **Backups**.
3. Under **Point in Time Recovery (PITR)**, verify that status is set to **Active**.
4. Confirm continuous archiving is enabled with 60-second WAL write frequency.

### 2.2 Initiating a PITR Database Restoration
When an incident requires restoring to a specific past second:
1. Open **Supabase Dashboard** ➔ **Project Settings** ➔ **Backups** ➔ **Point in Time**.
2. Select target restoration mode:
   - **Restore into New Project (Recommended for triage):** Creates an isolated temporary project for audit.
   - **In-Place Restore:** Rolls the active project back to the target point in time.
3. Specify the exact UTC timestamp:
   ```
   2026-10-28T00:15:00.000Z
   ```
4. Click **Confirm Restore**. Supabase fetches the baseline snapshot and replays WAL transaction logs up to the exact millisecond.

---

## 3. Automated Scheduled Exports & Cold Vault Procedures

In addition to physical PITR logs, logical exports provide portable, human-inspectable SQL archives.

### 3.1 Daily Logical Snapshot Command
Run automatically via scheduled GitHub Actions workflow or cron trigger:
```bash
# Export full database schema and seed data
supabase db dump --project-ref <production-ref> -f backup-prod-$(date +%Y%m%d).sql

# Compress snapshot using zstandard
zstd -19 backup-prod-$(date +%Y%m%d).sql -o backup-prod-$(date +%Y%m%d).sql.zst
```

### 3.2 Weekly Cold Backup Encryption Command
Weekly cold exports are encrypted using AES-256-GCM before dispatch to offsite storage:
```bash
# Encrypt backup archive with symmetric key
openssl enc -aes-256-gcm -salt -pbkdf2 -iter 100000 \
  -in backup-prod-weekly.sql.zst \
  -out backup-prod-weekly.sql.zst.enc \
  -pass file:/path/to/cold-backup-key.bin
```

---

## 4. Staging Restore Drill Protocol (Monthly SOP)

> [!IMPORTANT]
> **Rule of Disaster Recovery:** An unverified backup is merely a hypothesis.
> Wrangler Surgical mandates an automated monthly Staging Restore Drill to verify backup recoverability, schema integrity, and staging PII isolation.

### 4.1 Automated Drill Execution
To run the automated staging restore drill and policy audit:
```bash
pnpm run verify:backup
```

### 4.2 The 6-Step Drill Lifecycle
1. **Environment Safety Isolation Gate:** Verifies the target environment is quarantined as `staging`. Throws a hard fail-safe exception if ever run against `production` without emergency override.
2. **Cryptographic Checksum Verification:** Calculates and asserts the SHA-256 checksum across all 21 table blocks.
3. **Schema Version Alignment:** Validates that the backup matches all 11 applied migrations up to `11_tuned_query_plan_indexes.sql`.
4. **21-Table Entity Reconciliation:** Verifies that row counts and foreign keys match across all 21 core tables:
   - `categories`, `products`, `product_variants`, `product_images`, `product_documents`
   - `facet_types`, `facet_values`, `product_facet_values`
   - `certificates`, `product_certificates`, `delivery_zones`
   - `customers`, `addresses`, `orders`, `order_items`, `quotes`, `quote_items`
   - `articles`, `audit_log`, `email_outbox`, `inventory_levels`
5. **Staging PII Scrubbing & Safety Neutralization:**
   - Hospital buyer emails rewritten: `user@domain.com` $\to$ `user-***@wranglersurgical.test`.
   - Contact phone numbers masked: `+92-300-***-0000`.
   - Shipping addresses masked: `[STAGING PROTECTED ADDRESS]`.
   - Transactional email outbox neutralized: all `pending` emails set to `cancelled` with `[STAGING_NEUTRALIZATION]` error note to prevent sending test emails to real surgical procurement staff.
   - API tokens and session secrets invalidated.
6. **Post-Restore Smoke Sanity Testing:** Executes test queries on `catalog_search`, `place_cod_order`, and `submit_quote_rfq` RPCs, asserting zero regression and active RLS coverage.

---

## 5. Disaster Recovery Playbooks

### Playbook A: Total Database Crash / Cloud Provider Outage
1. **Acknowledge P1 Outage:** Observability probe `/api/health/ready` returns HTTP 503.
2. **Activate Secondary Standby (London `eu-west-2`):**
   - Point Cloudflare Worker edge secret `PUBLIC_SUPABASE_URL` to standby database.
   - Run `npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env production`.
3. **Verify Edge Worker Health:** Check `/api/health` returns `200 OK`.
4. **Notify Clinical Clients:** Post status update on status page.

### Playbook B: Accidental Table Dropped or Truncated
1. **Identify Corruption Time:** Inspect `audit_log` or Cloudflare Access access logs to determine exact second of incident $T_0$.
2. **Execute PITR to $T_0 - 30\text{ seconds}$:**
   - In Supabase Dashboard, select recovery time 30 seconds prior to incident.
   - Restore into a temporary project `wrangler-recovery-temp`.
3. **Export Missing Table Data:**
   ```bash
   pg_dump -t "dropped_table_name" postgresql://postgres:...@wrangler-recovery-temp:5432/postgres > recovered_table.sql
   ```
4. **Import Table Back to Production:**
   ```bash
   psql postgresql://postgres:...@wrangler-surgical-prod:5432/postgres < recovered_table.sql
   ```
5. **Verify Index Integrity:** Run `pnpm run audit:db`.

### Playbook C: Accidental Bulk UPDATE Query (Data Corruption)
1. Determine exact transaction timestamp from PostgreSQL WAL logs.
2. Clone staging database from PITR snapshot at timestamp immediately preceding corruption.
3. Run SQL comparison query to extract overwritten fields.
4. Execute compensating UPDATE transaction in production within an atomic `BEGIN ... COMMIT` block.

---

## 6. Regulatory Compliance Audit Trail

Under **ISO 13485:2016 (§4.2.5 Control of Records)** and **FDA 21 CFR §820.180 (General Requirements)**:
- All electronic records pertaining to surgical instrument design, batch inspection, and commercial dispatch must be retained for at least 7 years.
- Every restore drill execution automatically outputs an immutable JSON dossier to `data/backup-restore-audit-report.json`.
- The audit report contains cryptographic SHA-256 manifests, timestamped step executions, and signed validation verdicts.
- This document and associated test reports serve as formal technical file evidence for notified body audits (SGS, TÜV SÜD).
