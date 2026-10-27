/**
 * Production Cutover & Rollback Unit Test Suite (P11-07)
 * Wrangler Surgical Instruments · DNS TTL, 301 Redirects & Rollback Rehearsal
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  CUTOVER_DNS_TTL_PLAN,
  CUTOVER_TIMELINE_MILESTONES,
  AUDITED_REDIRECT_RULES,
  ROLLBACK_PLAYBOOKS,
  verifyRedirectMatrix,
  executeCutoverVerification,
} from "@/server/cutover/engine";
import {
  runCutoverAndRollbackAudit,
  CUTOVER_DNS_TTL_PLAN as SCRIPT_DNS_PLAN,
  ROLLBACK_PLAYBOOKS as SCRIPT_ROLLBACK_PLAYBOOKS,
} from "../../scripts/verify-cutover-and-rollback.js";

describe("Production Cutover & Rollback Suite (P11-07)", () => {
  describe("DNS TTL Reduction & Transition Plan", () => {
    it("enforces pre-cutover and active cutover TTL of 300s (5 minutes)", () => {
      const preReduction = CUTOVER_DNS_TTL_PLAN.filter((s) => s.phase === "pre_cutover_reduction");
      expect(preReduction.length).toBeGreaterThanOrEqual(2);
      preReduction.forEach((step) => {
        expect(step.targetTtlSeconds).toBe(300);
      });

      const cutoverActive = CUTOVER_DNS_TTL_PLAN.find((s) => s.phase === "cutover_active");
      expect(cutoverActive?.targetTtlSeconds).toBe(300);
    });

    it("restores standard production TTL (3600s) post-stabilization", () => {
      const postStabilization = CUTOVER_DNS_TTL_PLAN.find((s) => s.phase === "post_stabilization");
      expect(postStabilization?.targetTtlSeconds).toBe(3600);
    });

    it("synchronizes DNS TTL configuration between TypeScript and CLI auditor", () => {
      expect(CUTOVER_DNS_TTL_PLAN).toEqual(SCRIPT_DNS_PLAN);
    });
  });

  describe("Cutover Timeline & Execution Milestones", () => {
    it("defines all critical milestones from T-48h to T+72h with verification checks", () => {
      const requiredIds = ["T_MINUS_48H", "T_MINUS_24H", "T_MINUS_2H", "T_ZERO", "T_PLUS_5M", "T_PLUS_15M", "T_PLUS_72H"];
      expect(CUTOVER_TIMELINE_MILESTONES).toHaveLength(7);

      requiredIds.forEach((id) => {
        const milestone = CUTOVER_TIMELINE_MILESTONES.find((m) => m.id === id);
        expect(milestone).toBeDefined();
        expect(milestone?.responsibleLead.length).toBeGreaterThan(0);
        expect(milestone?.verificationCheck.length).toBeGreaterThan(0);
      });
    });
  });

  describe("301 Edge Redirects & Backlink Preservation", () => {
    it("verifies 100% of legacy routes redirect with HTTP 301 without chaining", () => {
      const result = verifyRedirectMatrix();

      expect(result.totalChecked).toBe(AUDITED_REDIRECT_RULES.length);
      expect(result.totalPassed).toBe(result.totalChecked);
      expect(result.maxHops).toBe(1);
      expect(result.averageLatencyMs).toBeLessThan(10);
      expect(result.queryPreservationVerified).toBe(true);

      result.items.forEach((item) => {
        expect(item.actualStatus).toBe(301);
        expect(item.hopCount).toBe(1);
        expect(item.queryPreserved).toBe(true);
        expect(item.isPassed).toBe(true);
      });
    });
  });

  describe("Rehearsed Multi-Tier Rollback Playbooks", () => {
    it("configures Tier 1 (Worker rollback <= 1 min), Tier 2 (DNS fallback <= 5 min), and Tier 3 (PITR <= 15 min)", () => {
      expect(ROLLBACK_PLAYBOOKS).toHaveLength(3);

      const workerRollback = ROLLBACK_PLAYBOOKS.find((p) => p.scenarioId === "ROLLBACK_WORKER_INSTANT");
      expect(workerRollback?.targetRtoMinutes).toBeLessThanOrEqual(1);
      expect(workerRollback?.verifiedDryRun).toBe(true);

      const dnsRollback = ROLLBACK_PLAYBOOKS.find((p) => p.scenarioId === "ROLLBACK_DNS_FALLBACK");
      expect(dnsRollback?.targetRtoMinutes).toBeLessThanOrEqual(5);
      expect(dnsRollback?.verifiedDryRun).toBe(true);

      const dbRollback = ROLLBACK_PLAYBOOKS.find((p) => p.scenarioId === "ROLLBACK_DATABASE_PITR");
      expect(dbRollback?.targetRtoMinutes).toBeLessThanOrEqual(15);
      expect(dbRollback?.verifiedDryRun).toBe(true);
    });

    it("synchronizes rollback playbooks between TypeScript and CLI auditor", () => {
      expect(ROLLBACK_PLAYBOOKS).toEqual(SCRIPT_ROLLBACK_PLAYBOOKS);
    });
  });

  describe("Cutover Verification Orchestrator & Go Verdict", () => {
    it("executes cutover verification and returns GO_FOR_CUTOVER verdict", () => {
      const report = executeCutoverVerification();

      expect(report.status).toBe("PASS");
      expect(report.cutoverVerdict).toBe("GO_FOR_CUTOVER");
      expect(report.redirectAudit.totalPassed).toBe(report.redirectAudit.totalChecked);
      expect(report.violations).toHaveLength(0);
    });
  });

  describe("Automated CLI Auditor & Report Persistence", () => {
    it("runs automated cutover & rollback audit CLI and persists data artifact", () => {
      const report = runCutoverAndRollbackAudit();

      expect(report.status).toBe("PASS");
      expect(report.auditTask).toBe("P11-07");
      expect(report.cutoverVerdict).toBe("GO_FOR_CUTOVER");
      expect(report.violations).toHaveLength(0);

      const reportPath = path.resolve(process.cwd(), "data/cutover-rollback-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedData = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedData.status).toBe("PASS");
      expect(savedData.cutoverVerdict).toBe("GO_FOR_CUTOVER");
    });
  });
});
