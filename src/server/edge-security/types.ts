/**
 * Edge Security Types & Interface Definitions
 * Wrangler Surgical Instruments · P11-03
 * Strict TypeScript: Zero `any` policy
 */

export type WafAction = "block" | "challenge" | "js_challenge" | "managed_challenge" | "log";

export interface WafRule {
  id: string;
  name: string;
  description: string;
  expression: string; // Cloudflare Wirefilter syntax
  action: WafAction;
  enabled: boolean;
  priority: number;
}

export type RateLimitAction = "managed_challenge" | "block_429" | "js_challenge";

export interface RateLimitRule {
  id: string;
  name: string;
  pathPattern: string;
  methods: ("GET" | "POST" | "PUT" | "DELETE" | "PATCH")[];
  maxRequests: number;
  windowSeconds: number;
  action: RateLimitAction;
  mitigationTimeoutSeconds: number;
  description: string;
}

export interface ZeroTrustAccessPolicy {
  applicationName: string;
  domain: string;
  path: string;
  allowedIdentityProviders: string[];
  allowedCorporateDomains: string[];
  enforceMfa: boolean;
  sessionDuration: string; // e.g. "8h"
  serviceTokenAuthSupported: boolean;
  headerVerificationKeys: {
    jwtAssertion: string;
    clientIdHeader: string;
    clientSecretHeader: string;
  };
}

export interface TurnstileConfig {
  siteKey: string;
  secretKey: string;
  verifyEndpoint: string;
  mode: "production" | "managed" | "test";
  allowedHostnames: string[];
  timeoutMs: number;
}

export interface EdgeSecurityPolicyMatrix {
  wafRules: WafRule[];
  rateLimits: RateLimitRule[];
  zeroTrustAccess: ZeroTrustAccessPolicy;
  turnstile: TurnstileConfig;
  canonicalHeaders: Record<string, string>;
}

export interface TurnstileVerificationResult {
  success: boolean;
  challengeTs?: string;
  hostname?: string;
  errorCodes?: string[];
  isMockBypass?: boolean;
}

export interface AccessJwtValidationResult {
  isValid: boolean;
  identityEmail?: string;
  roles?: string[];
  issuer?: string;
  expiresAt?: number;
  error?: string;
}

export interface CloudflareJwk {
  kty: string;
  kid?: string;
  alg?: string;
  use?: string;
  n?: string;
  e?: string;
  crv?: string;
  x?: string;
  y?: string;
}

export interface CloudflareJwks {
  keys: CloudflareJwk[];
}

export interface VerifyAccessJwtSignatureOptions {
  jwks?: CloudflareJwks;
  jwksUrl?: string;
  audience?: string;
  teamDomain?: string;
  isDevelopment?: boolean;
  overrideIsTest?: boolean;
  isTestEnvironment?: boolean;
  expectedClientId?: string;
  expectedClientSecret?: string;
}
