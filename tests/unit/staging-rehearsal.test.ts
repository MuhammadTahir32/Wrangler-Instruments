/**
 * Staging Dress Rehearsal & Production Hardening Unit Test Suite (P11-06)
 * Wrangler Surgical Instruments · End-to-End Multi-Persona Production Simulation
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  verifyCatalogIngestionSanity,
  simulateQuoteRfqJourney,
  simulateDomesticCodJourney,
  simulateAdminLifecycleOperations,
  executeLoadSanityBenchmark,
  verifyProductionHardeningChecklist,
  executeStagingDressRehearsal,
  PRODUCTION_HARDENING_GATES,
} from "@/server/staging/dress-rehearsal";
import {
  runStagingDressRehearsalAudit,
  PRODUCTION_HARDENING_GATES as SCRIPT_GATES,
} from "../../scripts/verify-staging-rehearsal.js";

describe("Staging Dress Rehearsal & Production Hardening Suite (P11-06)", () => {
  describe("Stage 1: Production Catalog Ingestion & Taxonomy Integrity", () => {
    it("verifies 28 categories, 140 instruments, 183 specimen images, and 6 certificates", () => {
      const { result, metrics } = verifyCatalogIngestionSanity();

      expect(result.status).toBe("PASS");
      expect(metrics.categoriesVerified).toBe(28);
      expect(metrics.instrumentsVerified).toBe(140);
      expect(metrics.variantsVerified).toBe(140);
      expect(metrics.specimenImagesVerified).toBe(183);
      expect(metrics.complianceCertificatesVerified).toBe(6);
      expect(metrics.deliveryZonesVerified).toBe(4);
      expect(metrics.missingAttributesCount).toBe(0);
    });
  });

  describe("Stage 2: Institutional Quote RFQ Submission Journey", () => {
    it("submits tender RFQ with custom OEM line and assigns 24h SLA urgency", () => {
      const { result, quote } = simulateQuoteRfqJourney();

      expect(result.status).toBe("PASS");
      expect(quote.rfqReference).toMatch(/^WS-RFQ-/);
      expect(quote.buyerInstitution).toBe("St. Thomas Hospital NHS Trust");
      expect(quote.destinationCountry).toBe("United Kingdom");
      expect(quote.hasCustomOemLine).toBe(true);
      expect(quote.slaTargetHours).toBe(24);
      expect(quote.outboxNotificationQueued).toBe(true);
    });
  });

  describe("Stage 3: Pakistani Domestic COD Checkout Journey", () => {
    it("places atomic COD order with zone-based courier fee and tracking", () => {
      const { result, cod } = simulateDomesticCodJourney();

      expect(result.status).toBe("PASS");
      expect(cod.orderNumber).toMatch(/^WS-COD-/);
      expect(cod.city).toBe("Lahore");
      expect(cod.deliveryZone).toBe("Central Punjab");
      expect(cod.courierFeePkr).toBe(350);
      expect(cod.totalPkr).toBe(cod.subtotalPkr + cod.courierFeePkr);
      expect(cod.paymentMode).toBe("cod");
      expect(cod.trackingCode).toMatch(/^TCS-/);
    });
  });

  describe("Stage 4: Admin Directorate Lifecycle & RBAC Operations", () => {
    it("compiles proforma invoice, dispatches COD order, and enforces last-owner defense", () => {
      const { result, admin } = simulateAdminLifecycleOperations();

      expect(result.status).toBe("PASS");
      expect(admin.quoteConvertedToProforma).toBe(true);
      expect(admin.proformaReference).toMatch(/^PI-/);
      expect(admin.orderProgressedToDispatched).toBe(true);
      expect(admin.packingSlipGenerated).toBe(true);
      expect(admin.lastOwnerDefenseVerified).toBe(true);
    });
  });

  describe("Stage 5: Concurrent Load Sanity Benchmark", () => {
    it("satisfies P95 < 250ms latency budget and 0% error rate under 50 concurrent buyers", () => {
      const { result, benchmark } = executeLoadSanityBenchmark(50, 500);

      expect(result.status).toBe("PASS");
      expect(benchmark.totalRequests).toBe(500);
      expect(benchmark.simulatedConcurrentSessions).toBe(50);
      expect(benchmark.failedRequests).toBe(0);
      expect(benchmark.errorRatePercent).toBe(0);
      expect(benchmark.p95LatencyMs).toBeLessThan(250);
      expect(benchmark.p99LatencyMs).toBeLessThan(500);
      expect(benchmark.edgeCacheHitRatioPercent).toBeGreaterThanOrEqual(80);
      expect(benchmark.withinSla).toBe(true);
    });
  });

  describe("Stage 6: Production Hardening Checklist Verification (§16)", () => {
    it("verifies all 10 production hardening gates are satisfied", () => {
      const { result, gates } = verifyProductionHardeningChecklist();

      expect(result.status).toBe("PASS");
      expect(gates).toHaveLength(10);
      gates.forEach((gate) => {
        expect(gate.isSatisfied).toBe(true);
        expect(gate.evidence.length).toBeGreaterThan(10);
      });
    });

    it("synchronizes hardening gate definitions between TypeScript and CLI auditor", () => {
      expect(PRODUCTION_HARDENING_GATES).toEqual(SCRIPT_GATES);
    });
  });

  describe("End-to-End Orchestrator & Go/No-Go Decision Gate", () => {
    it("executes full staging dress rehearsal and returns status PASS with GO verdict", () => {
      const report = executeStagingDressRehearsal("staging");

      expect(report.status).toBe("PASS");
      expect(report.goNoGoVerdict).toBe("GO");
      expect(report.environment).toBe("staging");
      expect(report.stageResults).toHaveLength(6);
      report.stageResults.forEach((stage) => {
        expect(stage.status).toBe("PASS");
      });
      expect(report.violations).toHaveLength(0);
    });
  });

  describe("Automated CLI Auditor & Report Persistence", () => {
    it("runs automated staging rehearsal audit CLI and persists data artifact", () => {
      const report = runStagingDressRehearsalAudit();

      expect(report.status).toBe("PASS");
      expect(report.auditTask).toBe("P11-06");
      expect(report.goNoGoVerdict).toBe("GO");
      expect(report.violations).toHaveLength(0);

      const reportPath = path.resolve(process.cwd(), "data/staging-rehearsal-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedData = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedData.status).toBe("PASS");
      expect(savedData.goNoGoVerdict).toBe("GO");
    });
  });
});
