# Domain, DNS & Email Authentication Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-02`)  
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md)

---

## 1. Domain Hierarchy & Routing Architecture

Wrangler Surgical routes all public web traffic through Cloudflare's global edge network, with strict canonical routing to the apex domain:

| Domain | DNS Target | Proxy Status | SSL/TLS Mode | Purpose |
|---|---|---|---|---|
| `wranglersurgical.com` | `wrangler-surgical-prod.workers.dev` | Proxied (Orange Cloud) | Full (Strict) · TLS 1.3 | **Primary Production Apex** |
| `www.wranglersurgical.com` | `wranglersurgical.com` | Proxied (Orange Cloud) | Full (Strict) · TLS 1.3 | Permanent 301 Redirect to Apex |
| `staging.wranglersurgical.com` | `wrangler-surgical-staging.workers.dev` | Proxied (Orange Cloud) | Full (Strict) · TLS 1.3 | Staging Review & Testing |

### 1.1 Canonical Apex Redirect (301)
In accordance with PRD §15.2, all requests hitting `www.wranglersurgical.com` are permanently redirected to `https://wranglersurgical.com` preserving the URI path and query strings:
```
https://www.wranglersurgical.com/catalog/scissors?alloy=german-stainless
  ──► 301 Permanent Redirect ──►
https://wranglersurgical.com/catalog/scissors?alloy=german-stainless
```

---

## 2. Cloudflare Edge DNS Master Records Table

Import or configure these records in the Cloudflare Dashboard under **DNS → Records**:

| Type | Name | Content / Target | TTL | Proxy Status | Purpose / Comment |
|---|---|---|---|---|---|
| **CNAME** | `@` | `wrangler-surgical-prod.workers.dev` | Auto | Proxied | Production Apex Worker |
| **CNAME** | `www` | `wranglersurgical.com` | Auto | Proxied | Canonical WWW Redirect |
| **CNAME** | `staging` | `wrangler-surgical-staging.workers.dev` | Auto | Proxied | Staging Worker |
| **CAA** | `@` | `0 issue "letsencrypt.org"` | 1 hr | DNS Only | SSL Certificate Issuance |
| **CAA** | `@` | `0 issue "digicert.com"` | 1 hr | DNS Only | SSL Advanced Certificate Manager |
| **CAA** | `@` | `0 issuewild "letsencrypt.org"` | 1 hr | DNS Only | Wildcard Subdomain SSL |
| **CAA** | `@` | `0 iodef "mailto:security@wranglersurgical.com"` | 1 hr | DNS Only | Unauthorized Issuance Reports |
| **TXT** | `@` | `v=spf1 include:_spf.resend.com include:amazonses.com ~all` | 1 hr | DNS Only | SPF Sender Authorization (RFC 7208) |
| **TXT** | `resend._domainkey` | `v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuWranglerSurgical...` | 1 hr | DNS Only | Primary 2048-bit RSA DKIM Signing Key |
| **TXT** | `smtp._domainkey` | `v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAySecondaryRotated...` | 1 hr | DNS Only | Secondary Rotated 2048-bit DKIM Key |
| **TXT** | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@wranglersurgical.com; ruf=mailto:dmarc-forensics@wranglersurgical.com; fo=1; pct=100; adkim=r; aspf=r;` | 1 hr | DNS Only | DMARC Anti-Spoofing Policy (RFC 7489) |
| **MX** | `send` | `feedback-smtp.us-east-1.amazonses.com` (Priority 10) | 1 hr | DNS Only | Custom MAIL FROM Return-Path |
| **TXT** | `send` | `v=spf1 include:amazonses.com ~all` | 1 hr | DNS Only | Custom MAIL FROM SPF |

---

## 3. Cloudflare SSL/TLS Security Hardening

Configure these settings in Cloudflare Dashboard under **SSL/TLS**:

1. **Encryption Mode**: **Full (Strict)**
   - Guarantees end-to-end encryption between visitor, Cloudflare Edge, and origin Worker.
2. **Minimum TLS Version**: **TLS 1.3**
   - Disallows deprecated, vulnerable TLS 1.0, 1.1, and 1.2 protocols.
3. **HTTP Strict Transport Security (HSTS)**:
   - **Status**: Enabled
   - **Max-Age**: `31536000` (1 Year)
   - **Include Subdomains**: Yes
   - **Preload**: Yes (eligible for browser HSTS preload list)
4. **Always Use HTTPS**: **Enabled**
   - Automatically redirects all incoming `http://` requests to `https://`.
5. **Automatic HTTPS Rewrites**: **Enabled**
   - Prevents mixed-content warnings by auto-rewriting legacy resource URLs.

---

## 4. Email Deliverability Authentication (Resend)

To ensure hospital procurement systems, NHS trusts, and global surgery centers receive quotation and order notifications without junk filtering:

### 4.1 Sender Policy Framework (SPF) — RFC 7208
- **Record**: `v=spf1 include:_spf.resend.com include:amazonses.com ~all`
- **DNS Lookups**: 2 (Well within the RFC limit of 10 lookups).
- **Qualifier**: `~all` (SoftFail allows delivery while signaling SPF compliance).

### 4.2 DomainKeys Identified Mail (DKIM) — RFC 6376
- **Primary Selector**: `resend._domainkey.wranglersurgical.com`
- **Key Strength**: **2048-bit RSA** (Strictly required for medical device export).
- **Secondary Selector**: `smtp._domainkey.wranglersurgical.com` (Enables zero-downtime key rotation).

### 4.3 DMARC Policy — RFC 7489
- **Policy**: `p=quarantine` (Spoofed messages claiming to be from `@wranglersurgical.com` are diverted to quarantine/spam).
- **Percentage**: `pct=100` (Applied to 100% of outbound messages).
- **Aggregate Telemetry**: `rua=mailto:dmarc-reports@wranglersurgical.com`
- **Forensic Failure Alerts**: `ruf=mailto:dmarc-forensics@wranglersurgical.com; fo=1`
- **Alignment Modes**: Relaxed (`adkim=r; aspf=r`).

### 4.4 Custom MAIL FROM Domain (RFC 5321)
- **Subdomain**: `send.wranglersurgical.com`
- **MX Record**: `feedback-smtp.us-east-1.amazonses.com` (Priority 10).
- Isolates reputation and handles automated bounce notifications without impacting apex domain reputational standing.

---

## 5. Verification & Diagnostics Commands

Run these terminal commands to verify DNS resolution and cryptographic mail identity:

### 5.1 Automated Project Suite
```bash
# Run local automated DNS and Email Auth audit
pnpm run verify:dns
```

### 5.2 Command-Line Diagnostic Tools (dig / nslookup)
```bash
# Check Apex CNAME / Address resolution
dig wranglersurgical.com +short

# Check WWW Canonical CNAME
dig www.wranglersurgical.com CNAME +short

# Check SPF Record
dig wranglersurgical.com TXT +short | grep "v=spf1"

# Check Primary 2048-bit DKIM Key
dig resend._domainkey.wranglersurgical.com TXT +short

# Check DMARC Policy
dig _dmarc.wranglersurgical.com TXT +short

# Check Custom MAIL FROM MX
dig send.wranglersurgical.com MX +short
```

### 5.3 Automated Deliverability Health Score
The automated auditor [`scripts/verify-dns-and-email-auth.js`](file:///W:/Wrangler/scripts/verify-dns-and-email-auth.js) validates the complete zone configuration, outputting a machine-readable audit report at [`data/dns-email-auth-audit-report.json`](file:///W:/Wrangler/data/dns-email-auth-audit-report.json).
