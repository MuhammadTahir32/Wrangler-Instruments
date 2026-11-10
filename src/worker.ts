/**
 * Cloudflare Worker Edge Gateway & Static Assets Server
 * Wrangler Surgical Instruments · AUDIT-02 / AUDIT-14
 * Strict TypeScript: Zero `any` policy
 *
 * Intercepts incoming HTTP traffic:
 *  1. Dispatches /api/* routes directly to edge API handlers.
 *  2. Dispatches all other requests to Cloudflare static asset binding (ASSETS).
 *  3. Injects canonical HTTP security headers across all responses.
 *  4. Scheduled cron triggers (crons: ["* * * * *"]) process the transactional email outbox.
 */

import { handleApiRequest } from "./server/api-handler";
import { synthesizeEdgeSecurityHeaders } from "./server/edge-security/verifier";
import { getRouteCacheHeaders } from "./server/caching";
import { processEmailOutboxBatch } from "./server/email/outbox-processor";
import { createEmailSender } from "./server/email/sender";
import { createServiceRoleClient } from "./server/supabase";
import type { OutboxProcessResult } from "./server/email/types";

export interface ScheduledController {
  readonly scheduledTime: number;
  readonly cron: string;
  noRetry?: () => void;
}

export interface ExecutionContext {
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException?: () => void;
}

export interface WorkerEnv {
  ASSETS?: {
    fetch: (request: Request) => Promise<Response>;
  };
  ENVIRONMENT?: string;
  [key: string]: unknown;
}

export default {
  async fetch(request: Request, env: WorkerEnv, _ctx?: unknown): Promise<Response> {
    // 1. Dispatch API endpoints
    const apiResponse = await handleApiRequest(request, env);
    if (apiResponse) {
      return apiResponse;
    }

    // 2. Fall back to static asset serving if ASSETS binding exists
    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      const assetResponse = await env.ASSETS.fetch(request);
      const response = new Response(assetResponse.body, assetResponse);
      const isDevelopment = env.ENVIRONMENT === "development";
      const edgeHeaders = synthesizeEdgeSecurityHeaders({ isDevelopment });

      edgeHeaders.forEach((value, key) => {
        response.headers.set(key, value);
      });

      // AUDIT-17: Attach calibrated edge Cache-Control, CDN-Cache-Control, and Cache-Tag headers
      let pathname = "/";
      try {
        pathname = new URL(request.url, "https://wranglersurgical.com").pathname;
      } catch {
        pathname = request.url.startsWith("/") ? request.url : `/${request.url}`;
      }

      const cacheHeaders = getRouteCacheHeaders(pathname);
      for (const [key, value] of Object.entries(cacheHeaders)) {
        response.headers.set(key, value);
      }

      return response;
    }

    return new Response("Not Found", { status: 404 });
  },

  /**
   * Cron Trigger Handler (AUDIT-14)
   * Dispatched every minute per wrangler.jsonc crons: ["* * * * *"]
   * Processes pending transactional emails from public.email_outbox with exponential backoff
   */
  async scheduled(
    _controller: ScheduledController,
    env: WorkerEnv,
    ctx?: ExecutionContext,
  ): Promise<OutboxProcessResult | void> {
    const runOutboxTask = async (): Promise<OutboxProcessResult | void> => {
      try {
        const supabaseUrl = env.PUBLIC_SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL;
        const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
        const anonKey = env.PUBLIC_SUPABASE_ANON_KEY || process.env.PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !serviceKey || !anonKey) {
          console.warn("[Cloudflare Worker Cron] Skipping scheduled outbox run: Supabase credentials not configured.");
          return;
        }

        const supabase = createServiceRoleClient(env);
        const resendKey = (env.RESEND_API_KEY as string | undefined) || process.env.RESEND_API_KEY;
        const sender = createEmailSender(resendKey);

        const { result } = await processEmailOutboxBatch({
          supabase,
          sender,
          processOptions: { batchSize: 25 },
        });

        if (result.errors.length > 0) {
          console.error(`[Cloudflare Worker Cron] Outbox batch processed with ${result.errors.length} errors:`, result.errors);
        }

        return result;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[Cloudflare Worker Cron] Scheduled outbox processing exception:", message);
      }
    };

    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(runOutboxTask());
      return;
    }

    return await runOutboxTask();
  },
};
