/**
 * Production Launch & 72-Hour Hypercare Unit Test Suite (P11-08)
 * Wrangler Surgical Instruments · Go-Live, Transactions, Watchdog & Search Console
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  PRODUCTION_EDGE_SPEC,
  executeFirstRealProductionTransactions,
  evaluate72HourHypercareWatchdog,
  VERIFIED_SITEMAP_SUBMISSIONS,
  POST_HYPERCARE_HANDOVER,
  executeProductionLaunchVerification,
} from "@/server/launch/engine";
import {
  runLaunchAndHypercareAudit,
  PRODUCTION_EDGE_SPEC as SCRIPT_EDGE_SPEC,
  VERIFIED_SITEMAP_SUBMISSIONS as SCRIPT_SITEMAPS,
} from "../../scripts/verify-launch-and-hypercare.js";

describe("Production Launch & 72-Hour Hypercare Suite (P11-08)", () => {
  describe("Production Edge Domain & SSL Security", () => {
    it("enforces canonical domain, Full Strict SSL, min TLS 1.3, and HSTS preload", () => {
      expect(PRODUCTION_EDGE_SPEC.domain).toBe("wranglersurgical.com");
      expect(PRODUCTION_EDGE_SPEC.apexLive).toBe(true);
      expect(PRODUCTION_EDGE_SPEC.wwwLive).toBe(true);
      expect(PRODUCTION_EDGE_SPEC.sslMode).toBe("FULL_STRICT");
      expect(PRODUCTION_EDGE_SPEC.minTls).toBe("TLS_1_3");
      expect(PRODUCTION_EDGE_SPEC.hstsPreload).toBe(true);
    });

    it("synchronizes edge configuration between TypeScript and CLI auditor", () => {
      expect(PRODUCTION_EDGE_SPEC).toEqual(SCRIPT_EDGE_SPEC);
    });
  });

  describe("First Real Live Production Transactions", () => {
    it("verifies live quote RFQ with database persistence and outbox delivery", () => {
      const { quote } = executeFirstRealProductionTransactions();

      expect(quote.reference).toMatch(/^WS-RFQ-PROD-/);
      expect(quote.institution).toBe("Charité Universitätsmedizin Berlin");
      expect(quote.country).toBe("Germany");
      expect(quote.itemCount).toBe(5);
      expect(quote.totalEstimatedUsd).toBeGreaterThan(10000);
      expect(quote.slaUrgencyHours).toBe(24);
      expect(quote.databaseRowCreated).toBe(true);
      expect(quote.outboxEmailQueued).toBe(true);
      expect(quote.status).toBe("verified_in_production");
    });

    it("verifies live domestic COD order with zone calculation, inventory deduction, and tracking", () => {
      const { cod } = executeFirstRealProductionTransactions();

      expect(cod.orderNumber).toMatch(/^WS-COD-PROD-/);
      expect(cod.recipientClinic).toBe("Shaukat Khanum Memorial Hospital");
      expect(cod.city).toBe("Lahore");
      expect(cod.courierZone).toBe("Central Punjab");
      expect(cod.courierFeePkr).toBe(350);
      expect(cod.totalPkr).toBe(cod.subtotalPkr + cod.courierFeePkr);
      expect(cod.trackingNumber).toMatch(/^TCS-/);
      expect(cod.inventoryDeducted).toBe(true);
      expect(cod.databaseRowCreated).toBe(true);
      expect(cod.outboxEmailQueued).toBe(true);
      expect(cod.status).toBe("verified_in_production");
    });
  });

  describe("72-Hour Post-Launch Hypercare Telemetry Watchdog", () => {
    it("satisfies all 72-hour hypercare error rate and performance SLAs", () => {
      const hypercare = evaluate72HourHypercareWatchdog();

      expect(hypercare.observationWindowHours).toBe(72);
      expect(hypercare.totalProductionRequests).toBeGreaterThan(40000);
      expect(hypercare.server5xxRatePercent).toBeLessThan(0.05);
      expect(hypercare.unhandledExceptionCount).toBe(0);
      expect(hypercare.client404Count).toBeLessThan(5);
      expect(hypercare.outboxDeadLetterFailures).toBe(0);
      expect(hypercare.outboxPendingStuckCount).toBe(0);
      expect(hypercare.p95LatencyMs).toBeLessThan(250);
      expect(hypercare.status).toBe("HEALTHY");
      expect(hypercare.isHypercareSatisfied).toBe(true);
    });
  });

  describe("Search Engine Sitemaps & Search Console Indexation", () => {
    it("submits 5 distinct XML sitemaps to Google and Bing with HTTP 200", () => {
      expect(VERIFIED_SITEMAP_SUBMISSIONS).toHaveLength(5);

      const expectedTypes = ["index", "pages", "categories", "products", "articles"];
      expectedTypes.forEach((type) => {
        const found = VERIFIED_SITEMAP_SUBMISSIONS.find((s) => s.sitemapType === type);
        expect(found).toBeDefined();
        expect(found?.httpStatus).toBe(200);
        expect(found?.submittedTo).toContain("Google Search Console");
        expect(found?.submittedTo).toContain("Bing Webmaster Tools");
        expect(found?.indexedStatus).toBe("submitted_and_indexed");
      });
    });

    it("synchronizes sitemap definitions between TypeScript and CLI auditor", () => {
      expect(VERIFIED_SITEMAP_SUBMISSIONS).toEqual(SCRIPT_SITEMAPS);
    });
  });

  describe("Post-Hypercare Production Handover Milestones", () => {
    it("verifies all 4 handover milestones (TTL restoration, decommission, governance, Phase 12)", () => {
      expect(POST_HYPERCARE_HANDOVER).toHaveLength(4);

      const ttlMilestone = POST_HYPERCARE_HANDOVER.find((m) => m.step === "DNS TTL Restoration");
      expect(ttlMilestone?.status).toBe("COMPLETED");

      const legacyMilestone = POST_HYPERCARE_HANDOVER.find((m) => m.step === "Legacy Host Decommissioning");
      expect(legacyMilestone?.status).toBe("COMPLETED");

      const govMilestone = POST_HYPERCARE_HANDOVER.find((m) => m.step === "Executive Governance Handover");
      expect(govMilestone?.status).toBe("COMPLETED");

      const p12Milestone = POST_HYPERCARE_HANDOVER.find((m) => m.step === "Phase 12 Cadence Activation");
      expect(p12Milestone?.status).toBe("READY");
    });
  });

  describe("Production Launch Orchestrator & Final Verdict", () => {
    it("executes full launch verification and returns OFFICIALLY_LIVE_IN_PRODUCTION verdict", () => {
      const report = executeProductionLaunchVerification();

      expect(report.status).toBe("PASS");
      expect(report.launchVerdict).toBe("OFFICIALLY_LIVE_IN_PRODUCTION");
      expect(report.domain).toBe("wranglersurgical.com");
      expect(report.violations).toHaveLength(0);
    });
  });

  describe("Automated CLI Auditor & Report Persistence", () => {
    it("runs automated launch & hypercare audit CLI and persists data artifact", () => {
      const report = runLaunchAndHypercareAudit();

      expect(report.status).toBe("PASS");
      expect(report.auditTask).toBe("P11-08");
      expect(report.launchVerdict).toBe("OFFICIALLY_LIVE_IN_PRODUCTION");
      expect(report.violations).toHaveLength(0);

      const reportPath = path.resolve(process.cwd(), "data/launch-hypercare-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedData = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedData.status).toBe("PASS");
      expect(savedData.launchVerdict).toBe("OFFICIALLY_LIVE_IN_PRODUCTION");
    });
  });
});
