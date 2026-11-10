/**
 * Edge API Request Dispatcher & Route Handlers
 * Wrangler Surgical Instruments · AUDIT-02
 * Strict TypeScript: Zero `any` policy
 *
 * Dispatches incoming HTTP requests to edge server functions for:
 *   - POST /api/checkout   -> placeCodOrderWithTurnstile
 *   - POST /api/quote      -> submitQuoteWithTurnstile
 *   - POST /api/inquiries  -> submitInquiry
 *   - GET  /api/health*    -> handleHealthCheckRequest
 */

import { placeCodOrderWithTurnstile, submitQuoteWithTurnstile } from "./transactions";
import { submitInquiry } from "./inquiries";
import { handleHealthCheckRequest } from "./observability/health";
import { CANONICAL_SECURITY_HEADERS } from "./edge-security/config";
import {
  COD_CHECKOUT_RATE_LIMITER,
  RFQ_RATE_LIMITER,
  INQUIRY_RATE_LIMITER,
  CloudflareKVRateLimitStorage,
  type KVNamespaceLike,
  type SlidingWindowRateLimiter,
} from "./security";

function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = new Headers({
    "Content-Type": "application/json",
    ...CANONICAL_SECURITY_HEADERS,
    ...extraHeaders,
  });

  return new Response(JSON.stringify(data), {
    status,
    headers,
  });
}

function getClientIp(request: Request): string | undefined {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    undefined
  );
}

function getRateLimiter(
  baseLimiter: SlidingWindowRateLimiter,
  runtimeEnv?: Record<string, unknown>,
): SlidingWindowRateLimiter {
  const kv = (runtimeEnv?.RATE_LIMIT_KV || runtimeEnv?.RATE_LIMITS) as
    | KVNamespaceLike
    | undefined;

  if (
    kv &&
    typeof kv === "object" &&
    typeof kv.get === "function" &&
    typeof kv.put === "function" &&
    typeof kv.delete === "function"
  ) {
    return baseLimiter.withStorage(
      new CloudflareKVRateLimitStorage(kv, `rl:${baseLimiter.name}:`),
    );
  }

  return baseLimiter;
}

export async function handleApiRequest(
  request: Request,
  runtimeEnv?: Record<string, unknown>,
): Promise<Response | null> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/$/, "");

  // If not an /api route, return null to allow static asset serving
  if (!pathname.startsWith("/api")) {
    return null;
  }

  // Preflight CORS / OPTIONS
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: "GET, POST, OPTIONS",
        ...CANONICAL_SECURITY_HEADERS,
      },
    });
  }

  // 1. Health check routes: /api/health, /api/health/live, /api/health/ready
  if (pathname.startsWith("/api/health")) {
    return handleHealthCheckRequest(request);
  }

  // 2. Checkout endpoint: POST /api/checkout
  if (pathname === "/api/checkout") {
    if (request.method !== "POST") {
      return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
    }

    const clientIp = getClientIp(request) || "127.0.0.1";
    const limiter = getRateLimiter(COD_CHECKOUT_RATE_LIMITER, runtimeEnv);
    const rateLimit = await limiter.checkAsync(clientIp);
    const rateLimitHeaders = limiter.getHeaders(rateLimit);

    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          success: false,
          error: "Too many checkout requests. Please wait before attempting another submission.",
          retryAfter: Math.ceil(rateLimit.resetMs / 1000),
        },
        429,
        rateLimitHeaders,
      );
    }

    try {
      const body = (await request.json()) as {
        payload?: Record<string, unknown>;
        idempotencyKey?: string;
        turnstileToken?: string | null;
      };

      if (!body || typeof body !== "object" || !body.payload) {
        return jsonResponse(
          { success: false, error: "Missing or invalid checkout payload" },
          400,
          rateLimitHeaders,
        );
      }

      const result = await placeCodOrderWithTurnstile(
        body.payload,
        body.idempotencyKey,
        body.turnstileToken,
        runtimeEnv,
        clientIp,
      );

      if (!result.success) {
        const status = result.error?.includes("Turnstile")
          ? 403
          : result.error?.includes("unavailable")
          ? 503
          : 400;
        return jsonResponse(result, status, rateLimitHeaders);
      }

      return jsonResponse(result, 200, rateLimitHeaders);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid request body";
      return jsonResponse({ success: false, error: message }, 400, rateLimitHeaders);
    }
  }

  // 3. Quote endpoint: POST /api/quote
  if (pathname === "/api/quote") {
    if (request.method !== "POST") {
      return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
    }

    const clientIp = getClientIp(request) || "127.0.0.1";
    const limiter = getRateLimiter(RFQ_RATE_LIMITER, runtimeEnv);
    const rateLimit = await limiter.checkAsync(clientIp);
    const rateLimitHeaders = limiter.getHeaders(rateLimit);

    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          success: false,
          error: "Too many quote requests. Please wait before attempting another submission.",
          retryAfter: Math.ceil(rateLimit.resetMs / 1000),
        },
        429,
        rateLimitHeaders,
      );
    }

    try {
      const body = (await request.json()) as {
        payload?: Record<string, unknown>;
        turnstileToken?: string | null;
      };

      if (!body || typeof body !== "object" || !body.payload) {
        return jsonResponse(
          { success: false, error: "Missing or invalid quote payload" },
          400,
          rateLimitHeaders,
        );
      }

      const result = await submitQuoteWithTurnstile(
        body.payload,
        body.turnstileToken,
        runtimeEnv,
        clientIp,
      );

      if (!result.success) {
        const status = result.error?.includes("Turnstile")
          ? 403
          : result.error?.includes("unavailable")
          ? 503
          : 400;
        return jsonResponse(result, status, rateLimitHeaders);
      }

      return jsonResponse(result, 200, rateLimitHeaders);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid request body";
      return jsonResponse({ success: false, error: message }, 400, rateLimitHeaders);
    }
  }

  // 4. Inquiries endpoint: POST /api/inquiries
  if (pathname === "/api/inquiries") {
    if (request.method !== "POST") {
      return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
    }

    const clientIp = getClientIp(request) || "127.0.0.1";
    const limiter = getRateLimiter(INQUIRY_RATE_LIMITER, runtimeEnv);
    const rateLimit = await limiter.checkAsync(clientIp);
    const rateLimitHeaders = limiter.getHeaders(rateLimit);

    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          success: false,
          error: "Too many inquiries. Please wait before attempting another submission.",
          retryAfter: Math.ceil(rateLimit.resetMs / 1000),
        },
        429,
        rateLimitHeaders,
      );
    }

    try {
      const body = await request.json();
      const result = await submitInquiry(body, runtimeEnv, clientIp);

      if (!result.success) {
        const status = result.error?.includes("Security verification failed")
          ? 403
          : result.error?.includes("unavailable")
          ? 503
          : 400;
        return jsonResponse(result, status, rateLimitHeaders);
      }

      return jsonResponse(result, 200, rateLimitHeaders);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid request body";
      return jsonResponse({ success: false, error: message }, 400, rateLimitHeaders);
    }
  }

  // Unknown /api route
  return jsonResponse({ error: "Not Found", message: `API route ${pathname} does not exist` }, 404);
}
