/**
 * Sentry Error Tracking & PII Sanitization Engine
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 *
 * Implements lightweight, edge-compatible error capturing with aggressive PII scrubbing
 * in compliance with GDPR, HIPAA, and ISO 13485 medical device traceability standards.
 */

import { OBSERVABILITY_CONFIG } from "./config";
import type { Breadcrumb, CapturedError } from "./types";

let breadcrumbsStore: Breadcrumb[] = [];

/**
 * Recursively sanitizes data payloads, stripping credentials, tokens, and cookies.
 */
export function scrubSensitiveData(
  target: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  if (!target || typeof target !== "object") {
    return {};
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(target)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = OBSERVABILITY_CONFIG.PII_SCRUBBING.sensitiveKeys.some((s) =>
      lowerKey.includes(s),
    );

    if (isSensitive) {
      sanitized[key] = "[REDACTED_BY_OBSERVABILITY_GUARD]";
    } else if (typeof value === "string") {
      let cleaned = value;
      for (const pattern of OBSERVABILITY_CONFIG.PII_SCRUBBING.sensitiveQueryPatterns) {
        cleaned = cleaned.replace(pattern, "token=[REDACTED]");
      }
      sanitized[key] = cleaned;
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      sanitized[key] = scrubSensitiveData(value as Record<string, unknown>);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        item && typeof item === "object" ? scrubSensitiveData(item as Record<string, unknown>) : item,
      );
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Records an operational telemetry breadcrumb into the circular buffer.
 */
export function addBreadcrumb(
  category: Breadcrumb["category"],
  message: string,
  level: Breadcrumb["level"] = "info",
  data?: Record<string, string | number | boolean | null>,
): void {
  const breadcrumb: Breadcrumb = {
    category,
    message,
    level,
    timestamp: Date.now(),
    data,
  };

  breadcrumbsStore.push(breadcrumb);

  if (breadcrumbsStore.length > OBSERVABILITY_CONFIG.SENTRY.maxBreadcrumbs) {
    breadcrumbsStore.shift();
  }
}

/**
 * Retrieves recorded telemetry breadcrumbs.
 */
export function getBreadcrumbs(): Breadcrumb[] {
  return [...breadcrumbsStore];
}

/**
 * Resets the telemetry breadcrumbs buffer (typically after event capture or in tests).
 */
export function clearBreadcrumbs(): void {
  breadcrumbsStore = [];
}

/**
 * Captures an exception with stack trace, sanitized context, and preceding breadcrumbs.
 */
export function captureException(
  error: unknown,
  context?: Record<string, unknown>,
): CapturedError {
  const errorObj = error instanceof Error ? error : new Error(String(error));
  const errorId = crypto.randomUUID();

  const sanitizedContext = scrubSensitiveData(context);

  const captured: CapturedError = {
    id: errorId,
    name: errorObj.name || "Error",
    message: errorObj.message || "An unhandled exception occurred",
    stack: errorObj.stack,
    timestamp: new Date().toISOString(),
    environment: OBSERVABILITY_CONFIG.DEFAULT_ENVIRONMENT,
    breadcrumbs: getBreadcrumbs(),
    tags: {
      appVersion: OBSERVABILITY_CONFIG.APP_VERSION,
      environment: OBSERVABILITY_CONFIG.DEFAULT_ENVIRONMENT,
    },
    extra: sanitizedContext,
  };

  // Telemetry log to console
  console.error(
    `[SENTRY_EDGE] Captured exception ${captured.id} [${captured.name}]: ${captured.message}`,
  );

  return captured;
}

/**
 * Captures a synthetic warning or info message into Sentry.
 */
export function captureMessage(
  message: string,
  level: "info" | "warning" | "error" = "info",
  context?: Record<string, unknown>,
): CapturedError {
  const errorId = crypto.randomUUID();
  const sanitizedContext = scrubSensitiveData(context);

  const captured: CapturedError = {
    id: errorId,
    name: level === "error" ? "LoggedError" : "LoggedMessage",
    message,
    timestamp: new Date().toISOString(),
    environment: OBSERVABILITY_CONFIG.DEFAULT_ENVIRONMENT,
    breadcrumbs: getBreadcrumbs(),
    tags: {
      appVersion: OBSERVABILITY_CONFIG.APP_VERSION,
      environment: OBSERVABILITY_CONFIG.DEFAULT_ENVIRONMENT,
      severity: level,
    },
    extra: sanitizedContext,
  };

  return captured;
}
