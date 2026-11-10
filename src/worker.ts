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
import { synthesizeEdgeSecurityHeaders } from "./server/edge-security/verifier";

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

      return response;
    }

    return new Response("Not Found", { status: 404 });
  },
};
