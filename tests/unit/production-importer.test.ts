/**
 * Production Catalog Importer & Snapshot Unit Tests
 * Wrangler Surgical Instruments · P7-04
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import {
  prepareProductionBatches,
  formatProductDatabasePayload,
  executeProductionIngestion,
} from "@/features/admin/migration/production-importer";
import { verifyProductionCounts } from "@/features/admin/migration/production-verifier";
import {
  generateCatalogSnapshot,
  verifySnapshotChecksum,
  computeDeterministicChecksum,
} from "@/features/admin/migration/production-snapshot";
import { NormalizedProductRecord } from "@/features/admin/migration/importer-types";

describe("Production Importer & Snapshot Suite (P7-04)", () => {
  const sampleRecords: NormalizedProductRecord[] = [
    {
      sourceId: "src-1",
      sku: "WR-SC-001",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      slug: "metzenbaum-scissors-145mm",
      categorySlug: "scissors-shears",
      categoryName: "Scissors & Shears",
      lengthMm: 145,
      lengthInch: 5.7,
      family: "Metzenbaum",
      application: "Dissection",
      style: "Curved",
      tipStyle: "Blunt",
      tipType: "Standard",
      brand: "Wrangler Surgical",
      grade: "Operating Room Premium",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable Autoclavable",
      priceMode: "public",
      pricePkr: 2400,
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
      name: "Adson Tissue Forceps 120mm 1x2 Teeth",
      slug: "adson-tissue-forceps-120mm",
      categorySlug: "forceps",
      categoryName: "Forceps",
      lengthMm: 120,
      lengthInch: 4.7,
      family: "Adson",
      application: "Tissue Grasping",
      style: "Straight",
      tipStyle: "1x2 Teeth",
      tipType: "Micro",
      brand: "Wrangler Surgical",
      grade: "Operating Room",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable",
      priceMode: "public",
      pricePkr: 1450,
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: ["https://wrangler.pk/photos/fc-001.webp"],
      certifications: ["ISO 13485:2016", "FDA 510(k)"],
    },
  ];

  describe("Batch Partitioning (prepareProductionBatches)", () => {
    it("partitions records into chunks based on batchSize", () => {
      const records = Array.from({ length: 125 }, (_, i) => ({
        ...sampleRecords[0],
        sku: `WR-TEST-${i + 1}`,
      }));

      const batches = prepareProductionBatches(records, 50);

      expect(batches).toHaveLength(3);
      expect(batches[0]).toHaveLength(50);
      expect(batches[1]).toHaveLength(50);
      expect(batches[2]).toHaveLength(25);
    });
  });

  describe("Database Row Formatting (formatProductDatabasePayload)", () => {
    it("formats complete product, variant, inventory, and image payloads", () => {
      const { product, variant, inventory, images } = formatProductDatabasePayload(
        sampleRecords[0],
        "cat-uuid-123"
      );

      expect(product.primary_category_id).toBe("cat-uuid-123");
      expect(product.sku).toBe("WR-SC-001");
      expect(product.clinical_grade).toBe("operating_room");
      expect(product.reusable_or_single).toBe("reusable");

      expect(variant.sku).toBe("WR-SC-001");
      expect(variant.price_pkr).toBe(2400);
      expect(variant.price_usd).toBeCloseTo(8.57, 1);
      expect(variant.length_mm).toBe(145);

      expect(inventory.location_code).toBe("SIALKOT_CENTRAL");
      expect(inventory.on_hand_quantity).toBe(25);

      expect(images).toHaveLength(1);
      expect(images[0].is_primary).toBe(true);
    });
  });

  describe("Count Reconciliation (verifyProductionCounts)", () => {
    it("reports overall match when live database counts match expected counts", () => {
      const report = verifyProductionCounts(sampleRecords, {
        categories: 2,
        products: 2,
        product_variants: 2,
        inventory_levels: 2,
        product_images: 2,
      });

      expect(report.overallMatch).toBe(true);
      expect(report.totalProducts).toBe(2);
      expect(report.tables).toHaveLength(5);
      for (const t of report.tables) {
        expect(t.status).toBe("matched");
        expect(t.delta).toBe(0);
      }
    });

    it("detects and flags discrepancies when live counts differ", () => {
      const report = verifyProductionCounts(sampleRecords, {
        products: 1, // Missing 1 product!
      });

      expect(report.overallMatch).toBe(false);
      const productRow = report.tables.find((t) => t.tableName === "products");
      expect(productRow?.status).toBe("discrepancy");
      expect(productRow?.delta).toBe(-1);
    });
  });

  describe("Snapshot & Checksum Integrity (generateCatalogSnapshot & verifySnapshotChecksum)", () => {
    it("generates deterministic checksum and snapshot manifest", () => {
      const snapshot = generateCatalogSnapshot(sampleRecords, "production");

      expect(snapshot.snapshotId).toContain("snapshot-production");
      expect(snapshot.itemCount).toBe(2);
      expect(snapshot.categoryCount).toBe(2);
      expect(snapshot.totalValuationPkr).toBe(3850);
      expect(snapshot.checksumSha256.length).toBeGreaterThan(16);

      const isValid = verifySnapshotChecksum(snapshot);
      expect(isValid).toBe(true);
    });

    it("rejects corrupted snapshot when payload is tampered", () => {
      const snapshot = generateCatalogSnapshot(sampleRecords, "production");

      // Tamper with data
      const tampered = {
        ...snapshot,
        data: [
          ...snapshot.data,
          { ...sampleRecords[0], sku: "CORRUPTED-SKU" },
        ],
      };

      const isValid = verifySnapshotChecksum(tampered);
      expect(isValid).toBe(false);
    });
  });
});
