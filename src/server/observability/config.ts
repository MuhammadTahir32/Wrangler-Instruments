/**
 * Observability & Telemetry Configuration Matrix
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 */

export const OBSERVABILITY_CONFIG = {
  APP_VERSION: "1.0.0",
  DEFAULT_ENVIRONMENT: (process.env.ENVIRONMENT || "development") as
    | "development"
    | "staging"
    | "production",

  // Sentry Error Tracking Configuration
  SENTRY: {
    dsn: process.env.SENTRY_DSN || "https://placeholder-key@o123456.ingest.sentry.io/7891011",
    tracesSampleRate: process.env.ENVIRONMENT === "production" ? 0.2 : 1.0,
    errorSampleRate: 1.0, // Always 100% of unhandled exceptions
    maxBreadcrumbs: 50,
    attachStacktrace: true,
  },

  // Health Probes & Uptime Settings
  HEALTH_CHECK: {
    timeoutMs: 3000,
    degradedLatencyThresholdMs: 800,
    unhealthyLatencyThresholdMs: 2500,
  },

  // Alerting Thresholds
  THRESHOLDS: {
    // 5xx Server Error Rate: Trigger critical alert if > 1.0% over 5-minute window
    errorRate5xxPercent: 1.0,
    // Outbox Queue Dead-Letter Thresholds
    outboxMaxFailedCount: 1, // Alert on ANY permanent failure
    outboxMaxStuckPendingCount: 3, // Alert if 3+ messages pending > 10 minutes
    outboxMaxPendingAgeSeconds: 600, // 10 minutes
  },

  // Operations Notification Desks
  ALERTS: {
    primaryRecipient: "export@wranglersurgical.com",
    securityRecipient: "security@wranglersurgical.com",
  },

  // PII Scrubbing Rules (Compliance with EU GDPR & HIPAA/ISO 13485)
  PII_SCRUBBING: {
    sensitiveKeys: [
      "password",
      "token",
      "secret",
      "authorization",
      "cookie",
      "turnstile_token",
      "session_secret",
      "service_role_key",
      "credit_card",
      "cvv",
    ],
    sensitiveQueryPatterns: [
      /token=[^&]*/gi,
      /secret=[^&]*/gi,
      /key=[^&]*/gi,
      /password=[^&]*/gi,
    ],
  },
} as const;
