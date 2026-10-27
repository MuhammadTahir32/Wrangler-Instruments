/**
 * Database Backup, PITR & Staging Restore Drill Unit Test Suite (P11-05)
 * Wrangler Surgical Instruments · Disaster Recovery & Business Continuity
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  PRODUCTION_BACKUP_POLICY,
  validateBackupPolicy,
  resolvePitrTargetTime,
} from "@/server/backup/policy";
import {
  generateProductionBackupManifest,
  executeStagingRestoreDrill,
  sanitizeStagingData,
  CORE_DATABASE_TABLES,
} from "@/server/backup/restore-drill";
import {
  runBackupAndRestoreAudit,
  CORE_DATABASE_TABLES as SCRIPT_CORE_TABLES,
} from "../../scripts/verify-backup-and-restore.js";

describe("Database Backup, PITR & Staging Restore Drill Suite (P11-05)", () => {
  describe("Disaster Recovery SLAs & Retention Policy", () => {
    it("enforces RPO SLA <= 5 minutes and RTO SLA <= 15 minutes", () => {
      expect(PRODUCTION_BACKUP_POLICY.rpoMinutesSla).toBeLessThanOrEqual(5);
      expect(PRODUCTION_BACKUP_POLICY.rtoMinutesSla).toBeLessThanOrEqual(15);
    });

    it("enforces continuous PITR enabled with >= 7 days retention", () => {
      expect(PRODUCTION_BACKUP_POLICY.pitr.enabled).toBe(true);
      expect(PRODUCTION_BACKUP_POLICY.pitr.retentionDays).toBeGreaterThanOrEqual(7);
      expect(PRODUCTION_BACKUP_POLICY.pitr.walArchivingIntervalSeconds).toBe(60);
    });

    it("enforces 7-year regulatory compliance retention for ISO 13485 / FDA 21 CFR 820", () => {
      expect(PRODUCTION_BACKUP_POLICY.exports.complianceRetentionYears).toBe(7);
      expect(PRODUCTION_BACKUP_POLICY.exports.encryption).toBe("AES-256-GCM");
    });

    it("enforces multi-region geographical disaster recovery redundancy", () => {
      expect(PRODUCTION_BACKUP_POLICY.offsiteReplication.enabled).toBe(true);
      expect(PRODUCTION_BACKUP_POLICY.offsiteReplication.primaryRegion).toBe("eu-central-1");
      expect(PRODUCTION_BACKUP_POLICY.offsiteReplication.secondaryRegion).toBe("eu-west-2");
    });

    it("validates backup policy and detects compliance violations", () => {
      const valid = validateBackupPolicy(PRODUCTION_BACKUP_POLICY);
      expect(valid.isValid).toBe(true);
      expect(valid.errors).toHaveLength(0);

      const invalidPolicy = {
        ...PRODUCTION_BACKUP_POLICY,
        rpoMinutesSla: 30, // Exceeds 5m
        rtoMinutesSla: 60, // Exceeds 15m
        pitr: { ...PRODUCTION_BACKUP_POLICY.pitr, enabled: false },
        exports: { ...PRODUCTION_BACKUP_POLICY.exports, complianceRetentionYears: 2 },
      };

      const invalid = validateBackupPolicy(invalidPolicy);
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("Point-in-Time Recovery (PITR) Window Evaluation", () => {
    const fixedNow = "2026-10-28T00:00:00.000Z";

    it("permits recovery for timestamps within the 7-day retention window", () => {
      const threeDaysAgo = "2026-10-25T12:00:00.000Z";
      const result = resolvePitrTargetTime(threeDaysAgo, fixedNow, PRODUCTION_BACKUP_POLICY.pitr);
      expect(result.isRecoverable).toBe(true);
    });

    it("rejects future timestamps for PITR", () => {
      const tomorrow = "2026-10-29T00:00:00.000Z";
      const result = resolvePitrTargetTime(tomorrow, fixedNow, PRODUCTION_BACKUP_POLICY.pitr);
      expect(result.isRecoverable).toBe(false);
      expect(result.reason).toContain("future");
    });

    it("rejects timestamps older than the retention window", () => {
      const tenDaysAgo = "2026-10-18T00:00:00.000Z";
      const result = resolvePitrTargetTime(tenDaysAgo, fixedNow, PRODUCTION_BACKUP_POLICY.pitr);
      expect(result.isRecoverable).toBe(false);
      expect(result.reason).toContain("retention window");
    });

    it("rejects invalid timestamp formats", () => {
      const result = resolvePitrTargetTime("not-a-valid-date", fixedNow, PRODUCTION_BACKUP_POLICY.pitr);
      expect(result.isRecoverable).toBe(false);
      expect(result.reason).toContain("valid ISO 8601");
    });
  });

  describe("Production Backup Manifest & Cryptographic Checksum", () => {
    it("generates manifest covering all 21 core database tables", () => {
      const manifest = generateProductionBackupManifest();
      expect(manifest.totalTables).toBe(21);
      expect(Object.keys(manifest.tables)).toHaveLength(21);

      for (const table of CORE_DATABASE_TABLES) {
        expect(manifest.tables[table]).toBeDefined();
        expect(manifest.tables[table].rowCount).toBeGreaterThan(0);
        expect(manifest.tables[table].sha256Checksum).toHaveLength(64);
      }
    });

    it("manifest has valid SHA-256 overall checksum and matches schema version", () => {
      const manifest = generateProductionBackupManifest();
      expect(manifest.sha256OverallChecksum).toHaveLength(64);
      expect(manifest.schemaVersion).toBe("11_tuned_query_plan_indexes");
      expect(manifest.totalRows).toBeGreaterThan(1000);
    });

    it("synchronizes core table definitions between TypeScript and CLI auditor", () => {
      expect(CORE_DATABASE_TABLES).toEqual(SCRIPT_CORE_TABLES);
    });
  });

  describe("Staging Restore Drill Execution & Safety Gates", () => {
    it("successfully completes all 6 stages of restore drill on staging target", () => {
      const manifest = generateProductionBackupManifest();
      const report = executeStagingRestoreDrill({
        manifest,
        targetEnvironment: "staging",
        sanitizePii: true,
      });

      expect(report.status).toBe("PASS");
      expect(report.targetEnvironment).toBe("staging");
      expect(report.withinRtoSla).toBe(true);
      expect(report.manifestChecksumVerified).toBe(true);
      expect(report.smokeSanityPassed).toBe(true);
      expect(report.violations).toHaveLength(0);

      // Verify all 6 step results are present and passed
      expect(report.stepResults).toHaveLength(6);
      report.stepResults.forEach((step) => {
        expect(step.status).toBe("PASS");
      });
    });

    it("verifies 100% entity reconciliation across all 21 tables", () => {
      const manifest = generateProductionBackupManifest();
      const report = executeStagingRestoreDrill({
        manifest,
        targetEnvironment: "staging",
        sanitizePii: true,
      });

      expect(report.entityVerifications).toHaveLength(21);
      report.entityVerifications.forEach((entity) => {
        expect(entity.isMatched).toBe(true);
        expect(entity.sourceRows).toBe(entity.restoredRows);
        expect(entity.foreignKeysValid).toBe(true);
        expect(entity.sequenceSynced).toBe(true);
      });
    });

    it("enforces emergency protection: refuses to run restore drill against production without override", () => {
      const manifest = generateProductionBackupManifest();
      const report = executeStagingRestoreDrill({
        manifest,
        targetEnvironment: "production", // Production target
        emergencyProductionOverride: false, // No override
      });

      expect(report.status).toBe("FAIL");
      expect(report.violations.length).toBeGreaterThan(0);
      expect(report.violations[0]).toContain("CRITICAL SAFETY VIOLATION");
      expect(report.stepResults[0].status).toBe("FAIL");
    });

    it("allows restore against production only when emergency override is explicitly active", () => {
      const manifest = generateProductionBackupManifest();
      const report = executeStagingRestoreDrill({
        manifest,
        targetEnvironment: "production",
        emergencyProductionOverride: true,
      });

      expect(report.status).toBe("PASS");
      expect(report.targetEnvironment).toBe("production");
    });
  });

  describe("Staging PII Sanitization & Outbox Safety Neutralization", () => {
    it("masks customer emails, phones, addresses and neutralizes pending outbox dispatches", () => {
      const manifest = generateProductionBackupManifest();
      const summary = sanitizeStagingData(manifest);

      expect(summary.sanitizedEmailsCount).toBe(manifest.tables.customers.rowCount);
      expect(summary.maskedPhonesCount).toBe(manifest.tables.customers.rowCount);
      expect(summary.maskedAddressesCount).toBe(manifest.tables.addresses.rowCount);
      expect(summary.neutralizedOutboxMailsCount).toBe(manifest.tables.email_outbox.rowCount);
      expect(summary.clearedTokensCount).toBeGreaterThan(0);
    });
  });

  describe("Automated CLI Auditor & Report Artifact Persistence", () => {
    it("runs automated backup & restore audit CLI and persists data artifact", () => {
      const report = runBackupAndRestoreAudit();

      expect(report.status).toBe("PASS");
      expect(report.auditTask).toBe("P11-05");
      expect(report.withinRtoSla).toBe(true);
      expect(report.totalCoreTablesAudited).toBe(21);
      expect(report.violations).toHaveLength(0);

      const reportPath = path.resolve(process.cwd(), "data/backup-restore-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedData = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedData.status).toBe("PASS");
      expect(savedData.auditTask).toBe("P11-05");
    });
  });
});
