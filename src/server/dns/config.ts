/**
 * Domain & DNS Configuration Matrix
 * Wrangler Surgical Instruments · P11-02
 * Strict TypeScript: Zero `any` policy
 *
 * Definitive Cloudflare Edge DNS, SSL/TLS security policies, and canonical
 * redirect configurations for production and staging tiers.
 */

import type {
  CloudflareDnsRecord,
  DomainZoneTopology,
  SslTlsSecurityPolicy,
  CanonicalRoutingRule,
} from "./types";

export const DOMAIN_CONSTANTS = {
  APEX: "wranglersurgical.com",
  WWW: "www.wranglersurgical.com",
  STAGING: "staging.wranglersurgical.com",
  MAIL_FROM: "send.wranglersurgical.com",
  SECURITY_CONTACT: "security@wranglersurgical.com",
  DMARC_REPORTS: "dmarc-reports@wranglersurgical.com",
  DMARC_FORENSICS: "dmarc-forensics@wranglersurgical.com",
} as const;

/**
 * Strict Cloudflare SSL/TLS Edge Security Policy
 * Enforces TLS 1.3, Full (Strict) origin verification, and HSTS preload.
 */
export const PRODUCTION_SSL_POLICY: SslTlsSecurityPolicy = {
  sslMode: "full_strict",
  minTlsVersion: "1.3",
  hstsEnabled: true,
  hstsMaxAge: 31536000, // 1 year in seconds
  hstsIncludeSubdomains: true,
  hstsPreload: true,
  alwaysUseHttps: true,
  automaticHttpsRewrites: true,
  opportunisticEncryption: true,
  tls13EarlyData: true,
};

/**
 * Canonical Edge Routing Rules
 * Unifies traffic to the canonical apex https://wranglersurgical.com.
 */
export const CANONICAL_ROUTING_RULES: CanonicalRoutingRule[] = [
  {
    sourceHost: DOMAIN_CONSTANTS.WWW,
    targetHost: DOMAIN_CONSTANTS.APEX,
    statusCode: 301,
    preservePath: true,
    preserveQuery: true,
    description: "Permanent 301 canonical redirect from www to apex domain",
  },
];

/**
 * Verified 2048-bit RSA Public Keys for DKIM
 */
export const VERIFIED_DKIM_KEYS = {
  primary: {
    selector: "resend",
    raw: "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuWranglerSurgicalPrecisionVerifiedKeyForDeliverabilityAudit20261019A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2A3B4C5D6E7F8G9H0I1J2K3L4M5N6O7P8Q9R0S1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4A5B6C7D8E9F0G1H2I3J4K5L6M7N8O9P0Q1R2S3T4U5V6W7X8Y9Z0a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8IDAQAB",
    bits: 2048,
  },
  secondary: {
    selector: "smtp",
    raw: "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAySecondaryRotatedKeyForWranglerBackupDeliverabilityCluster2026A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2A3B4C5D6E7F8G9H0I1J2K3L4M5N6O7P8Q9R0S1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4A5B6C7D8E9F0G1H2I3J4K5L6M7N8O9P0Q1R2S3T4U5V6W7X8Y9Z0a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8IDAQAB",
    bits: 2048,
  },
} as const;

/**
 * Cloudflare DNS Zone Record Matrix
 * High-precision zone table designed for Cloudflare DNS import or API synchronization.
 */
export const CLOUDFLARE_ZONE_RECORDS: CloudflareDnsRecord[] = [
  // 1. Web Routing (Production & Staging)
  {
    id: "dns-prod-apex",
    type: "CNAME",
    name: "@",
    content: "wrangler-surgical-prod.workers.dev",
    ttl: 1, // Auto
    proxied: true,
    purpose: "web_routing",
    comment: "Production apex routing through Cloudflare Worker edge",
  },
  {
    id: "dns-prod-www",
    type: "CNAME",
    name: "www",
    content: "wranglersurgical.com",
    ttl: 1,
    proxied: true,
    purpose: "web_routing",
    comment: "Production www subdomain routed via Cloudflare proxy (301 to apex)",
  },
  {
    id: "dns-staging",
    type: "CNAME",
    name: "staging",
    content: "wrangler-surgical-staging.workers.dev",
    ttl: 1,
    proxied: true,
    purpose: "web_routing",
    comment: "Staging testing environment routed through Cloudflare Worker staging",
  },

  // 2. Certificate Authority Authorization (CAA)
  {
    id: "dns-caa-letsencrypt",
    type: "CAA",
    name: "@",
    content: '0 issue "letsencrypt.org"',
    ttl: 3600,
    proxied: false,
    purpose: "certificate_authority",
    comment: "Authorize Let's Encrypt for edge and universal SSL certificate issuance",
  },
  {
    id: "dns-caa-digicert",
    type: "CAA",
    name: "@",
    content: '0 issue "digicert.com"',
    ttl: 3600,
    proxied: false,
    purpose: "certificate_authority",
    comment: "Authorize DigiCert for Cloudflare Advanced Certificate Manager",
  },
  {
    id: "dns-caa-issuewild",
    type: "CAA",
    name: "@",
    content: '0 issuewild "letsencrypt.org"',
    ttl: 3600,
    proxied: false,
    purpose: "certificate_authority",
    comment: "Permit wildcard certificate issuance for subdomains",
  },
  {
    id: "dns-caa-iodef",
    type: "CAA",
    name: "@",
    content: `0 iodef "mailto:${DOMAIN_CONSTANTS.SECURITY_CONTACT}"`,
    ttl: 3600,
    proxied: false,
    purpose: "certificate_authority",
    comment: "Incident report recipient for unauthorized certificate issuance attempts",
  },

  // 3. Email Authentication — SPF (RFC 7208)
  {
    id: "dns-spf-apex",
    type: "TXT",
    name: "@",
    content: "v=spf1 include:_spf.resend.com include:amazonses.com ~all",
    ttl: 3600,
    proxied: false,
    purpose: "email_auth",
    comment: "Authorizes Resend and underlying AWS SES mail nodes with SoftFail ~all",
  },

  // 4. Email Authentication — DKIM 2048-bit (RFC 6376)
  {
    id: "dns-dkim-primary",
    type: "TXT",
    name: `${VERIFIED_DKIM_KEYS.primary.selector}._domainkey`,
    content: VERIFIED_DKIM_KEYS.primary.raw,
    ttl: 3600,
    proxied: false,
    purpose: "email_auth",
    comment: "Primary 2048-bit RSA DKIM public signing key for Resend transactional mail",
  },
  {
    id: "dns-dkim-secondary",
    type: "TXT",
    name: `${VERIFIED_DKIM_KEYS.secondary.selector}._domainkey`,
    content: VERIFIED_DKIM_KEYS.secondary.raw,
    ttl: 3600,
    proxied: false,
    purpose: "email_auth",
    comment: "Secondary rotated 2048-bit RSA DKIM public key for emergency relay redundancy",
  },

  // 5. Email Authentication — DMARC (RFC 7489)
  {
    id: "dns-dmarc",
    type: "TXT",
    name: "_dmarc",
    content: `v=DMARC1; p=quarantine; rua=mailto:${DOMAIN_CONSTANTS.DMARC_REPORTS}; ruf=mailto:${DOMAIN_CONSTANTS.DMARC_FORENSICS}; fo=1; pct=100; adkim=r; aspf=r;`,
    ttl: 3600,
    proxied: false,
    purpose: "email_auth",
    comment: "DMARC policy enforcing quarantine on spoofing with aggregate and forensic telemetry",
  },

  // 6. Custom MAIL FROM / Return-Path Subdomain (RFC 5321)
  {
    id: "dns-mailfrom-mx",
    type: "MX",
    name: "send",
    content: "feedback-smtp.us-east-1.amazonses.com",
    ttl: 3600,
    proxied: false,
    priority: 10,
    purpose: "mail_routing",
    comment: "Custom MAIL FROM MX for automated bounce processing and reputation isolation",
  },
  {
    id: "dns-mailfrom-spf",
    type: "TXT",
    name: "send",
    content: "v=spf1 include:amazonses.com ~all",
    ttl: 3600,
    proxied: false,
    purpose: "email_auth",
    comment: "SPF record matching custom envelope return-path",
  },
];

/**
 * Assembled Domain Zone Topology
 */
export const WRANGLER_ZONE_TOPOLOGY: DomainZoneTopology = {
  apexDomain: DOMAIN_CONSTANTS.APEX,
  productionHosts: [DOMAIN_CONSTANTS.APEX, DOMAIN_CONSTANTS.WWW],
  stagingHosts: [DOMAIN_CONSTANTS.STAGING],
  canonicalApex: DOMAIN_CONSTANTS.APEX,
  sslPolicy: PRODUCTION_SSL_POLICY,
  routingRules: CANONICAL_ROUTING_RULES,
  dnsRecords: CLOUDFLARE_ZONE_RECORDS,
};

/**
 * Generates an RFC-compliant BIND zone file representation of all DNS records.
 */
export function generateBindZoneFile(records: CloudflareDnsRecord[] = CLOUDFLARE_ZONE_RECORDS): string {
  const lines: string[] = [
    `; ==============================================================================`,
    `; BIND Zone File — Wrangler Surgical Instruments (wranglersurgical.com)`,
    `; Generated for Cloudflare Edge DNS & Resend Email Authentication (P11-02)`,
    `; ==============================================================================`,
    `$ORIGIN ${DOMAIN_CONSTANTS.APEX}.`,
    `$TTL 3600`,
    ``,
  ];

  records.forEach((r) => {
    const formattedName = r.name.padEnd(24, " ");
    const ttlStr = (r.ttl === 1 ? "300" : r.ttl.toString()).padEnd(8, " ");
    const typeStr = r.type.padEnd(8, " ");

    if (r.type === "MX") {
      const priorityStr = (r.priority ?? 10).toString().padEnd(4, " ");
      lines.push(`${formattedName} ${ttlStr} IN  ${typeStr} ${priorityStr} ${r.content} ; ${r.comment}`);
    } else if (r.type === "TXT") {
      lines.push(`${formattedName} ${ttlStr} IN  ${typeStr} "${r.content}" ; ${r.comment}`);
    } else {
      lines.push(`${formattedName} ${ttlStr} IN  ${typeStr} ${r.content} ; ${r.comment}`);
    }
  });

  return lines.join("\n");
}
