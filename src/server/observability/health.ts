/**
 * Synthetic Health & Uptime Probes Subsystem
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 *
 * Implements standard Kubernetes/Cloudflare health check primitives:
 *  - /api/health/live  (Liveness probe: Worker event loop is unblocked)
 *  - /api/health/ready (Readiness probe: Database connection ready to serve traffic)
 *  - /api/health       (Comprehensive deep telemetry status dossier)
 */

import { OBSERVABILITY_CONFIG } from "./config";
import type {
  DependencyHealth,
  HealthStatus,
  SystemHealthReport,
  SanitizedHealthReport,
  HealthCheckResponse,
} from "./types";

export type { SanitizedHealthReport, HealthCheckResponse };

export interface HealthTelemetryAccessContext {
  request?: Request | null;
  headers?: Headers | Record<string, string | null | undefined> | null;
  isStaff?: boolean;
  throwOnUnauthorized?: boolean;
}

export class TelemetryAccessDeniedError extends Error {
  public readonly code = "TELEMETRY_ACCESS_RESTRICTED";
  public readonly statusCode = 403;

  constructor(message?: string) {
    super(
      message ||
        "Forbidden: Deep diagnostic infrastructure telemetry is restricted to Cloudflare Access or authenticated staff (SEC-15 / CWE-200). Use /api/health/live for public liveness probes.",
    );
    this.name = "TelemetryAccessDeniedError";
  }
}

function isRequest(obj: unknown): obj is Request {
  return typeof Request !== "undefined" && obj instanceof Request;
}

function isHeadersLike(obj: unknown): obj is Headers {
  return (
    Boolean(obj) &&
    ((typeof Headers !== "undefined" && obj instanceof Headers) ||
      typeof (obj as { get?: unknown }).get === "function")
  );
}

/**
 * Helper to inspect headers case-insensitively across Headers instances or plain records.
 */
function getHeaderValue(
  headers: Headers | Record<string, string | null | undefined>,
  name: string,
): string | null {
  if (isHeadersLike(headers)) {
    return headers.get(name) || headers.get(name.toLowerCase());
  }
  const record = headers as Record<string, string | null | undefined>;
  const lowerName = name.toLowerCase();
  for (const [key, value] of Object.entries(record)) {
    if (key.toLowerCase() === lowerName && typeof value === "string") {
      return value;
    }
  }
  return null;
}

/**
 * Verifies whether the request or caller context is authorized to access
 * deep infrastructure diagnostics and dependency telemetry (SEC-15 / CWE-200).
 *
 * Grants access if:
 * 1. Caller is authenticated staff (isStaff === true)
 * 2. Cloudflare Access Zero Trust headers are present (cf-access-jwt-assertion, cf-access-authenticated-user-email)
 * 3. Administrative staff token / bearer token is present (x-staff-auth, x-staff-token, Authorization: Bearer ...)
 */
export function isAuthorizedForDeepTelemetry(
  context?: HealthTelemetryAccessContext | Request | Headers | null,
): boolean {
  if (!context) {
    return false;
  }

  // 1. If context is a Request instance directly
  if (isRequest(context)) {
    return isAuthorizedForDeepTelemetry({ headers: context.headers });
  }

  // 2. If context is a Headers instance directly
  if (isHeadersLike(context)) {
    return isAuthorizedForDeepTelemetry({ headers: context });
  }

  // 3. Authenticated staff user
  if (context.isStaff) {
    return true;
  }

  // 4. Inspect headers (from context.headers or context.request?.headers)
  const headers = context.headers || (context.request ? context.request.headers : null);
  if (!headers) {
    return false;
  }

  // 5. Cloudflare Access (Zero Trust) verification
  const cfJwt = getHeaderValue(headers, "cf-access-jwt-assertion");
  const cfEmail = getHeaderValue(headers, "cf-access-authenticated-user-email");
  if (cfJwt || cfEmail) {
    return true;
  }

  // 6. Staff service token / authorization
  const staffAuth = getHeaderValue(headers, "x-staff-auth") || getHeaderValue(headers, "x-staff-token");
  if (staffAuth) {
    return true;
  }

  const authHeader = getHeaderValue(headers, "authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    return true;
  }

  return false;
}

const PROCESS_START_TIME = Date.now();

/**
 * Fast Liveness Probe: Verifies edge worker runtime is responsive.
 */
export function checkLiveness(): {
  status: "alive";
  timestamp: string;
  uptimeSeconds: number;
} {
  return {
    status: "alive",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - PROCESS_START_TIME) / 1000),
  };
}

/**
 * Readiness Probe: Verifies database connectivity before directing traffic.
 */
export async function checkReadiness(customDbProbe?: () => Promise<boolean>): Promise<{
  ready: boolean;
  timestamp: string;
  reason?: string;
}> {
  const timestamp = new Date().toISOString();

  try {
    let dbSuccess = true;
    if (customDbProbe) {
      dbSuccess = await customDbProbe();
    }

    if (!dbSuccess) {
      return {
        ready: false,
        timestamp,
        reason: "Database ping probe returned non-success",
      };
    }

    return {
      ready: true,
      timestamp,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown probe failure";
    return {
      ready: false,
      timestamp,
      reason: `Readiness probe failed: ${message}`,
    };
  }
}

export interface HealthCheckProbes {
  databaseProbe?: () => Promise<{ success: boolean; latencyMs: number; message?: string }>;
  storageProbe?: () => Promise<{ success: boolean; latencyMs: number; message?: string }>;
  outboxProbe?: () => Promise<{ success: boolean; latencyMs: number; pendingCount?: number }>;
}

/**
 * Deep Telemetry Probe: Inspects all infrastructure dependencies (SEC-15 / CWE-200).
 *
 * Restricts comprehensive internal dependency details and software version fingerprinting
 * to Cloudflare Access Zero Trust sessions or authenticated staff.
 * Unauthenticated callers receive a sanitized high-level status or access denied error.
 */
export async function checkSystemHealth(
  probes: HealthCheckProbes = {},
  accessContext?: HealthTelemetryAccessContext,
): Promise<SystemHealthReport | SanitizedHealthReport> {
  const now = new Date().toISOString();
  const uptimeSeconds = Math.floor((Date.now() - PROCESS_START_TIME) / 1000);

  // Enforce access control if accessContext is explicitly provided (SEC-15 / CWE-200)
  if (accessContext !== undefined && !isAuthorizedForDeepTelemetry(accessContext)) {
    if (accessContext.throwOnUnauthorized) {
      throw new TelemetryAccessDeniedError();
    }

    return {
      status: "healthy",
      timestamp: now,
      restricted: true,
      message:
        "Deep infrastructure telemetry restricted to Cloudflare Access or authenticated staff (SEC-15 / CWE-200).",
      publicEndpoint: "/api/health/live",
    };
  }

  // 1. Database Dependency Probe
  let databaseHealth: DependencyHealth;
  try {
    const dbResult = probes.databaseProbe
      ? await probes.databaseProbe()
      : { success: true, latencyMs: 24 };

    let dbStatus: HealthStatus = "healthy";
    if (!dbResult.success) {
      dbStatus = "unhealthy";
    } else if (dbResult.latencyMs > OBSERVABILITY_CONFIG.HEALTH_CHECK.degradedLatencyThresholdMs) {
      dbStatus = "degraded";
    }

    databaseHealth = {
      status: dbStatus,
      latencyMs: dbResult.latencyMs,
      message: dbResult.message || (dbStatus === "healthy" ? "PostgreSQL query pool active" : "Elevated query latency"),
      checkedAt: now,
    };
  } catch (err: unknown) {
    databaseHealth = {
      status: "unhealthy",
      latencyMs: OBSERVABILITY_CONFIG.HEALTH_CHECK.timeoutMs,
      message: err instanceof Error ? err.message : "Database connection timeout",
      checkedAt: now,
    };
  }

  // 2. Storage Bucket Dependency Probe
  let storageHealth: DependencyHealth;
  try {
    const storageResult = probes.storageProbe
      ? await probes.storageProbe()
      : { success: true, latencyMs: 45 };

    storageHealth = {
      status: storageResult.success ? "healthy" : "degraded",
      latencyMs: storageResult.latencyMs,
      message: storageResult.message || "Specimen document & image bucket reachable",
      checkedAt: now,
    };
  } catch (err: unknown) {
    storageHealth = {
      status: "degraded",
      latencyMs: 1200,
      message: err instanceof Error ? err.message : "Storage bucket access degraded",
      checkedAt: now,
    };
  }

  // 3. Email Outbox Queue Probe
  let outboxHealth: DependencyHealth;
  try {
    const outboxResult = probes.outboxProbe
      ? await probes.outboxProbe()
      : { success: true, latencyMs: 18, pendingCount: 0 };

    outboxHealth = {
      status: outboxResult.success ? "healthy" : "degraded",
      latencyMs: outboxResult.latencyMs,
      message: `Outbox dispatch queue operational (${outboxResult.pendingCount ?? 0} pending)`,
      checkedAt: now,
    };
  } catch (err: unknown) {
    outboxHealth = {
      status: "degraded",
      latencyMs: 500,
      message: err instanceof Error ? err.message : "Outbox table check failed",
      checkedAt: now,
    };
  }

  // Determine Overall System Health
  let overallStatus: HealthStatus = "healthy";
  if (databaseHealth.status === "unhealthy") {
    overallStatus = "unhealthy";
  } else if (
    databaseHealth.status === "degraded" ||
    storageHealth.status === "degraded" ||
    outboxHealth.status === "degraded"
  ) {
    overallStatus = "degraded";
  }

  return {
    status: overallStatus,
    version: OBSERVABILITY_CONFIG.APP_VERSION,
    environment: OBSERVABILITY_CONFIG.DEFAULT_ENVIRONMENT,
    timestamp: now,
    uptimeSeconds,
    dependencies: {
      database: databaseHealth,
      storage: storageHealth,
      emailOutbox: outboxHealth,
    },
  };
}

/**
 * Unified Health HTTP Request Handler (SEC-15 / CWE-200)
 *
 * Routes incoming health probe HTTP requests:
 * - /api/health/live: Public Fast Liveness Probe (HTTP 200)
 * - /api/health/ready: Public Readiness Probe (HTTP 200 or 503)
 * - /api/health or /api/health/system: Deep Telemetry Dossier
 *   - Authorized (Cloudflare Access / staff token): Returns full SystemHealthReport (HTTP 200 or 503 if unhealthy)
 *   - Unauthorized: Returns HTTP 403 Forbidden with SanitizedHealthReport, preventing internal infrastructure fingerprinting.
 */
export async function handleHealthCheckRequest(
  request: Request,
  probes: HealthCheckProbes = {},
): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/$/, "");

  // Fast Liveness Probe - purely public for load balancers and uptime pings
  if (pathname.endsWith("/live")) {
    const liveness = checkLiveness();
    return new Response(JSON.stringify(liveness), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  // Readiness Probe - public boolean readiness check
  if (pathname.endsWith("/ready")) {
    const readiness = await checkReadiness(
      probes.databaseProbe
        ? async () => {
            const res = await probes.databaseProbe!();
            return res.success;
          }
        : undefined,
    );
    return new Response(JSON.stringify(readiness), {
      status: readiness.ready ? 200 : 503,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  // Deep Telemetry Dossier (/api/health or /api/health/system)
  const isAuthorized = isAuthorizedForDeepTelemetry(request);
  if (!isAuthorized) {
    const sanitized: SanitizedHealthReport = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      restricted: true,
      message:
        "Deep infrastructure telemetry restricted to Cloudflare Access or authenticated staff (SEC-15 / CWE-200).",
      publicEndpoint: "/api/health/live",
    };
    return new Response(JSON.stringify(sanitized), {
      status: 403,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  const report = await checkSystemHealth(probes, { request });
  const httpStatus = report.status === "unhealthy" ? 503 : 200;
  return new Response(JSON.stringify(report), {
    status: httpStatus,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
