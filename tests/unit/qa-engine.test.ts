/**
 * Catalog Dry-Run QA & Spot-Check Unit Tests
 * Wrangler Surgical Instruments · P7-03
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import { runDryRunQaAudit, exportQaReportToCsv } from "@/features/admin/migration/qa-engine";
import { runAutomatedFixLoop } from "@/features/admin/migration/qa-fix-loop";
import { executeSpotCheck } from "@/features/admin/migration/qa-spot-check";
import { NormalizedProductRecord } from "@/features/admin/migration/importer-types";

describe("Catalog Dry-Run QA Engine Suite (P7-03)", () => {
  const sampleCleanRecords: NormalizedProductRecord[] = [
    {
      sourceId: "src-1",
      sku: "WR-SC-001",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      slug: "metzenbaum-scissors-145mm",
      categorySlug: "general-instruments",
      categoryName: "General Instruments",
      lengthMm: 145,
      lengthInch: 5.7,
      family: "Metzenbaum",
      application: "Dissection",
      style: "Curved",
      tipStyle: "Blunt",
      tipType: "Standard",
      brand: "Wrangler Surgical",
      grade: "Operating Room",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable",
      priceMode: "public",
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: ["https://wrangler.pk/photos/sc-001.webp"],
      certifications: ["ISO 13485:2016", "EU MDR Class Ir"],
    },
    {
      sourceId: "src-2",
      sku: "WR-FC-001",
      name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
      slug: "adson-tissue-forceps-120mm",
      categorySlug: "forceps",
      categoryName: "Forceps",
      lengthMm: 120,
      lengthInch: 4.7,
      family: "Adson",
      application: "Grasping",
      style: "Straight",
      tipStyle: "1x2 Teeth",
      tipType: "Micro",
      brand: "Wrangler Surgical",
      grade: "Operating Room",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable",
      priceMode: "public",
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: ["https://wrangler.pk/photos/fc-001.webp"],
      certifications: ["ISO 13485:2016", "FDA 510(k)"],
    },
  ];

  describe("Dry-Run Audit (runDryRunQaAudit)", () => {
    it("reports 100% integrity and production-ready for clean records", () => {
      const report = runDryRunQaAudit(sampleCleanRecords);

      expect(report.totalAudited).toBe(2);
      expect(report.criticalCount).toBe(0);
      expect(report.warningCount).toBe(0);
      expect(report.integrityScore).toBe(100);
      expect(report.isProductionReady).toBe(true);
    });

    it("detects duplicate SKU collisions and flags critical blockers", () => {
      const collisionRecords: NormalizedProductRecord[] = [
        ...sampleCleanRecords,
        {
          ...sampleCleanRecords[0],
          sourceId: "src-dup",
          name: "Duplicate Metzenbaum Scissors",
        },
      ];

      const report = runDryRunQaAudit(collisionRecords);

      expect(report.criticalCount).toBeGreaterThanOrEqual(1);
      const skuCollision = report.anomalies.find((a) => a.type === "sku_collision");
      expect(skuCollision).toBeDefined();
      expect(skuCollision?.severity).toBe("critical");
      expect(skuCollision?.autoFixable).toBe(true);
    });

    it("detects missing image URLs and flags as auto-fixable warning", () => {
      const missingImageRecords: NormalizedProductRecord[] = [
        {
          ...sampleCleanRecords[0],
          imageUrls: [],
        },
      ];

      const report = runDryRunQaAudit(missingImageRecords);

      expect(report.warningCount).toBe(1);
      const imgAnomaly = report.anomalies.find((a) => a.type === "missing_image");
      expect(imgAnomaly).toBeDefined();
      expect(imgAnomaly?.autoFixable).toBe(true);
    });
  });

  describe("Automated Fix Loop (runAutomatedFixLoop)", () => {
    it("resolves collided SKUs deterministically by appending version suffixes", () => {
      const collided: NormalizedProductRecord[] = [
        { ...sampleCleanRecords[0], sku: "WR-SC-001" },
        { ...sampleCleanRecords[0], sku: "WR-SC-001" },
        { ...sampleCleanRecords[0], sku: "WR-SC-001" },
      ];

      const { fixedRecords, appliedFixesCount } = runAutomatedFixLoop(collided);

      expect(appliedFixesCount).toBeGreaterThanOrEqual(2);
      expect(fixedRecords[0].sku).toBe("WR-SC-001");
      expect(fixedRecords[1].sku).toBe("WR-SC-001-V2");
      expect(fixedRecords[2].sku).toBe("WR-SC-001-V3");
    });

    it("attaches fallback calibrated plate when images are missing", () => {
      const noImage: NormalizedProductRecord[] = [
        { ...sampleCleanRecords[0], imageUrls: [] },
      ];

      const { fixedRecords } = runAutomatedFixLoop(noImage);

      expect(fixedRecords[0].imageUrls).toContain("/brand/default-plate.webp");
    });

    it("auto-generates missing SEO slugs", () => {
      const missingSlug: NormalizedProductRecord[] = [
        { ...sampleCleanRecords[0], slug: "" },
      ];

      const { fixedRecords } = runAutomatedFixLoop(missingSlug);

      expect(fixedRecords[0].slug.length).toBeGreaterThan(5);
      expect(fixedRecords[0].slug).toContain("metzenbaum");
    });
  });

  describe("30-Hero Spot Check Gate (executeSpotCheck)", () => {
    it("evaluates matching instruments and records check flags", () => {
      const spotResults = executeSpotCheck(sampleCleanRecords);

      expect(spotResults).toHaveLength(30);

      // Metzenbaum (WR-SC-001) should match and pass
      const metzenbaumCheck = spotResults.find((r) => r.sku === "WR-SC-001");
      expect(metzenbaumCheck).toBeDefined();
      expect(metzenbaumCheck?.status).toBe("passed");
      expect(metzenbaumCheck?.checks.hasValidSku).toBe(true);
      expect(metzenbaumCheck?.checks.hasDimension).toBe(true);

      // Non-present instruments should be flagged as failed
      const unseededCheck = spotResults.find((r) => r.sku === "WR-PD-003");
      expect(unseededCheck?.status).toBe("failed");
    });
  });

  describe("CSV Report Export (exportQaReportToCsv)", () => {
    it("generates valid RFC-4180 CSV content with headers", () => {
      const report = runDryRunQaAudit(sampleCleanRecords);
      const csv = exportQaReportToCsv(report);

      expect(csv).toContain("Anomaly ID");
      expect(csv).toContain("SKU");
      expect(csv).toContain("Diagnostic Message");
    });
  });
});
