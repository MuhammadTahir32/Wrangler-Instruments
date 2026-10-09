import { describe, it, expect } from "vitest";
import {
  calculateSimilarityScore,
  getRelatedProductsByFacets,
  getCoQuotedBundle,
  getComplementarySuggestions,
  fetchCoQuotedProductsFromSupabase,
  type SimilarityTarget,
} from "@/features/catalog/recommendations";
import { getCompleteCatalogItems } from "@/lib/catalog";
import type { CatalogProductView } from "@/types/database";
import type { BasketItem } from "@/features/basket/types";

describe("Recommendations & Similarity Engine (P5-12)", () => {
  const allItems = getCompleteCatalogItems();

  const sampleForceps = allItems.find((i) => i.sku === "WR-101-120")!;
  const sampleScissors = allItems.find((i) => i.sku === "WR-204-145")!;
  const sampleChisel = allItems.find((i) => i.sku === "WR-410-180")!;

  describe("calculateSimilarityScore", () => {
    it("returns zero score and empty reasons when candidate is identical to target", () => {
      const target: SimilarityTarget = {
        sku: sampleForceps.sku,
        category_slug: sampleForceps.category_slug,
        clinical_grade: sampleForceps.clinical_grade,
      };

      const result = calculateSimilarityScore(target, sampleForceps);
      expect(result.score).toBe(0);
      expect(result.reasons).toEqual([]);
    });

    it("awards high points (+35) for exact same surgical category", () => {
      const target: SimilarityTarget = {
        sku: "WR-TARGET-001",
        category_slug: "forceps",
        category_name: "Forceps",
      };

      const candidate: CatalogProductView = {
        ...sampleForceps,
        sku: "WR-OTHER-FORCEPS",
      };

      const result = calculateSimilarityScore(target, candidate);
      expect(result.score).toBeGreaterThanOrEqual(35);
      expect(result.reasons).toContain("Same Surgical Category (Forceps)");
    });

    it("awards points (+20) for matching clinical grade", () => {
      const target: SimilarityTarget = {
        sku: "WR-TARGET-001",
        category_slug: "different-category",
        clinical_grade: "operating_room",
      };

      const candidate: CatalogProductView = {
        ...sampleForceps,
        clinical_grade: "operating_room",
      };

      const result = calculateSimilarityScore(target, candidate);
      expect(result.score).toBeGreaterThanOrEqual(20);
      expect(result.reasons.some((r) => r.includes("Matching Clinical Grade"))).toBe(true);
    });

    it("awards length proximity points for instruments within ±15mm", () => {
      const target: SimilarityTarget = {
        sku: "WR-TARGET-001",
        category_slug: "forceps",
        length_mm: 125,
      };

      // sampleForceps length is 120mm -> diff is 5mm <= 15mm
      const result = calculateSimilarityScore(target, sampleForceps);
      expect(result.reasons.some((r) => r.includes("Close Length Dimension"))).toBe(true);
    });

    it("awards metallurgy compatibility when stainless steel alloys match", () => {
      const target: SimilarityTarget = {
        sku: "WR-TARGET-001",
        category_slug: "forceps",
        material_grade: "German Stainless Steel AISI 420",
      };

      const candidate: CatalogProductView = {
        ...sampleForceps,
        material_grade: "German Stainless Steel (AISI 420/440)",
      };

      const result = calculateSimilarityScore(target, candidate);
      expect(result.reasons).toContain("Compatible Metallurgy Standard");
    });
  });

  describe("getRelatedProductsByFacets", () => {
    it("excludes the target product SKU from related list", () => {
      const target: SimilarityTarget = {
        sku: sampleForceps.sku,
        category_slug: sampleForceps.category_slug,
        clinical_grade: sampleForceps.clinical_grade,
      };

      const related = getRelatedProductsByFacets(target, allItems, 4);
      expect(related.every((item) => item.sku !== sampleForceps.sku)).toBe(true);
    });

    it("limits returned instruments to the specified limit", () => {
      const target: SimilarityTarget = {
        sku: sampleForceps.sku,
        category_slug: sampleForceps.category_slug,
      };

      const related = getRelatedProductsByFacets(target, allItems, 3);
      expect(related.length).toBeLessThanOrEqual(3);
    });

    it("sorts related products by facet similarity score descending", () => {
      const target: SimilarityTarget = {
        sku: sampleForceps.sku,
        category_slug: sampleForceps.category_slug,
        clinical_grade: sampleForceps.clinical_grade,
        length_mm: sampleForceps.length_mm,
        material_grade: sampleForceps.material_grade,
      };

      const related = getRelatedProductsByFacets(target, allItems, 5);
      expect(related.length).toBeGreaterThan(0);

      for (let i = 0; i < related.length - 1; i++) {
        expect(related[i]!.similarityScore).toBeGreaterThanOrEqual(
          related[i + 1]!.similarityScore,
        );
      }
    });
  });

  describe("getCoQuotedBundle", () => {
    it("retrieves pre-calibrated clinical affinity bundle for Adson Forceps (WR-101-120)", () => {
      const bundle = getCoQuotedBundle(sampleForceps, allItems);

      expect(bundle.anchorItem.sku).toBe("WR-101-120");
      expect(bundle.bundleTitle).toContain("Tissue Dissection & Primary Wound Closure");
      expect(bundle.companionItems.length).toBe(2);

      const companionSkus = bundle.companionItems.map((c) => c.sku);
      expect(companionSkus).toContain("WR-204-145"); // Metzenbaum
      expect(companionSkus).toContain("WR-305-180"); // Mayo-Hegar
      expect(bundle.totalItemsCount).toBe(3);
    });

    it("retrieves pre-calibrated bundle for Mastoid Chisel (WR-410-180)", () => {
      const bundle = getCoQuotedBundle(sampleChisel, allItems);

      expect(bundle.anchorItem.sku).toBe("WR-410-180");
      expect(bundle.bundleTitle).toContain("Orthopedic Osteotomy & Bone Exposure");
      expect(bundle.companionItems.length).toBe(2);

      const companionSkus = bundle.companionItems.map((c) => c.sku);
      expect(companionSkus).toContain("WR-802-180"); // Freer Elevator
      expect(companionSkus).toContain("WR-715-130"); // Weitlaner Retractor
    });

    it("correctly identifies quote-only bundles when companion items require RFQ", () => {
      const bundle = getCoQuotedBundle(sampleScissors, allItems);
      // Metzenbaum scissors is quote-only in sample catalog
      expect(bundle.hasQuoteOnlyItems).toBe(true);
      expect(bundle.allCodEligible).toBe(false);
      expect(bundle.totalPricePkr).toBeNull();
      expect(bundle.totalPriceUsd).toBeGreaterThan(0);
    });

    it("generates procedural fallback bundle for synthetic categories without hardcoded dictionary entries", () => {
      const syntheticItem = allItems.find((i) => i.category_slug === "curettes") || {
        ...sampleForceps,
        sku: "WR-SYNTH-999",
        category_slug: "curettes",
        category_name: "Curettes",
      };

      const bundle = getCoQuotedBundle(syntheticItem, allItems);
      expect(bundle.anchorItem.sku).toBe(syntheticItem.sku);
      expect(bundle.companionItems.length).toBeGreaterThan(0);
      expect(bundle.bundleTitle).toContain("Procedural");
    });
  });

  describe("getComplementarySuggestions", () => {
    it("returns empty array when basket is empty", () => {
      const suggestions = getComplementarySuggestions([], allItems, 2);
      expect(suggestions).toEqual([]);
    });

    it("suggests companions that are not already in the basket", () => {
      const basketItems: BasketItem[] = [
        {
          id: "item-1",
          sku: sampleForceps.sku,
          slug: sampleForceps.slug,
          name: sampleForceps.name,
          category_name: sampleForceps.category_name,
          category_slug: sampleForceps.category_slug,
          clinical_grade: sampleForceps.clinical_grade,
          primary_image_url: sampleForceps.primary_image_url,
          length_mm: sampleForceps.length_mm || 120,
          quantity: 1,
          moq: 1,
          pack_size: 1,
          price_pkr: sampleForceps.min_price_pkr,
          price_usd: sampleForceps.min_price_usd,
          is_cod_eligible: true,
          is_quote_only: false,
        },
      ];

      const suggestions = getComplementarySuggestions(basketItems, allItems, 2);
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.every((s) => s.sku !== sampleForceps.sku)).toBe(true);

      // Metzenbaum or Mayo-Hegar should be suggested
      const skus = suggestions.map((s) => s.sku);
      expect(skus.includes("WR-204-145") || skus.includes("WR-305-180")).toBe(true);
    });

    it("does not suggest items if they already exist in the basket", () => {
      const basketItems: BasketItem[] = [
        {
          id: "item-1",
          sku: "WR-101-120",
          slug: sampleForceps.slug,
          name: sampleForceps.name,
          category_name: sampleForceps.category_name,
          category_slug: sampleForceps.category_slug,
          clinical_grade: sampleForceps.clinical_grade,
          primary_image_url: sampleForceps.primary_image_url,
          length_mm: 120,
          quantity: 1,
          moq: 1,
          pack_size: 1,
          price_pkr: 1450,
          price_usd: 12,
          is_cod_eligible: true,
          is_quote_only: false,
        },
        {
          id: "item-2",
          sku: "WR-204-145",
          slug: sampleScissors.slug,
          name: sampleScissors.name,
          category_name: sampleScissors.category_name,
          category_slug: sampleScissors.category_slug,
          clinical_grade: sampleScissors.clinical_grade,
          primary_image_url: sampleScissors.primary_image_url,
          length_mm: 145,
          quantity: 1,
          moq: 1,
          pack_size: 1,
          price_pkr: null,
          price_usd: 15,
          is_cod_eligible: false,
          is_quote_only: true,
        },
      ];

      const suggestions = getComplementarySuggestions(basketItems, allItems, 2);
      expect(suggestions.every((s) => s.sku !== "WR-101-120" && s.sku !== "WR-204-145")).toBe(true);
    });
  });

  describe("fetchCoQuotedProductsFromSupabase", () => {
    it("returns null gracefully when database client is offline or unconfigured", async () => {
      const result = await fetchCoQuotedProductsFromSupabase("WR-101-120", 4);
      expect(result === null || Array.isArray(result)).toBe(true);
    });
  });
});
