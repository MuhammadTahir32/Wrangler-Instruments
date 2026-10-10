/**
 * Catalog Importer & Normalization Unit Tests
 * Wrangler Surgical Instruments · P7-01
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import {
  normalizeSurgicalName,
  generateProductSlug,
  extractInstrumentDimensions,
  detectSurgicalFamily,
} from "@/features/admin/migration/surgical-normalizer";
import {
  resolveOfficialCategory,
  extractProcurementFacets,
  OFFICIAL_CATEGORIES,
} from "@/features/admin/migration/taxonomy-mapper";
import {
  parseCsvRows,
  normalizeProductRow,
  executeCatalogImport,
} from "@/features/admin/migration/catalog-importer";

describe("Catalog Normalization Engine (P7-01)", () => {
  describe("Surgical Dimension & Title Normalizer", () => {
    it("cleans HTML entities and trailing branding tags", () => {
      const dirty = "Adson Tissue Forceps &amp; Micro-Teeth &#8211; Wrangler Surgical";
      const clean = normalizeSurgicalName(dirty);
      expect(clean).toBe("Adson Tissue Forceps & Micro-Teeth");
    });

    it("extracts length in metric millimeters and imperial inches", () => {
      // 120 mm
      const mmRes = extractInstrumentDimensions("Adson Tissue Forceps 120mm 1x2 Teeth");
      expect(mmRes.lengthMm).toBe(120);
      expect(mmRes.lengthInch).toBe(4.7);

      // Centimeters: 14.5 cm -> 145 mm
      const cmRes = extractInstrumentDimensions("Metzenbaum Dissecting Scissors 14.5 cm Curved");
      expect(cmRes.lengthMm).toBe(145);
      expect(cmRes.lengthInch).toBe(5.7);

      // Fractional inches: 4 3/4" -> ~121 mm
      const fracRes = extractInstrumentDimensions('Halsted Mosquito Forceps 4 3/4" Curved');
      expect(fracRes.lengthMm).toBe(121);
      expect(fracRes.lengthInch).toBe(4.8);

      // Decimal inches: 7.0 inch -> 178 mm
      const inchRes = extractInstrumentDimensions("Mayo-Hegar Needle Holder 7.0 inch TC Gold");
      expect(inchRes.lengthMm).toBe(178);
      expect(inchRes.lengthInch).toBe(7.0);
    });

    it("detects surgical eponym family correctly", () => {
      expect(detectSurgicalFamily("Adson Micro Forceps")).toBe("Adson");
      expect(detectSurgicalFamily("Metzenbaum Curved Scissor")).toBe("Metzenbaum");
      expect(detectSurgicalFamily("Mayo-Hegar TC Needle Holder")).toBe("Mayo-Hegar");
      expect(detectSurgicalFamily("Alexander Bone Chisel")).toBe("Alexander");
      expect(detectSurgicalFamily("Generic Scalpel Handle")).toBeUndefined();
    });

    it("generates clean URL slugs with unique SKU suffix", () => {
      const slug = generateProductSlug(
        "Adson Tissue Forceps 120mm",
        "WR-101-120"
      );
      expect(slug).toBe("adson-tissue-forceps-120mm-wr-101-120");
    });
  });

  describe("Taxonomy & Procurement Facet Mapping", () => {
    it("guarantees 28 authentic categories exist", () => {
      expect(OFFICIAL_CATEGORIES).toHaveLength(28);
    });

    it("maps messy WooCommerce categories to the official 28 taxonomy slugs", () => {
      // Needle holders
      const cat1 = resolveOfficialCategory("Surgical Instruments > Needle Holders & Drivers");
      expect(cat1.slug).toBe("needle-holders");

      // Scissors
      const cat2 = resolveOfficialCategory("Operating Room > Scissors & Shears > Dissecting");
      expect(cat2.slug).toBe("scissors-shears");

      // Chisels
      const cat3 = resolveOfficialCategory("Orthopedic > Osteotomes and Chisels");
      expect(cat3.slug).toBe("chisel-osteotome");

      // Distinguishes Scalpel vs Knives & Scalpel vs Knives & Blades
      const catBlade = resolveOfficialCategory("Disposables > Surgical Scalpel Blades");
      expect(catBlade.slug).toBe("knives-blades");

      const catHandle = resolveOfficialCategory("Instruments > Scalpel Handle #3 Fitment");
      expect(catHandle.slug).toBe("knives-scalpel");

      const catScalpel = resolveOfficialCategory("Scalpel");
      expect(catScalpel.slug).toBe("scalpel");
    });

    it("extracts procurement facets accurately from instrument specs", () => {
      const facets = extractProcurementFacets(
        "Mayo-Hegar Needle Holder 180mm TC Gold German Stainless Steel Autoclave Plastic Surgery"
      );
      expect(facets.grade).toBe("Superior");
      expect(facets.material).toBe("German Stainless Steel (AISI 420/440)");
      expect(facets.sterility).toBe("Sterilizable Autoclave");
      expect(facets.tipType).toBe("TC Gold (Tungsten Carbide Inserts)");
      expect(facets.application).toBe("Plastic & Reconstructive Surgery");
    });
  });

  describe("Catalog Importer Engine & Idempotency", () => {
    it("parses CSV rows with quotes and commas accurately", () => {
      const csv = `sku,name,categories,regular_price
WR-101-120,"Adson Forceps, 120mm (1x2 Teeth)",Forceps,1450
WR-204-145,"Metzenbaum Scissors, Curved",Scissors,1800`;

      const rows = parseCsvRows(csv);
      expect(rows).toHaveLength(2);
      expect(rows[0]!.sku).toBe("WR-101-120");
      expect(rows[0]!.name).toBe("Adson Forceps, 120mm (1x2 Teeth)");
      expect(rows[0]!.regular_price).toBe("1450");
    });

    it("normalizes a valid raw row into schema-compliant record", () => {
      const rawRow = {
        sku: "WR-101-120",
        name: "Adson Tissue Forceps 120mm",
        categories: "Forceps",
        regular_price: "1450",
      };

      const { record, issues } = normalizeProductRow(rawRow, 1);
      expect(issues.filter((i) => i.severity === "error")).toHaveLength(0);
      expect(record).toBeDefined();
      expect(record?.sku).toBe("WR-101-120");
      expect(record?.lengthMm).toBe(120);
      expect(record?.categorySlug).toBe("forceps");
      expect(record?.pricePkr).toBe(1450);
      expect(record?.priceMode).toBe("public");
      expect(record?.codEligible).toBe(true);
    });

    it("rejects rows with missing instrument names as blocking errors", () => {
      const rawRow = {
        sku: "WR-999-999",
        name: "",
        categories: "Forceps",
      };

      const { record, issues } = normalizeProductRow(rawRow, 1);
      expect(record).toBeUndefined();
      expect(issues.some((i) => i.severity === "error" && i.field === "name")).toBe(true);
    });

    it("detects duplicates and guarantees idempotency against existing SKUs", () => {
      const csv = `sku,name,categories,regular_price
WR-101-120,"Adson Forceps 120mm",Forceps,1450
WR-101-120,"Adson Forceps 120mm (Duplicate Row)",Forceps,1450
WR-204-145,"Metzenbaum Scissors 145mm",Scissors,1950`;

      const existingSkus = new Set(["WR-101-120"]);
      const result = executeCatalogImport(csv, {
        isDryRun: true,
        existingCatalogSkus: existingSkus,
      });

      expect(result.stats.totalRowsProcessed).toBe(3);
      expect(result.stats.validRecordsCount).toBe(3);
      // Warning for duplicate within the file
      expect(result.stats.warningCount).toBeGreaterThan(0);
      expect(result.stats.collidedSkus).toContain("WR-101-120");

      // Idempotency: WR-101-120 is counted as update, WR-204-145 is new
      expect(result.stats.skusUpdated).toContain("WR-101-120");
      expect(result.stats.skusCreated).toContain("WR-204-145");
    });
  });
});
