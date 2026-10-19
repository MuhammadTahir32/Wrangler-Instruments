/**
 * Edge Security Configuration Matrix
 * Wrangler Surgical Instruments · P11-03
 * Strict TypeScript: Zero `any` policy
 *
 * Defines Cloudflare WAF managed rules, edge rate-limiting parameters,
 * Cloudflare Access (Zero Trust) policies for /admin*, and Turnstile parameters.
 */

import type {
  EdgeSecurityPolicyMatrix,
  RateLimitRule,
  WafRule,
  ZeroTrustAccessPolicy,
  TurnstileConfig,
} from "./types";

/**
 * Cloudflare WAF (Web Application Firewall) Rules Matrix
 * Uses Cloudflare Wirefilter expression syntax.
 */
export const WAF_RULES_MATRIX: WafRule[] = [
  {
    id: "waf-block-prohibited-probes",
    name: "Block Malicious Environment & CMS Probes",
    description: "Instantly drops automated scanners probing for .env, .git, wp-admin, and actuator endpoints",
    expression:
      '(http.request.uri.path contains "/.env" or http.request.uri.path contains "/.git" or http.request.uri.path contains "/wp-admin" or http.request.uri.path contains "/phpinfo" or http.request.uri.path contains "/actuator" or http.request.uri.path contains "/eval-stdin")',
    action: "block",
    enabled: true,
    priority: 1,
  },
  {
    id: "waf-owasp-sqli-xss-mitigation",
    name: "OWASP Top 10 Injection Mitigation",
    description: "Applies Cloudflare Managed Ruleset to inspect HTTP request query and body for SQLi/XSS signatures",
    expression:
      '(cf.threat_score >= 15 and not cf.bot_management.verified_bot)',
    action: "managed_challenge",
    enabled: true,
    priority: 2,
  },
  {
    id: "waf-bot-fight-forms",
    name: "Protect Public Inquiries & Form Endpoints",
    description: "Issues challenge to unverified bots attempting automated submissions on quote and order forms",
    expression:
      '((http.request.uri.path contains "/api/" or http.request.uri.path eq "/quote" or http.request.uri.path eq "/checkout") and http.request.method in {"POST", "PUT"} and not cf.bot_management.verified_bot and cf.bot_management.score < 30)',
    action: "managed_challenge",
    enabled: true,
    priority: 3,
  },
  {
    id: "waf-admin-threat-isolation",
    name: "Admin Portal Threat Isolation",
    description: "Challenges suspicious traffic or Tor/high-risk connections targeting administrative routes",
    expression:
      '(http.request.uri.path contains "/admin" and (cf.threat_score > 10 or ip.geoip.is_in_european_union eq false and ip.geoip.country in {"T1"}))',
    action: "managed_challenge",
    enabled: true,
    priority: 4,
  },
];

/**
 * Cloudflare Edge Rate Limiting Rules Matrix
 */
export const RATE_LIMIT_MATRIX: RateLimitRule[] = [
  {
    id: "rl-auth-bruteforce",
    name: "Authentication Brute-Force Safeguard",
    pathPattern: "/auth/*",
    methods: ["POST"],
    maxRequests: 5,
    windowSeconds: 60,
    action: "block_429",
    mitigationTimeoutSeconds: 900, // 15-minute lockout
    description: "Strict 5 attempts/minute limit on authentication endpoints to prevent credential stuffing",
  },
  {
    id: "rl-api-writes",
    name: "API & Transactional Form Rate Limit",
    pathPattern: "/api/*",
    methods: ["POST", "PUT", "DELETE"],
    maxRequests: 30,
    windowSeconds: 60,
    action: "managed_challenge",
    mitigationTimeoutSeconds: 60,
    description: "Throttles public POST requests to inquiry, quote, and contact dispatch endpoints",
  },
  {
    id: "rl-quote-intake",
    name: "Quote RFQ Dossier Submission Limit",
    pathPattern: "/quote",
    methods: ["POST"],
    maxRequests: 10,
    windowSeconds: 300, // 10 per 5 minutes
    action: "managed_challenge",
    mitigationTimeoutSeconds: 300,
    description: "Prevents bulk spamming of quotation requests to factory engineering queue",
  },
  {
    id: "rl-cod-checkout",
    name: "Cash on Delivery Checkout Limit",
    pathPattern: "/checkout",
    methods: ["POST"],
    maxRequests: 10,
    windowSeconds: 300,
    action: "managed_challenge",
    mitigationTimeoutSeconds: 300,
    description: "Protects domestic logistics dispatch desk against fake COD order flooding",
  },
  {
    id: "rl-catalog-search",
    name: "Catalog Scraping & Search Throttling",
    pathPattern: "/products",
    methods: ["GET"],
    maxRequests: 60,
    windowSeconds: 60,
    action: "js_challenge",
    mitigationTimeoutSeconds: 60,
    description: "Throttles automated scrapers harvesting instrument metallurgy and pricing data",
  },
];

/**
 * Cloudflare Access (Zero Trust) Policy Specification for /admin*
 */
export const ZERO_TRUST_ACCESS_POLICY: ZeroTrustAccessPolicy = {
  applicationName: "Wrangler Surgical Administrative Gateway",
  domain: "wranglersurgical.com",
  path: "/admin*",
  allowedIdentityProviders: ["google-workspace", "one-time-pin"],
  allowedCorporateDomains: ["wranglersurgical.com"],
  enforceMfa: true,
  sessionDuration: "8h",
  serviceTokenAuthSupported: true,
  headerVerificationKeys: {
    jwtAssertion: "Cf-Access-Jwt-Assertion",
    clientIdHeader: "CF-Access-Client-Id",
    clientSecretHeader: "CF-Access-Client-Secret",
  },
};

/**
 * Cloudflare Turnstile Configuration
 */
export const TURNSTILE_CONFIG: TurnstileConfig = {
  siteKey: "0x4AAAAAAAxPlaceholderTurnstileSiteKeyProd",
  secretKey: "0x4AAAAAAAxPlaceholderTurnstileSecretKeyProd",
  verifyEndpoint: "https://challenges.cloudflare.com/turnstile/v0/siteverify",
  mode: "production",
  allowedHostnames: [
    "wranglersurgical.com",
    "staging.wranglersurgical.com",
    "localhost",
    "127.0.0.1",
  ],
  timeoutMs: 5000,
};

/**
 * Canonical HTTP Security Headers
 * Enforced on all edge responses via Cloudflare Worker runtime.
 */
export const CANONICAL_SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
};

/**
 * Assembled Edge Security Policy Matrix
 */
export const EDGE_SECURITY_MATRIX: EdgeSecurityPolicyMatrix = {
  wafRules: WAF_RULES_MATRIX,
  rateLimits: RATE_LIMIT_MATRIX,
  zeroTrustAccess: ZERO_TRUST_ACCESS_POLICY,
  turnstile: TURNSTILE_CONFIG,
  canonicalHeaders: CANONICAL_SECURITY_HEADERS,
};
