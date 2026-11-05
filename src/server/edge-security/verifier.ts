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

/**
 * Validates Cloudflare Access (Zero Trust) JWT assertion or Service Token.
 * Enforces corporate identity (@wranglersurgical.com) for /admin* access.
 */
export function validateCloudflareAccessHeaders(
  headers: Headers | Record<string, string | undefined>,
  options: { isDevelopment?: boolean } = {},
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

  // 1. Service Token Authentication (Used by automated CI/CD and cron jobs)
  if (clientId && clientSecret) {
    if (clientId.length >= 16 && clientSecret.length >= 32) {
      return {
        isValid: true,
        identityEmail: `service-token-${clientId.slice(0, 8)}@wranglersurgical.com`,
        roles: ["service_runner", "admin"],
      };
    }
    return {
      isValid: false,
      error: "Malformed Cloudflare Access Service Token credentials",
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
    if (parts.length !== 3 || !parts[1]) {
      return { isValid: false, error: "Invalid JWT format" };
    }

    // Base64URL decode
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );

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
