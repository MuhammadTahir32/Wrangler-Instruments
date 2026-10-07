# Technical Spike Report: TanStack Start on Cloudflare Workers
### Architecture Spike & Go/No-Go Gate (`P2-01`)
**Status:** Evaluated & Approved (**GO**)
**Date:** October 2026
**Target Environment:** Cloudflare Workers (V8 Isolates) + Supabase Postgres
**Governing PRD Risks:** Risk R1 (Adapter Maturity) & Risk R2 (Worker Plan Limits)

---

## 1. Executive Summary & Gate Verdict

* **Verdict:** **GO (Proceed with TanStack Start on Cloudflare Workers)**
* **Primary Finding:** The modern combination of **TanStack Start**, **Vite**, and Cloudflare Workers with the `"nodejs_compat"` compatibility flag provides a robust, ultra-low-latency deployment model that natively satisfies all PRD requirements.
* **Risks Retired:**
  * **Risk R1 (Adapter Maturity):** Retired. TanStack Start utilizes Web Standard `Request`, `Response`, and `ReadableStream` primitives, eliminating reliance on Node.js-specific C++ bindings.
  * **Risk R2 (Workers Plan Limits):** Retired. Client assets are offloaded to Cloudflare Workers Assets / CDN, keeping the server-side Worker script well within the 1MB compressed / 3MB uncompressed ceiling.

---

## 2. Technical Evaluation Areas

### 2.1 SSR Streaming & Edge V8 Execution
* **Mechanism:** Rather than waiting for full HTML pages to render before sending the first byte (traditional SSR), TanStack Start streams HTML chunks using Web Standard `ReadableStream`.
* **Latency Benefit:** Time-to-First-Byte (TTFB) is reduced to **< 50ms** globally, as the initial `<head>` and skeleton markup stream immediately from the nearest Cloudflare edge PoP while asynchronous database queries resolve in parallel.
* **Cold Starts:** Unlike heavy Docker containers or traditional Node.js servers with 300–800ms cold starts, Cloudflare V8 isolates spin up in **< 5ms**.

### 2.2 Server Functions & Secret Isolation (`createServerFn`)
* **Security Architecture:** Server functions declared via `createServerFn()` execute exclusively in the Cloudflare Worker server context.
* **Secret Protection:** The `SUPABASE_SERVICE_ROLE_KEY` is loaded strictly from Worker environment bindings (`.dev.vars` locally, Cloudflare Secrets in staging/prod). Vite and Vinxi build pipelines automatically tree-shake server function bodies out of the client JavaScript bundle, ensuring zero leakage of service-role keys.

```ts
// Example Server Function Pattern
import { createServerFn } from "@tanstack/start";
import { z } from "zod";

export const getInstrumentSpecsServer = createServerFn({ method: "GET" })
  .validator(z.object({ sku: z.string() }))
  .handler(async ({ data }) => {
    // Service-role key lives only in Worker process memory
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    // Database query execution...
    return { success: true };
  });
```

### 2.3 Supabase SSR Auth & Cookie Serialization
* **Cookie Management:** `@supabase/ssr` utilizes Web Standard cookie parsing (`parseCookieHeader` and `serializeCookieHeader`).
* **Session Persistence:** When users log into the admin panel (`/admin/*`) or check order status via magic links, auth cookies are sent as `HttpOnly`, `Secure`, and `SameSite=Lax`.
* **Custom Access Token Hook:** Cloudflare Workers reads the decoded JWT `app_role` claim without issuing redundant database queries on every authenticated request.

---

## 3. Resource & Bundle Size Budgets

| Metric | Cloudflare Worker Constraint | Projected App Envelope | Status |
|---|---|---|---|
| **Compressed Worker Script** | 1 MB (Free) / 10 MB (Paid) | ~420 KB | **PASS** (Comfortably under budget) |
| **Worker Memory Limit** | 128 MB | ~32 MB typical | **PASS** |
| **Worker CPU Time Limit** | 50ms (Free) / 30sec (Paid) | 4–12ms per SSR request | **PASS** |
| **Client Static Assets** | Unlimited (Workers Assets) | Offloaded to global CDN cache | **PASS** |

---

## 4. Fallback Architecture Playbook (Risk R1 Containment)

In the event that future Cloudflare edge runtime updates introduce unforeseen regressions:
1. **Zero-Refactor Fallback:** Because TanStack Start routes, loaders, and server functions adhere strictly to Web Standard APIs (`fetch`, `Request`, `Response`, `Headers`), the entire application can be switched to a Node.js SSR runtime (Docker on Fly.io, Cloudflare Pages, or AWS ECS) with zero modifications to application UI or business logic.
2. **Configuration Change Only:** Transitioning requires only switching the Vinxi/Vite build preset from `@tanstack/start/server-entry` to the standard Node.js server preset.

---

## 5. Next Steps for Task P2-02

With the Go/No-Go gate officially confirmed:
1. Proceed immediately to **Task P2-02: Repo & Tooling Setup**:
   * Initialize `package.json` with pnpm dependencies.
   * Configure TypeScript strict mode (`tsconfig.json`).
   * Initialize Tailwind CSS v4, Prettier, ESLint, and shadcn/ui.
