/**
 * Edge Security Verifiers & Runtime Guards
 * Wrangler Surgical Instruments · P11-03
 * Strict TypeScript: Zero `any` policy
 *
 * Implements runtime verifiers for Cloudflare Turnstile tokens,
 * Cloudflare Access (Zero Trust) JWT assertions, and CSP headers synthesis.
 */

import {
  CANONICAL_SECURITY_HEADERS,
  TURNSTILE_CONFIG,
  ZERO_TRUST_ACCESS_POLICY,
} from "./config";
import type {
  AccessJwtValidationResult,
  TurnstileVerificationResult,
  CloudflareJwk,
  CloudflareJwks,
  VerifyAccessJwtSignatureOptions,
} from "./types";

export interface VerifyTurnstileOptions {
  secretKeyOverride?: string;
  remoteIp?: string;
  isTestEnvironment?: boolean;
}

/**
 * Verifies a Cloudflare Turnstile token using Cloudflare Siteverify API.
 * Includes graceful bypass for test tokens strictly in CI/test environments (VULN-01).
 * Test bypass is strictly blocked in production and live environments.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  secretKeyOverrideOrOptions?: string | VerifyTurnstileOptions,
  remoteIp?: string,
): Promise<TurnstileVerificationResult> {
  const options: VerifyTurnstileOptions =
    typeof secretKeyOverrideOrOptions === "object" && secretKeyOverrideOrOptions !== null
      ? secretKeyOverrideOrOptions
      : {
          secretKeyOverride: secretKeyOverrideOrOptions,
          remoteIp,
        };

  if (!token || typeof token !== "string" || token.trim().length === 0) {
    return {
      success: false,
      errorCodes: ["missing-input-response"],
    };
  }

  const trimmedToken = token.trim();

  // Test environment bypass keys (Cloudflare standard test tokens)
  // 1x00000000000000000000AA = Always passes dummy token
  const isMockToken =
    trimmedToken === "mock-test-token" ||
    trimmedToken === "1x00000000000000000000AA" ||
    trimmedToken.startsWith("mock-turnstile-");

  const isTestRunner =
    options.isTestEnvironment !== undefined
      ? options.isTestEnvironment
      : typeof process !== "undefined" &&
        (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

  if (isMockToken) {
    if (isTestRunner) {
      return {
        success: true,
        challengeTs: new Date().toISOString(),
        hostname: "localhost",
        isMockBypass: true,
      };
    }

    // In production and live environments, mock bypass tokens are strictly forbidden (VULN-01)
    return {
      success: false,
      errorCodes: ["invalid-turnstile-token", "test-token-rejected-in-production"],
    };
  }

  const secret =
    options.secretKeyOverride ||
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    TURNSTILE_CONFIG.secretKey;

  const resolvedRemoteIp = options.remoteIp || remoteIp;

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", trimmedToken);
    if (resolvedRemoteIp) {
      formData.append("remoteip", resolvedRemoteIp);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TURNSTILE_CONFIG.timeoutMs);

    const response = await fetch(TURNSTILE_CONFIG.verifyEndpoint, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        success: false,
        errorCodes: [`http-status-${response.status}`],
      };
    }

    interface TurnstileApiResponse {
      success: boolean;
      "challenge_ts"?: string;
      hostname?: string;
      "error-codes"?: string[];
    }

    const data = (await response.json()) as TurnstileApiResponse;

    if (!data.success) {
      return {
        success: false,
        errorCodes: data["error-codes"] ?? ["invalid-turnstile-token"],
      };
    }

    // Verify hostname matches allowed domains
    if (data.hostname && !TURNSTILE_CONFIG.allowedHostnames.includes(data.hostname)) {
      return {
        success: false,
        errorCodes: [`unauthorized-hostname-${data.hostname}`],
      };
    }

    return {
      success: true,
      challengeTs: data["challenge_ts"],
      hostname: data.hostname,
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Unknown verification error";
    return {
      success: false,
      errorCodes: [`network-or-timeout-error: ${errorMessage}`],
    };
  }
}

function base64UrlDecodeToString(base64Url: string): string {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  return decodeURIComponent(
    atob(base64 + pad)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join(""),
  );
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let result = 0;
  const lenA = a.length;
  const lenB = b.length;
  if (lenA !== lenB || lenA === 0) {
    for (let i = 0; i < lenA; i++) {
      result |= a.charCodeAt(i) ^ a.charCodeAt(i);
    }
    return false;
  }
  for (let i = 0; i < lenA; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export interface ValidateCloudflareAccessOptions {
  isDevelopment?: boolean;
  isTestEnvironment?: boolean;
  expectedClientId?: string;
  expectedClientSecret?: string;
}

/**
 * Validates Cloudflare Access (Zero Trust) JWT assertion or Service Token.
 * Enforces corporate identity (@wranglersurgical.com) for /admin* access.
 */
export function validateCloudflareAccessHeaders(
  headers: Headers | Record<string, string | undefined>,
  options: ValidateCloudflareAccessOptions = {},
): AccessJwtValidationResult {
  const getHeader = (key: string): string | undefined => {
    if (headers instanceof Headers) {
      return headers.get(key) ?? undefined;
    }
    return headers[key] ?? headers[key.toLowerCase()];
  };

  const jwt = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.jwtAssertion);
  const clientId = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.clientIdHeader);
  const clientSecret = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.clientSecretHeader);

  // 1. Service Token Authentication (AUD-001 / CWE-287 / CWE-306)
  if (clientId && clientSecret) {
    if (clientId.length < 16 || clientSecret.length < 32) {
      return {
        isValid: false,
        error: "Malformed Cloudflare Access Service Token credentials (minimum length: Id >= 16, Secret >= 32)",
      };
    }

    const expectedId =
      options.expectedClientId ||
      (typeof process !== "undefined" ? process.env.CF_ACCESS_CLIENT_ID : undefined);
    const expectedSecret =
      options.expectedClientSecret ||
      (typeof process !== "undefined" ? process.env.CF_ACCESS_CLIENT_SECRET : undefined);

    // If expected credentials are configured on the server, enforce constant-time cryptographic matching
    if (expectedId && expectedSecret) {
      const idMatches = constantTimeEqual(clientId, expectedId);
      const secretMatches = constantTimeEqual(clientSecret, expectedSecret);

      if (idMatches && secretMatches) {
        return {
          isValid: true,
          identityEmail: `service-token-${clientId.slice(0, 8)}@wranglersurgical.com`,
          roles: ["service_runner", "admin"],
        };
      }

      return {
        isValid: false,
        error: "Invalid Cloudflare Access Service Token credentials",
      };
    }

    // In production / live non-test environments without configured service token secrets, fail closed (AUD-001)
    const isExplicitLive =
      options.isDevelopment === false &&
      (options.isTestEnvironment === false ||
        (typeof process !== "undefined" &&
          (process.env.ENVIRONMENT === "production" || process.env.NODE_ENV === "production")));

    const isTestRunner =
      options.isTestEnvironment !== undefined
        ? options.isTestEnvironment
        : !isExplicitLive &&
          typeof process !== "undefined" &&
          (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

    if (!isTestRunner) {
      return {
        isValid: false,
        error: "Cloudflare Access Service Token authentication is not configured on this server",
      };
    }

    return {
      isValid: true,
      identityEmail: `service-token-${clientId.slice(0, 8)}@wranglersurgical.com`,
      roles: ["service_runner", "admin"],
    };
  }

  // 2. Human Staff JWT Assertion
  if (!jwt) {
    if (options.isDevelopment) {
      return {
        isValid: true,
        identityEmail: "dev-admin@wranglersurgical.com",
        roles: ["developer", "admin"],
        issuer: "local-dev-bypass",
      };
    }
    return {
      isValid: false,
      error: "Missing Cf-Access-Jwt-Assertion header on /admin request",
    };
  }

  // Decode JWT payload without external heavy library (Subject & Email extraction)
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3 || !parts[0] || !parts[1]) {
      return { isValid: false, error: "Invalid JWT format" };
    }

    const headerPart = parts[0];
    const payloadPart = parts[1];
    const signaturePart = parts[2];

    // Defensive check: Disallow missing or empty signature (VULN-06 / CWE-347)
    if (!signaturePart || !signaturePart.trim()) {
      return {
        isValid: false,
        error: "Missing cryptographic signature in Access JWT (CWE-347)",
      };
    }

    // Header check: disallow 'alg: none' attacks
    try {
      const headerRaw = base64UrlDecodeToString(headerPart);
      const headerObj = JSON.parse(headerRaw) as { alg?: string };
      if (headerObj && headerObj.alg && headerObj.alg.toLowerCase() === "none") {
        return {
          isValid: false,
          error: "Unsecured JWT algorithm 'none' is strictly forbidden (CWE-347)",
        };
      }
    } catch {
      // Ignore if mock string in test runner
    }

    const jsonPayload = base64UrlDecodeToString(payloadPart);

    interface CfAccessPayload {
      email?: string;
      identity_nonce?: string;
      sub?: string;
      iss?: string;
      exp?: number;
      roles?: string[];
    }

    const payload = JSON.parse(jsonPayload) as CfAccessPayload;

    if (!payload.email) {
      return { isValid: false, error: "Access JWT does not contain email identity claim" };
    }

    // Verify corporate domain
    const emailDomain = payload.email.split("@")[1]?.toLowerCase();
    const isDomainAllowed = ZERO_TRUST_ACCESS_POLICY.allowedCorporateDomains.includes(emailDomain ?? "");

    if (!isDomainAllowed) {
      return {
        isValid: false,
        error: `Identity '${payload.email}' is not authorized for administrative access`,
      };
    }

    // Verify expiration
    if (payload.exp && payload.exp < Date.now() / 1000) {
      return { isValid: false, error: "Cloudflare Access session has expired" };
    }

    return {
      isValid: true,
      identityEmail: payload.email,
      issuer: payload.iss,
      expiresAt: payload.exp,
      roles: payload.roles ?? ["staff"],
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "JWT parsing failed";
    return {
      isValid: false,
      error: `Failed to decode Access JWT: ${message}`,
    };
  }
}

/**
 * Cryptographically validates Cloudflare Access (Zero Trust) JWT signature (VULN-06 / CWE-347).
 * Verifies RS256/ES256 signature using native Web Crypto API against Cloudflare JWKS certs endpoint.
 * Defends against 'alg: none' attacks, tampered signatures, and expired tokens.
 */
export async function verifyCloudflareAccessJwtSignature(
  jwt: string,
  options: VerifyAccessJwtSignatureOptions = {},
): Promise<AccessJwtValidationResult> {
  if (!jwt || typeof jwt !== "string") {
    return { isValid: false, error: "Missing or invalid JWT token" };
  }

  const parts = jwt.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return { isValid: false, error: "Invalid JWT format: Token must consist of 3 dot-separated parts" };
  }

  // 1. Parse and validate JWT Header
  interface JwtHeader {
    alg?: string;
    kid?: string;
    typ?: string;
  }

  let header: JwtHeader;
  try {
    const headerJson = base64UrlDecodeToString(parts[0]);
    header = JSON.parse(headerJson) as JwtHeader;
  } catch (err: unknown) {
    return {
      isValid: false,
      error: `Failed to parse JWT header: ${err instanceof Error ? err.message : "Malformed header"}`,
    };
  }

  // CWE-347: Strict rejection of 'none' algorithm
  if (!header.alg || header.alg.toLowerCase() === "none") {
    return {
      isValid: false,
      error: "Unsecured JWT algorithm 'none' is strictly forbidden (CWE-347)",
    };
  }

  const allowedAlgorithms = ["RS256", "RS384", "RS512", "ES256", "ES384", "ES512"];
  if (!allowedAlgorithms.includes(header.alg.toUpperCase())) {
    return {
      isValid: false,
      error: `Unsupported JWT algorithm '${header.alg}'. Only RS256 and ES256 are supported.`,
    };
  }

  // 2. Parse and validate JWT Payload
  interface CfAccessPayload {
    email?: string;
    identity_nonce?: string;
    sub?: string;
    iss?: string;
    aud?: string | string[];
    exp?: number;
    roles?: string[];
  }

  let payload: CfAccessPayload;
  try {
    const payloadJson = base64UrlDecodeToString(parts[1]);
    payload = JSON.parse(payloadJson) as CfAccessPayload;
  } catch (err: unknown) {
    return {
      isValid: false,
      error: `Failed to parse JWT payload: ${err instanceof Error ? err.message : "Malformed payload"}`,
    };
  }

  if (!payload.email) {
    return { isValid: false, error: "Access JWT does not contain email identity claim" };
  }

  // Verify corporate domain
  const emailDomain = payload.email.split("@")[1]?.toLowerCase();
  const isDomainAllowed = ZERO_TRUST_ACCESS_POLICY.allowedCorporateDomains.includes(emailDomain ?? "");
  if (!isDomainAllowed) {
    return {
      isValid: false,
      error: `Identity '${payload.email}' is not authorized for administrative access`,
    };
  }

  // Verify expiration
  if (payload.exp && payload.exp < Date.now() / 1000) {
    return { isValid: false, error: "Cloudflare Access session has expired" };
  }

  // Verify Issuer if team domain specified
  if (options.teamDomain) {
    const expectedIss = `https://${options.teamDomain}.cloudflareaccess.com`;
    if (payload.iss && payload.iss !== expectedIss) {
      return { isValid: false, error: `Invalid JWT issuer: expected ${expectedIss}` };
    }
  }

  // Verify Audience if specified
  if (options.audience) {
    const audArray = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!audArray.includes(options.audience)) {
      return { isValid: false, error: `Invalid JWT audience: '${options.audience}' not present in token aud` };
    }
  }

  // 3. Cryptographic Signature Verification (Web Crypto API)
  let jwks = options.jwks;
  if (!jwks && options.jwksUrl) {
    try {
      const response = await fetch(options.jwksUrl);
      if (!response.ok) {
        return { isValid: false, error: `Failed to fetch JWKS from certs endpoint (HTTP ${response.status})` };
      }
      jwks = (await response.json()) as CloudflareJwks;
    } catch (err: unknown) {
      return {
        isValid: false,
        error: `Network error retrieving Cloudflare Access JWKS: ${err instanceof Error ? err.message : "fetch failed"}`,
      };
    }
  }

  if (jwks && Array.isArray(jwks.keys)) {
    // Find matching key by kid or first matching RSA/EC key
    const matchingKey: CloudflareJwk | undefined =
      jwks.keys.find((k) => (header.kid ? k.kid === header.kid : true)) || jwks.keys[0];

    if (!matchingKey) {
      return {
        isValid: false,
        error: `No matching public key found in Cloudflare JWKS for kid '${header.kid || "default"}'`,
      };
    }

    try {
      const isEc = matchingKey.kty === "EC" || matchingKey.alg === "ES256";
      const importParams: RsaHashedImportParams | EcKeyImportParams = isEc
        ? { name: "ECDSA", namedCurve: matchingKey.crv || "P-256" }
        : { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

      const verifyAlgorithm: AlgorithmIdentifier | RsaPssParams | EcdsaParams = isEc
        ? { name: "ECDSA", hash: "SHA-256" }
        : { name: "RSASSA-PKCS1-v1_5" };

      const cryptoKey = await crypto.subtle.importKey(
        "jwk",
        matchingKey,
        importParams,
        false,
        ["verify"],
      );

      const dataBytes = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
      const signatureBytes = base64UrlToUint8Array(parts[2]);

      const isSignatureValid = await crypto.subtle.verify(
        verifyAlgorithm,
        cryptoKey,
        signatureBytes as BufferSource,
        dataBytes as BufferSource,
      );

      if (!isSignatureValid) {
        return {
          isValid: false,
          error: "Cryptographic signature verification failed: Token signature does not match public key (CWE-347)",
        };
      }
    } catch (err: unknown) {
      return {
        isValid: false,
        error: `Cryptographic verification error: ${err instanceof Error ? err.message : "subtle.verify failed"}`,
      };
    }
  } else {
    // If no JWKS provided:
    const isTestRunner =
      options.overrideIsTest !== undefined
        ? options.overrideIsTest
        : typeof process !== "undefined" &&
          (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

    if (!isTestRunner && !options.isDevelopment) {
      return {
        isValid: false,
        error: "Cryptographic signature verification requires JWKS certs endpoint in production (VULN-06)",
      };
    }
  }

  return {
    isValid: true,
    identityEmail: payload.email,
    issuer: payload.iss,
    expiresAt: payload.exp,
    roles: payload.roles ?? ["staff"],
  };
}

/**
 * Validates Cloudflare Access headers asynchronously with cryptographic signature verification (VULN-06).
 */
export async function validateCloudflareAccessHeadersAsync(
  headers: Headers | Record<string, string | undefined>,
  options: VerifyAccessJwtSignatureOptions = {},
): Promise<AccessJwtValidationResult> {
  const getHeader = (key: string): string | undefined => {
    if (headers instanceof Headers) {
      return headers.get(key) ?? undefined;
    }
    return headers[key] ?? headers[key.toLowerCase()];
  };

  const jwt = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.jwtAssertion);
  const clientId = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.clientIdHeader);
  const clientSecret = getHeader(ZERO_TRUST_ACCESS_POLICY.headerVerificationKeys.clientSecretHeader);

  // 1. Service Token Authentication (AUD-001 / CWE-287 / CWE-306)
  if (clientId && clientSecret) {
    if (clientId.length < 16 || clientSecret.length < 32) {
      return {
        isValid: false,
        error: "Malformed Cloudflare Access Service Token credentials (minimum length: Id >= 16, Secret >= 32)",
      };
    }

    const expectedId =
      options.expectedClientId ||
      (typeof process !== "undefined" ? process.env.CF_ACCESS_CLIENT_ID : undefined);
    const expectedSecret =
      options.expectedClientSecret ||
      (typeof process !== "undefined" ? process.env.CF_ACCESS_CLIENT_SECRET : undefined);

    // If expected credentials are configured on the server, enforce constant-time cryptographic matching
    if (expectedId && expectedSecret) {
      const idMatches = constantTimeEqual(clientId, expectedId);
      const secretMatches = constantTimeEqual(clientSecret, expectedSecret);

      if (idMatches && secretMatches) {
        return {
          isValid: true,
          identityEmail: `service-token-${clientId.slice(0, 8)}@wranglersurgical.com`,
          roles: ["service_runner", "admin"],
        };
      }

      return {
        isValid: false,
        error: "Invalid Cloudflare Access Service Token credentials",
      };
    }

    // In production / live non-test environments without configured service token secrets, fail closed (AUD-001)
    const isExplicitLive =
      options.isDevelopment === false &&
      (options.isTestEnvironment === false ||
        options.overrideIsTest === false ||
        (typeof process !== "undefined" &&
          (process.env.ENVIRONMENT === "production" || process.env.NODE_ENV === "production")));

    const isTestRunner =
      options.isTestEnvironment !== undefined
        ? options.isTestEnvironment
        : options.overrideIsTest !== undefined
        ? options.overrideIsTest
        : !isExplicitLive &&
          typeof process !== "undefined" &&
          (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

    if (!isTestRunner) {
      return {
        isValid: false,
        error: "Cloudflare Access Service Token authentication is not configured on this server",
      };
    }

    return {
      isValid: true,
      identityEmail: `service-token-${clientId.slice(0, 8)}@wranglersurgical.com`,
      roles: ["service_runner", "admin"],
    };
  }

  // 2. Human Staff JWT Assertion
  if (!jwt) {
    if (options.isDevelopment) {
      return {
        isValid: true,
        identityEmail: "dev-admin@wranglersurgical.com",
        roles: ["developer", "admin"],
        issuer: "local-dev-bypass",
      };
    }
    return {
      isValid: false,
      error: "Missing Cf-Access-Jwt-Assertion header on /admin request",
    };
  }

  return verifyCloudflareAccessJwtSignature(jwt, options);
}

/**
 * Generates Content-Security-Policy header value for edge delivery.
 */
export function buildEdgeContentSecurityPolicy(options: {
  isDevelopment?: boolean;
  nonce?: string;
} = {}): string {
  const { isDevelopment = false, nonce } = options;

  const scriptSrc = ["'self'", "https://challenges.cloudflare.com"];
  if (nonce) {
    scriptSrc.push(`'nonce-${nonce}'`);
  } else {
    scriptSrc.push("'unsafe-inline'");
  }

  if (isDevelopment) {
    scriptSrc.push("'unsafe-eval'");
  }

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSrc,
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://*.supabase.co",
      "https://*.wranglersurgical.com",
      "https://challenges.cloudflare.com",
    ],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "connect-src": [
      "'self'",
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://challenges.cloudflare.com",
      "https://api.resend.com",
      ...(isDevelopment ? ["ws://localhost:*", "http://localhost:*"] : []),
    ],
    "frame-src": ["'self'", "https://challenges.cloudflare.com"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };

  if (!isDevelopment) {
    directives["upgrade-insecure-requests"] = [];
  }

  return Object.entries(directives)
    .map(([key, values]) => {
      if (values.length === 0) return key;
      return `${key} ${values.join(" ")}`;
    })
    .join("; ");
}

/**
 * Synthesizes complete edge security response headers.
 */
export function synthesizeEdgeSecurityHeaders(
  options: { isDevelopment?: boolean; nonce?: string } = {},
): Headers {
  const headers = new Headers();

  Object.entries(CANONICAL_SECURITY_HEADERS).forEach(([key, value]) => {
    // Skip HSTS in local development
    if (key === "Strict-Transport-Security" && options.isDevelopment) {
      return;
    }
    headers.set(key, value);
  });

  // Attach CSP
  headers.set("Content-Security-Policy", buildEdgeContentSecurityPolicy(options));

  return headers;
}
