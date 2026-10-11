import { describe, it, expect } from "vitest";
import {
  sanitizeText,
  CANONICAL_BRAND_NAME,
  CANONICAL_LEGAL_ENTITY,
} from "../../src/features/admin/migration/content-sanitizer";
import {
  executeContentMigration,
  RAW_CONTENT_SOURCES,
} from "../../src/features/admin/migration/content-migration-engine";

describe("Content Migration & Sanitization Engine (P7-05)", () => {
  describe("Entity Naming Unification", () => {
    it("unifies rogue 'Wrangler Instruments UK' to canonical brand name", () => {
      const input = "Instruments manufactured by Wrangler Instruments UK are distributed globally.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain(CANONICAL_BRAND_NAME);
      expect(res.sanitizedText).not.toContain("Wrangler Instruments UK");
      expect(res.occurrences.some((o) => o.ruleId === "ENTITY_ROGUE_UK")).toBe(true);
    });

    it("unifies informal 'Wrangler-Surg' shorthand to canonical title", () => {
      const input = "Welcome to Wrangler-Surg catalog.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain(CANONICAL_BRAND_NAME);
      expect(res.sanitizedText).not.toContain("Wrangler-Surg");
      expect(res.occurrences.some((o) => o.ruleId === "ENTITY_CASUAL_SURG")).toBe(true);
    });

    it("normalizes 'Wrangler & Co' to canonical brand name", () => {
      const input = "Precision scissors from Wrangler & Co for cardiovascular procedures.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain(CANONICAL_BRAND_NAME);
      expect(res.sanitizedText).not.toContain("Wrangler & Co");
      expect(res.occurrences.some((o) => o.ruleId === "ENTITY_CASUAL_CO")).toBe(true);
    });

    it("preserves already clean canonical corporate and brand names", () => {
      const input = `${CANONICAL_BRAND_NAME} is manufactured by ${CANONICAL_LEGAL_ENTITY}.`;
      const res = sanitizeText(input, "Clean Doc", "/clean");

      expect(res.isModified).toBe(false);
      expect(res.occurrences.length).toBe(0);
      expect(res.sanitizedText).toBe(input);
    });
  });

  describe("Regulatory Claims Normalization (21 CFR 807.97 & EU MDR)", () => {
    it("prohibits 'FDA approved' claim and replaces with statutory establishment registration", () => {
      const input = "We deliver premium FDA approved instruments to surgical centers.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain("US FDA Registered Establishment & Listed Medical Devices");
      expect(res.sanitizedText).not.toContain("FDA approved");
      const occ = res.occurrences.find((o) => o.ruleId === "REGULATORY_FDA_APPROVED");
      expect(occ).toBeDefined();
      expect(occ?.regulatoryCitation).toContain("21 CFR 807.97");
    });

    it("replaces 'ISO approved' with accredited QMS certification declaration", () => {
      const input = "Our ISO approved facility adheres to highest standards.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain("ISO 13485:2016 Certified Quality Management System");
      expect(res.sanitizedText).not.toContain("ISO approved");
    });

    it("normalizes vague 'CE certified' to explicit EU MDR 2017/745 declaration", () => {
      const input = "Every retracting blade is CE certified for operating room use.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain("CE Marked in Full Compliance with EU MDR (Regulation (EU) 2017/745)");
    });

    it("replaces superlative 'best surgical steel' with ASTM F899 specification", () => {
      const input = "Manufactured from the best surgical steel available in Sialkot.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain("Medical-Grade Stainless Steel conforming to ASTM F899 and ISO 7153-1");
    });
  });

  describe("Typography & Whitespace Normalization", () => {
    it("replaces double hyphens with typographic em-dashes", () => {
      const input = "Precision engineering -- crafted for cardiac surgery.";
      const res = sanitizeText(input, "Test Doc", "/test");

      expect(res.isModified).toBe(true);
      expect(res.sanitizedText).toContain("Precision engineering — crafted for cardiac surgery.");
    });
  });

  describe("Batch Migration Pipeline Execution", () => {
    it("scans the entire content repository and builds verified output", () => {
      const batch = executeContentMigration({ isDryRun: true });

      expect(batch.isDryRun).toBe(true);
      expect(batch.items.length).toBe(RAW_CONTENT_SOURCES.length);
      expect(batch.summary.totalDocuments).toBe(RAW_CONTENT_SOURCES.length);
      expect(batch.summary.totalArticles).toBeGreaterThanOrEqual(3);
      expect(batch.summary.totalPages).toBeGreaterThanOrEqual(4);
      expect(batch.summary.totalPolicies).toBeGreaterThanOrEqual(1);
      expect(batch.summary.totalSiteBlocks).toBeGreaterThanOrEqual(2);
    });

    it("successfully identifies and heals all anomalies in legacy articles", () => {
      const batch = executeContentMigration({ isDryRun: true });

      const legacyDoc = batch.items.find((i) => i.id === "art-legacy-quality-primer");
      expect(legacyDoc).toBeDefined();
      expect(legacyDoc?.isClean).toBe(false);
      expect(legacyDoc?.occurrences.length).toBeGreaterThanOrEqual(5);

      // Verify sanitized content does not contain prohibited strings
      expect(legacyDoc?.sanitizedContent).not.toContain("Wrangler Instruments UK");
      expect(legacyDoc?.sanitizedContent).not.toContain("Wrangler-Surg");
      expect(legacyDoc?.sanitizedContent).not.toContain("FDA approved");
      expect(legacyDoc?.sanitizedContent).not.toContain("ISO approved");
    });

    it("respects rule toggle options when disabled", () => {
      const batch = executeContentMigration({
        enforceRegulatorySanitization: false,
        enforceEntityNamingUnification: false,
      });

      const legacyDoc = batch.items.find((i) => i.id === "art-legacy-quality-primer");
      expect(legacyDoc).toBeDefined();
      // Should still retain FDA approved and Wrangler-Surg since their rules were disabled
      expect(legacyDoc?.sanitizedContent).toContain("Wrangler Instruments UK");
      expect(legacyDoc?.sanitizedContent).toContain("FDA approved");
    });
  });
});
