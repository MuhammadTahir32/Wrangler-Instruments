# Edge Security, WAF & Zero Trust Access Runbook
### Wrangler Surgical Instruments · v1.0
**Status:** Approved (`P11-03`)  
**Parent PRD:** [`01-PRD.md` (§15.5, §16)](file:///W:/Wrangler/All%20docs/01-PRD.md) · **Implementation Plan:** [`03-IMPLEMENTATION-PLAN.md` (§15, §16)](file:///W:/Wrangler/All%20docs/03-IMPLEMENTATION-PLAN.md)

---

## 1. Multi-Layer Edge Security Architecture

Wrangler Surgical deploys a defense-in-depth security perimeter operating at Cloudflare's global edge network (300+ PoPs):

| Layer | Technology | Target / Surface | Action |
|---|---|---|---|
| **1. WAF Core** | Cloudflare Managed Ruleset (OWASP) | All incoming traffic | Block SQLi, XSS, RCE, and malicious probes |
| **2. Bot Defense** | Super Bot Fight Mode (SBFM) | Write endpoints (`/api/*`, `/quote`, `/checkout`) | Challenge automated scraping & spam bots |
| **3. Rate Limiting** | Edge Rate Limiting Rules | `/auth/*`, `/api/*`, `/quote`, `/checkout`, `/products` | Mitigate brute force and catalog scraping |
| **4. Zero Trust Access** | Cloudflare Access Gateway | `/admin*` (Production & Staging) | Enforce corporate ID + MFA + 8h session |
| **5. CAPTCHA** | Cloudflare Turnstile | B2B Quote RFQ, Contact, & COD Forms | Frictionless cryptographic bot verification |
| **6. Browser Guard** | Canonical Security Headers | All HTTP responses | Enforce CSP, HSTS (2-year preload), and clickjacking block |

---

## 2. Cloudflare WAF (Web Application Firewall) Rules

Configure these custom rules in Cloudflare Dashboard under **Security → WAF → Custom Rules**:

| Priority | Rule Name | Cloudflare Wirefilter Expression | Action |
|---|---|---|---|
| **1** | **Block Prohibited Probes** | `(http.request.uri.path contains "/.env" or http.request.uri.path contains "/.git" or http.request.uri.path contains "/wp-admin" or http.request.uri.path contains "/phpinfo" or http.request.uri.path contains "/actuator")` | **Block** |
| **2** | **OWASP Top 10 Mitigation** | `(cf.threat_score >= 15 and not cf.bot_management.verified_bot)` | **Managed Challenge** |
| **3** | **Protect Public Inquiries** | `((http.request.uri.path contains "/api/" or http.request.uri.path eq "/quote" or http.request.uri.path eq "/checkout") and http.request.method in {"POST", "PUT"} and not cf.bot_management.verified_bot and cf.bot_management.score < 30)` | **Managed Challenge** |
| **4** | **Admin Threat Isolation** | `(http.request.uri.path contains "/admin" and cf.threat_score > 10)` | **Managed Challenge** |

---

## 3. Cloudflare Edge Rate Limiting Rules

Configure under **Security → WAF → Rate limiting rules**:

| Rule Name | Path Pattern | Method | Rate Limit Threshold | Mitigation Action | Lockout Duration |
|---|---|---|---|---|---|
| **Auth Brute-Force** | `/auth/*`, `/login` | `POST` | **5 requests / 60 seconds** | **Block (HTTP 429)** | 15 Minutes (900s) |
| **API & Write Endpoints** | `/api/*` | `POST, PUT, DELETE` | **30 requests / 60 seconds** | **Managed Challenge** | 60 Seconds |
| **Quote RFQ Dossier** | `/quote` | `POST` | **10 requests / 300 seconds** | **Managed Challenge** | 300 Seconds |
| **Domestic COD Checkout** | `/checkout` | `POST` | **10 requests / 300 seconds** | **Managed Challenge** | 300 Seconds |
| **Catalog Search & Scrape** | `/products`, `/search` | `GET` | **60 requests / 60 seconds** | **JS Challenge** | 60 Seconds |

---

## 4. Cloudflare Access (Zero Trust) for `/admin*`

Protect administrative routes (`wranglersurgical.com/admin*` and `staging.wranglersurgical.com/admin*`) via Cloudflare Zero Trust:

### 4.1 Application Definition
- **Application Name**: `Wrangler Surgical Administrative Gateway`
- **Application Domain**: `wranglersurgical.com` / `staging.wranglersurgical.com`
- **Path**: `/admin*`
- **Session Duration**: `8 hours`

### 4.2 Access Policies
1. **Corporate Staff Identity Policy**:
   - **Action**: Allow
   - **Rule**: Include Emails ending with `@wranglersurgical.com`
   - **Authentication**: Google Workspace or One-Time PIN email
   - **MFA Requirement**: **Enforced** (FIDO2 / WebAuthn hardware key or Authenticator app)
2. **Automated CI/CD Pipeline Bypass**:
   - **Action**: Service Auth
   - **Rule**: Valid `CF-Access-Client-Id` and `CF-Access-Client-Secret` Service Tokens (Used exclusively for automated Playwright E2E and deployment probes)

### 4.3 Worker Edge Verification
The Cloudflare Worker intercepts all requests to `/admin*` and verifies the cryptographically signed `Cf-Access-Jwt-Assertion` header. If missing or the identity does not match `@wranglersurgical.com`, the edge returns HTTP 403 Forbidden before loading administrative scripts.

---

## 5. Cloudflare Turnstile Configuration

Cloudflare Turnstile provides frictionless bot defense for public clinical forms without frustrating hospital users with distorted image puzzles:

1. **Dashboard Configuration**:
   - Widget Type: **Managed** (Cloudflare automatically decides whether an interactive check is necessary)
   - Domains: `wranglersurgical.com`, `staging.wranglersurgical.com`, `localhost`
2. **Secret Keys Storage**:
   - Client site key: Exposed via public config (`VITE_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY`)
   - Worker secret key: Encrypted at rest via `wrangler secret put CLOUDFLARE_TURNSTILE_SECRET_KEY`
3. **Server-Side Validation**:
   - Dispatched securely from Worker edge to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with a 5-second timeout.
   - Built-in test token bypass: `mock-test-token` and `1x00000000000000000000AA` always pass in testing environments.

---

## 6. HTTP Canonical Security Headers & CSP

All Worker responses automatically synthesize hardened HTTP headers:

```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://*.supabase.co https://*.wranglersurgical.com https://challenges.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com https://api.resend.com; frame-src 'self' https://challenges.cloudflare.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests;
```

---

## 7. Emergency Incident Response & Mitigation

In the event of an active DDoS or targeted attack:

1. **Enable Under Attack Mode**:
   ```bash
   # Via Cloudflare Dashboard: Security → Overview → Under Attack Mode: ON
   # Immediately challenges all visitors with Cloudflare JavaScript challenge
   ```
2. **Emergency IP / ASN Block**:
   ```bash
   # Security → WAF → Tools → IP Access Rules
   # Block malicious IP address or ASN Range immediately
   ```
3. **Rotate Turnstile & Session Secrets**:
   ```bash
   npx wrangler secret put CLOUDFLARE_TURNSTILE_SECRET_KEY --env production
   npx wrangler secret put SESSION_SECRET --env production
   ```

---

## 8. Verification & Diagnostics

Run the automated edge security auditor anytime to verify configuration integrity:
```bash
pnpm run verify:edge
```
Report artifact is generated at [`data/edge-security-audit-report.json`](file:///W:/Wrangler/data/edge-security-audit-report.json).
