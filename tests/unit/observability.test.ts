/**
 * Observability, Health Probes & Monitoring Unit Test Suite (P11-04)
 * Wrangler Surgical Instruments · Sentry, Probes, Analytics & Alerts
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import {
  scrubSensitiveData,
  addBreadcrumb,
  getBreadcrumbs,
  clearBreadcrumbs,
  captureException,
  captureMessage,
} from "@/server/observability/sentry";
import {
  checkLiveness,
  checkReadiness,
  checkSystemHealth,
  isAuthorizedForDeepTelemetry,
  TelemetryAccessDeniedError,
  handleHealthCheckRequest,
} from "@/server/observability/health";
import {
  trackQuoteRequested,
  trackCodOrderPlaced,
  trackCatalogSearch,
  trackSpecimenDownloaded,
  getAnalyticsEvents,
  clearAnalyticsEvents,
} from "@/server/observability/analytics";
import {
  evaluateOutboxQueueHealth,
  evaluateServerErrorRate,
  dispatchAlert,
} from "@/server/observability/alerts";
import { runObservabilityAudit } from "../../scripts/verify-observability.js";

describe("Observability, Health Probes & Telemetry Suite (P11-04)", () => {
  beforeEach(() => {
    clearBreadcrumbs();
    clearAnalyticsEvents();
  });

  describe("Sentry Error Telemetry & PII Data Scrubbing", () => {
    it("scrubs passwords, authorization headers, cookies, and tokens from context", () => {
      const rawContext = {
        userId: "usr_12345",
        password: "super-secret-password-123",
        authorization: "Bearer eyJhbGciOi...",
        cookie: "session_id=abcdef123456",
        nested: {
          turnstile_token: "0x4AAAAAA...",
          service_role_key: "sbp_secret...",
          safeField: "General Surgery Pack",
        },
        requestUrl: "https://wranglersurgical.com/api/test?token=sensitive-query-token&safe=param",
      };

      const scrubbed = scrubSensitiveData(rawContext);

      expect(scrubbed.userId).toBe("usr_12345");
      expect(scrubbed.password).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");
      expect(scrubbed.authorization).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");
      expect(scrubbed.cookie).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");

      const nested = scrubbed.nested as Record<string, unknown>;
      expect(nested.turnstile_token).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");
      expect(nested.service_role_key).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");
      expect(nested.safeField).toBe("General Surgery Pack");

      expect(scrubbed.requestUrl).toContain("token=[REDACTED]");
    });

    it("records operational breadcrumbs and respects circular buffer limit", () => {
      addBreadcrumb("navigation", "Navigated to /quote", "info");
      addBreadcrumb("ui", "Clicked Submit RFQ button", "info");

      const crumbs = getBreadcrumbs();
      expect(crumbs).toHaveLength(2);
      expect(crumbs[0]?.message).toBe("Navigated to /quote");
      expect(crumbs[1]?.category).toBe("ui");
    });

    it("captures exception with structured metadata, stack trace, and scrubbed context", () => {
      addBreadcrumb("http", "Dispatching POST /api/inquiries");

      const sampleError = new Error("Database connection pool saturated");
      const captured = captureException(sampleError, {
        customerEmail: "procurement@st-thomas.nhs.uk",
        session_secret: "leakable-secret-key-to-scrub",
      });

      expect(captured.id).toBeDefined();
      expect(captured.name).toBe("Error");
      expect(captured.message).toBe("Database connection pool saturated");
      expect(captured.stack).toBeDefined();
      expect(captured.breadcrumbs).toHaveLength(1);
      expect(captured.extra?.session_secret).toBe("[REDACTED_BY_OBSERVABILITY_GUARD]");
      expect(captured.extra?.customerEmail).toBe("procurement@st-thomas.nhs.uk");
    });

    it("captures synthetic operational messages into Sentry", () => {
      const captured = captureMessage("Inventory low on Metzenbaum scissors", "warning", {
        sku: "WR-SC-001",
        stockRemaining: 4,
      });

      expect(captured.name).toBe("LoggedMessage");
      expect(captured.message).toBe("Inventory low on Metzenbaum scissors");
      expect(captured.tags.severity).toBe("warning");
    });
  });

  describe("Synthetic Health & Uptime Probes", () => {
    it("validates fast liveness probe for Cloudflare load balancers", () => {
      const liveness = checkLiveness();

      expect(liveness.status).toBe("alive");
      expect(liveness.timestamp).toBeDefined();
      expect(liveness.uptimeSeconds).toBeGreaterThanOrEqual(0);
    });

    it("validates readiness probe with successful database check", async () => {
      const readiness = await checkReadiness(async () => true);

      expect(readiness.ready).toBe(true);
      expect(readiness.timestamp).toBeDefined();
      expect(readiness.reason).toBeUndefined();
    });

    it("identifies unready system when database probe fails", async () => {
      const readiness = await checkReadiness(async () => false);

      expect(readiness.ready).toBe(false);
      expect(readiness.reason).toContain("Database ping probe returned non-success");
    });

    it("generates comprehensive deep telemetry health report across all dependencies", async () => {
      const health = await checkSystemHealth({
        databaseProbe: async () => ({ success: true, latencyMs: 32 }),
        storageProbe: async () => ({ success: true, latencyMs: 40 }),
        outboxProbe: async () => ({ success: true, latencyMs: 15, pendingCount: 2 }),
      });

      expect(health.status).toBe("healthy");
      expect(health.dependencies.database.status).toBe("healthy");
      expect(health.dependencies.storage.status).toBe("healthy");
      expect(health.dependencies.emailOutbox.status).toBe("healthy");
    });

    it("marks holistic status as unhealthy when database is down", async () => {
      const health = await checkSystemHealth({
        databaseProbe: async () => ({ success: false, latencyMs: 3000, message: "Connection refused" }),
      });

      expect(health.status).toBe("unhealthy");
      expect(health.dependencies.database.status).toBe("unhealthy");
    });

    it("marks status as degraded when dependency latency is elevated", async () => {
      const health = await checkSystemHealth({
        databaseProbe: async () => ({ success: true, latencyMs: 1200 }), // > 800ms threshold
      });

      expect(health.status).toBe("degraded");
      expect(health.dependencies.database.status).toBe("degraded");
    });
  });

  describe("Deep Health Telemetry Access Guard (SEC-15 / CWE-200)", () => {
    it("rejects unauthorized access when no credentials or headers are present", () => {
      expect(isAuthorizedForDeepTelemetry()).toBe(false);
      expect(isAuthorizedForDeepTelemetry({})).toBe(false);
      expect(isAuthorizedForDeepTelemetry({ headers: {} })).toBe(false);
      expect(isAuthorizedForDeepTelemetry(new Request("https://wranglersurgical.com/api/health"))).toBe(false);
    });

    it("authorizes when isStaff flag is explicitly true", () => {
      expect(isAuthorizedForDeepTelemetry({ isStaff: true })).toBe(true);
    });

    it("authorizes when Cloudflare Access Zero Trust headers are present", () => {
      const jwtReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { "cf-access-jwt-assertion": "eyJhbGciOiJSUzI1Ni..." },
      });
      expect(isAuthorizedForDeepTelemetry(jwtReq)).toBe(true);

      const emailReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { "cf-access-authenticated-user-email": "admin@wranglersurgical.com" },
      });
      expect(isAuthorizedForDeepTelemetry(emailReq)).toBe(true);

      expect(isAuthorizedForDeepTelemetry({
        headers: { "cf-access-jwt-assertion": "eyJhb..." },
      })).toBe(true);
    });

    it("authorizes when staff token or bearer authorization header is present", () => {
      const staffTokenReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { "x-staff-auth": "secret-ops-token" },
      });
      expect(isAuthorizedForDeepTelemetry(staffTokenReq)).toBe(true);

      const bearerReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { authorization: "Bearer op-session-12345" },
      });
      expect(isAuthorizedForDeepTelemetry(bearerReq)).toBe(true);
    });

    it("returns sanitized report and hides internal dependencies when unauthenticated accessContext is passed", async () => {
      const unauthReq = new Request("https://wranglersurgical.com/api/health");
      const health = await checkSystemHealth({}, { request: unauthReq });

      expect("restricted" in health && health.restricted).toBe(true);
      expect(health.status).toBe("healthy");
      expect((health as Record<string, unknown>).dependencies).toBeUndefined();
      expect((health as Record<string, unknown>).version).toBeUndefined();
      expect((health as Record<string, unknown>).environment).toBeUndefined();
    });

    it("throws TelemetryAccessDeniedError when throwOnUnauthorized is true", async () => {
      await expect(
        checkSystemHealth({}, { isStaff: false, throwOnUnauthorized: true }),
      ).rejects.toThrow(TelemetryAccessDeniedError);
    });

    it("returns full dependency report when accessContext is authorized", async () => {
      const health = await checkSystemHealth(
        {
          databaseProbe: async () => ({ success: true, latencyMs: 20 }),
        },
        { isStaff: true },
      );

      expect("dependencies" in health).toBe(true);
      if ("dependencies" in health) {
        expect(health.version).toBeDefined();
        expect(health.environment).toBeDefined();
        expect(health.dependencies.database.latencyMs).toBe(20);
      }
    });

    describe("handleHealthCheckRequest HTTP Handler", () => {
      it("allows public access to /api/health/live (fast liveness probe)", async () => {
        const req = new Request("https://wranglersurgical.com/api/health/live");
        const res = await handleHealthCheckRequest(req);

        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.status).toBe("alive");
      });

      it("allows public access to /api/health/ready with 200 on healthy probe", async () => {
        const req = new Request("https://wranglersurgical.com/api/health/ready");
        const res = await handleHealthCheckRequest(req, {
          databaseProbe: async () => ({ success: true, latencyMs: 15 }),
        });

        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.ready).toBe(true);
      });

      it("returns 503 on /api/health/ready when database is unready", async () => {
        const req = new Request("https://wranglersurgical.com/api/health/ready");
        const res = await handleHealthCheckRequest(req, {
          databaseProbe: async () => ({ success: false, latencyMs: 2000, message: "DB down" }),
        });

        expect(res.status).toBe(503);
        const data = await res.json();
        expect(data.ready).toBe(false);
      });

      it("returns HTTP 403 Forbidden with sanitized payload on unauthorized /api/health request", async () => {
        const req = new Request("https://wranglersurgical.com/api/health");
        const res = await handleHealthCheckRequest(req);

        expect(res.status).toBe(403);
        const data = await res.json();
        expect(data.restricted).toBe(true);
        expect(data.dependencies).toBeUndefined();
        expect(data.version).toBeUndefined();
        expect(data.publicEndpoint).toBe("/api/health/live");
      });

      it("returns HTTP 200 with full telemetry on /api/health when Cloudflare Access JWT header is present", async () => {
        const req = new Request("https://wranglersurgical.com/api/health", {
          headers: { "cf-access-jwt-assertion": "valid.cf.jwt.token" },
        });
        const res = await handleHealthCheckRequest(req, {
          databaseProbe: async () => ({ success: true, latencyMs: 25 }),
        });

        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.status).toBe("healthy");
        expect(data.version).toBeDefined();
        expect(data.dependencies.database.latencyMs).toBe(25);
      });

      it("returns HTTP 503 with full telemetry on /api/health when an authorized system is unhealthy", async () => {
        const req = new Request("https://wranglersurgical.com/api/health", {
          headers: { authorization: "Bearer valid-token" },
        });
        const res = await handleHealthCheckRequest(req, {
          databaseProbe: async () => ({ success: false, latencyMs: 5000, message: "Fatal error" }),
        });

        expect(res.status).toBe(503);
        const data = await res.json();
        expect(data.status).toBe("unhealthy");
        expect(data.dependencies.database.status).toBe("unhealthy");
      });
    });
  });

  describe("Privacy-Preserving Commercial Analytics", () => {
    it("records B2B quotation requested conversion event without cookies", () => {
      const event = trackQuoteRequested({
        quoteId: "q_hospital_12345",
        linesCount: 12,
        destinationCountry: "gb",
        totalEstimatedUsd: 14500,
      });

      expect(event.eventName).toBe("quote_requested");
      expect(event.path).toBe("/quote");
      expect(event.properties.destinationCountry).toBe("GB");
      expect(event.properties.totalEstimatedUsd).toBe(14500);

      const buffer = getAnalyticsEvents();
      expect(buffer).toHaveLength(1);
    });

    it("records Pakistani domestic COD order conversion event", () => {
      const event = trackCodOrderPlaced({
        orderId: "ord_cod_98765",
        deliveryZone: "punjab_urban",
        totalPkr: 32000,
        itemsCount: 4,
      });

      expect(event.eventName).toBe("cod_order_placed");
      expect(event.properties.deliveryZone).toBe("punjab_urban");
      expect(event.properties.totalPkr).toBe(32000);
    });

    it("records catalog search query and results count", () => {
      const event = trackCatalogSearch("titanium needle holder", "general", 8);

      expect(event.eventName).toBe("catalog_search");
      expect(event.properties.query).toBe("titanium needle holder");
      expect(event.properties.resultsCount).toBe(8);
    });

    it("records clinical documentation and IFU download events", () => {
      const event = trackSpecimenDownloaded("ce_declaration", "iso-13485-cert.pdf");

      expect(event.eventName).toBe("specimen_downloaded");
      expect(event.properties.documentType).toBe("ce_declaration");
    });
  });

  describe("Operational Alerting & Dead-Letter Watchdog", () => {
    it("triggers critical alert when outbox has terminal failed messages", () => {
      const assessment = evaluateOutboxQueueHealth({
        pendingCount: 5,
        processingCount: 0,
        sentCount: 150,
        failedCount: 1, // >= 1 threshold
        stuckPendingCount: 0,
      });

      expect(assessment.hasAlert).toBe(true);
      expect(assessment.alert?.severity).toBe("critical");
      expect(assessment.alert?.title).toContain("Dead-Letter Failure");
      expect(assessment.alert?.recipientEmail).toBe("export@wranglersurgical.com");
    });

    it("triggers warning alert when outbox queue has stuck congested messages", () => {
      const assessment = evaluateOutboxQueueHealth({
        pendingCount: 12,
        processingCount: 0,
        sentCount: 200,
        failedCount: 0,
        stuckPendingCount: 4, // >= 3 threshold
      });

      expect(assessment.hasAlert).toBe(true);
      expect(assessment.alert?.severity).toBe("warning");
      expect(assessment.alert?.title).toContain("Queue Congestion");
    });

    it("returns hasAlert: false when outbox queue is operational and healthy", () => {
      const assessment = evaluateOutboxQueueHealth({
        pendingCount: 2,
        processingCount: 1,
        sentCount: 300,
        failedCount: 0,
        stuckPendingCount: 0,
      });

      expect(assessment.hasAlert).toBe(false);
      expect(assessment.alert).toBeUndefined();
    });

    it("triggers critical alert when 5xx server error rate breaches 1.0% threshold", () => {
      const assessment = evaluateServerErrorRate({
        totalRequests: 200,
        server5xxCount: 4, // 2.0% error rate
      });

      expect(assessment.hasAlert).toBe(true);
      expect(assessment.errorRatePercent).toBe(2.0);
      expect(assessment.alert?.severity).toBe("critical");
      expect(assessment.alert?.title).toContain("Elevated 5xx Server Error Spike");
    });

    it("ignores statistical noise when request volume is insufficient", () => {
      const assessment = evaluateServerErrorRate({
        totalRequests: 5,
        server5xxCount: 1,
      });

      expect(assessment.hasAlert).toBe(false);
    });

    it("simulates alert dispatch to operations desks", async () => {
      const result = await dispatchAlert({
        id: "alert-123",
        severity: "critical",
        title: "Test Alert",
        description: "Test description",
        metric: "test_metric",
        threshold: "1",
        currentValue: 2,
        triggeredAt: new Date().toISOString(),
        recipientEmail: "export@wranglersurgical.com",
      });

      expect(result.dispatched).toBe(true);
      expect(result.channel).toBe("email_and_webhook");
    });
  });

  describe("Automated Observability CLI & Report Generator", () => {
    it("executes CLI audit cleanly and writes report artifact", () => {
      const result = runObservabilityAudit();

      expect(result.status).toBe("PASS");
      expect(result.violations).toHaveLength(0);
      expect(result.healthProbes).toHaveLength(3);
      expect(result.alertThresholds).toHaveLength(3);
      expect(result.analyticsEvents).toHaveLength(5);

      const reportPath = path.resolve(process.cwd(), "data/observability-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedReport = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedReport.status).toBe("PASS");
    });
  });

  describe("VULN-05: Cloudflare Access Header Spoofing Prevention on /api/health", () => {
    function createTestCfAccessJwt(email = "admin@wranglersurgical.com", expSeconds = 3600): string {
      const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "key-1" })).toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          email,
          sub: "staff-123",
          iss: "https://wranglersurgical.cloudflareaccess.com",
          exp: Math.floor(Date.now() / 1000) + expSeconds,
        }),
      ).toString("base64url");
      return `${header}.${payload}.mockSignatureString`;
    }

    it("strictly rejects spoofed cf-access-authenticated-user-email when no JWT is provided in production mode", () => {
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: { "cf-access-authenticated-user-email": "admin@wranglersurgical.com" },
      });

      // In production mode (overrideIsTest = false), unverified email headers must be blocked
      expect(isAuthorizedForDeepTelemetry(req, false)).toBe(false);
    });

    it("strictly rejects non-corporate email domains in cf-access-authenticated-user-email even in test mode", () => {
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: { "cf-access-authenticated-user-email": "hacker@evil.com" },
      });

      expect(isAuthorizedForDeepTelemetry(req, true)).toBe(false);
    });

    it("strictly rejects header mismatch where cf-access-authenticated-user-email differs from JWT identity", () => {
      const validJwt = createTestCfAccessJwt("admin@wranglersurgical.com");
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: {
          "cf-access-jwt-assertion": validJwt,
          "cf-access-authenticated-user-email": "impostor@wranglersurgical.com",
        },
      });

      expect(isAuthorizedForDeepTelemetry(req, false)).toBe(false);
    });

    it("strictly rejects unauthorized staff token or bearer token in production mode", () => {
      const staffReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { "x-staff-auth": "unauthorized-token-123" },
      });
      expect(isAuthorizedForDeepTelemetry(staffReq, false)).toBe(false);

      const bearerReq = new Request("https://wranglersurgical.com/api/health", {
        headers: { authorization: "Bearer unverified-token" },
      });
      expect(isAuthorizedForDeepTelemetry(bearerReq, false)).toBe(false);
    });

    it("authorizes valid Cloudflare Access JWT in production runtime when claims match corporate domain", () => {
      const validJwt = createTestCfAccessJwt("ops@wranglersurgical.com");
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: {
          "cf-access-jwt-assertion": validJwt,
          "cf-access-authenticated-user-email": "ops@wranglersurgical.com",
        },
      });

      expect(isAuthorizedForDeepTelemetry(req, false)).toBe(true);
    });

    it("authorizes matching shared secret in production runtime", () => {
      const secret = "wrangler-super-secret-telemetry-key-2026";
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: { "x-staff-auth": secret },
      });

      expect(isAuthorizedForDeepTelemetry({ headers: req.headers, secretKey: secret }, false)).toBe(true);
    });

    it("strictly rejects unverified Service Token in production mode when server credentials are not configured (AUD-001)", () => {
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: {
          "cf-access-client-id": "12345678901234567890",
          "cf-access-client-secret": "abcdefghijklmnopqrstuvwxyz12345678901234",
        },
      });

      // In production mode (overrideIsTest = false) without configured server secrets
      expect(isAuthorizedForDeepTelemetry(req, false)).toBe(false);
    });

    it("strictly rejects invalid Service Token credentials in production mode (AUD-001)", () => {
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: {
          "cf-access-client-id": "real-service-client-id-001",
          "cf-access-client-secret": "wrong-client-secret-at-least-32-chars-long",
        },
      });

      expect(
        isAuthorizedForDeepTelemetry(
          {
            headers: req.headers,
            cfAccessClientId: "real-service-client-id-001",
            cfAccessClientSecret: "actual-valid-client-secret-at-least-32-chars-long",
          },
          false,
        ),
      ).toBe(false);
    });

    it("authorizes valid matching Service Token credentials in production mode (AUD-001)", () => {
      const req = new Request("https://wranglersurgical.com/api/health", {
        headers: {
          "cf-access-client-id": "real-service-client-id-001",
          "cf-access-client-secret": "actual-valid-client-secret-at-least-32-chars-long",
        },
      });

      expect(
        isAuthorizedForDeepTelemetry(
          {
            headers: req.headers,
            cfAccessClientId: "real-service-client-id-001",
            cfAccessClientSecret: "actual-valid-client-secret-at-least-32-chars-long",
          },
          false,
        ),
      ).toBe(true);
    });
  });
});
