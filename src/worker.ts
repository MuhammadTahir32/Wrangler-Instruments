/**
 * Cloudflare Worker Edge Gateway & Static Assets Server
 * Wrangler Surgical Instruments · AUDIT-02
 * Strict TypeScript: Zero `any` policy
 *
 * Intercepts incoming HTTP traffic:
 *  1. Dispatches /api/* routes directly to edge API handlers.
 *  2. Dispatches all other requests to Cloudflare static asset binding (ASSETS).
 *  3. Injects canonical HTTP security headers across all responses.
 */

import { handleApiRequest } from "./server/api-handler";
import { CANONICAL_SECURITY_HEADERS } from "./server/edge-security/config";

export interface WorkerEnv {
  ASSETS?: {
    fetch: (request: Request) => Promise<Response>;
  };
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
      for (const [key, value] of Object.entries(CANONICAL_SECURITY_HEADERS)) {
        response.headers.set(key, value);
      }
      return response;
    }

    return new Response("Not Found", { status: 404 });
  },
};
