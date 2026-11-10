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
import { getRouteCacheHeaders } from "./caching";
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
    ...getRouteCacheHeaders("/api"),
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

/**
 * Maximum permitted request body size across edge API endpoints (1 MB).
 * Protects Cloudflare Worker 128MB isolate heap against Out-Of-Memory (OOM) DoS attacks (AUDIT-15 / CWE-400 / CWE-770).
 */
export const MAX_API_PAYLOAD_BYTES = 1024 * 1024; // 1MB

/**
 * Validates request payload size and safely parses JSON body.
 * Fails fast with HTTP 413 Payload Too Large if Content-Length or body exceeds 1MB.
 */
async function parseJsonBody<T = unknown>(
  request: Request,
  maxBytes = MAX_API_PAYLOAD_BYTES,
): Promise<{ success: true; data: T } | { success: false; status: 400 | 413; error: string }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = parseInt(contentLength, 10);
    if (!Number.isNaN(parsedLength) && parsedLength > maxBytes) {
      return {
        success: false,
        status: 413,
        error: `Payload Too Large: Request body exceeds the maximum permitted limit of ${maxBytes / 1024 / 1024}MB.`,
      };
    }
  }

  try {
    const text = await request.text();
    if (text.length > maxBytes) {
      return {
        success: false,
        status: 413,
        error: `Payload Too Large: Request body exceeds the maximum permitted limit of ${maxBytes / 1024 / 1024}MB.`,
      };
    }

    const data = JSON.parse(text) as T;
    return { success: true, data };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invalid JSON request body";
    return { success: false, status: 400, error: message };
  }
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

    const parsedBody = await parseJsonBody<{
      payload?: Record<string, unknown>;
      idempotencyKey?: string;
      turnstileToken?: string | null;
    }>(request);

    if (!parsedBody.success) {
      return jsonResponse({ success: false, error: parsedBody.error }, parsedBody.status, rateLimitHeaders);
    }

    const body = parsedBody.data;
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

    const parsedBody = await parseJsonBody<{
      payload?: Record<string, unknown>;
      idempotencyKey?: string;
      turnstileToken?: string | null;
    }>(request);

    if (!parsedBody.success) {
      return jsonResponse({ success: false, error: parsedBody.error }, parsedBody.status, rateLimitHeaders);
    }

    const body = parsedBody.data;
    if (!body || typeof body !== "object" || !body.payload) {
      return jsonResponse(
        { success: false, error: "Missing or invalid quote payload" },
        400,
        rateLimitHeaders,
      );
    }

    const result = await submitQuoteWithTurnstile(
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

    const parsedBody = await parseJsonBody(request);

    if (!parsedBody.success) {
      return jsonResponse({ success: false, error: parsedBody.error }, parsedBody.status, rateLimitHeaders);
    }

    const result = await submitInquiry(parsedBody.data, runtimeEnv, clientIp);

    if (!result.success) {
      const status = result.error?.includes("Security verification failed")
        ? 403
        : result.error?.includes("unavailable")
        ? 503
        : 400;
      return jsonResponse(result, status, rateLimitHeaders);
    }

    return jsonResponse(result, 200, rateLimitHeaders);
  }

  // Unknown /api route
  return jsonResponse({ error: "Not Found", message: `API route ${pathname} does not exist` }, 404);
}
