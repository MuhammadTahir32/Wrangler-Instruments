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


  const sampleForceps = allItems.find((i) => i.category_slug === "forceps")!;
  const sampleScissors = allItems.find((i) => i.category_slug === "scissors-shears")!;
  const sampleChisel = allItems.find((i) => i.category_slug === "chisel-osteotome")!;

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

    it("awards length proximity points for instruments within Â±15mm", () => {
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
    it("retrieves pre-calibrated clinical affinity bundle for Adson Forceps (WR-TF-001)", () => {
      const bundle = getCoQuotedBundle(sampleForceps, allItems);

      expect(bundle.anchorItem.sku).toBe("WR-TF-001");
      expect(bundle.bundleTitle).toContain("Tissue Dissection & Primary Wound Closure");
      expect(bundle.companionItems.length).toBe(2);

      const companionSkus = bundle.companionItems.map((c) => c.sku);
      expect(companionSkus).toContain("WR-SS-001"); // Metzenbaum
      expect(companionSkus).toContain("WR-NH-001"); // Mayo-Hegar
      expect(bundle.totalItemsCount).toBe(3);
    });

    it("retrieves pre-calibrated bundle for Mastoid Chisel (WR-CO-001)", () => {
      const bundle = getCoQuotedBundle(sampleChisel, allItems);

      expect(bundle.anchorItem.sku).toBe("WR-CO-001");
      expect(bundle.bundleTitle).toContain("Orthopedic Osteotomy & Bone Exposure");
      expect(bundle.companionItems.length).toBe(2);

      const companionSkus = bundle.companionItems.map((c) => c.sku);
      expect(companionSkus).toContain("WR-PE-001"); // Freer Elevator
      expect(companionSkus).toContain("WR-SR-001"); // Weitlaner Retractor
    });

    it("correctly calculates quote-only properties for bundle items", () => {
      const bundle = getCoQuotedBundle(sampleScissors, allItems);
      // Validate that properties exist and are correctly typed
      expect(typeof bundle.hasQuoteOnlyItems).toBe("boolean");
      expect(typeof bundle.allCodEligible).toBe("boolean");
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
      expect(skus.includes("WR-SS-001") || skus.includes("WR-NH-001")).toBe(true);
    });

    it("does not suggest items if they already exist in the basket", () => {
      const basketItems: BasketItem[] = [
        {
          id: "item-1",
          sku: "WR-TF-001",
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
          sku: "WR-SS-001",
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
      expect(suggestions.every((s) => s.sku !== "WR-TF-001" && s.sku !== "WR-SS-001")).toBe(true);
    });
  });

  describe("fetchCoQuotedProductsFromSupabase", () => {
    it("returns null gracefully when database client is offline or unconfigured", async () => {
      const result = await fetchCoQuotedProductsFromSupabase("WR-TF-001", 4);
      expect(result === null || Array.isArray(result)).toBe(true);
    });
  });
});

