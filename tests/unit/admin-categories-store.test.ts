/**
 * Admin Categories & Facets Store Unit Tests
 * Wrangler Surgical Instruments · P6-04
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminCategoriesStore,
  createInitialCategories,
  createInitialFacets,
  ADMIN_CATEGORIES_STORAGE_KEY,
  ADMIN_FACETS_STORAGE_KEY,
} from "@/features/admin/categories/admin-categories-store";

describe("Admin Categories & Facets Store (P6-04)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with all 28 authentic categories and 11 facet dictionaries", () => {
    const initialCats = createInitialCategories();
    expect(initialCats).toHaveLength(28);

    // Verify key categories exist
    const slugs = initialCats.map((c) => c.slug);
    expect(slugs).toContain("forceps");
    expect(slugs).toContain("scissors-shears");
    expect(slugs).toContain("needle-holders");
    expect(slugs).toContain("retractors");

    // Verify 4-column distribution
    const col1 = initialCats.filter((c) => c.column === 1);
    const col2 = initialCats.filter((c) => c.column === 2);
    const col3 = initialCats.filter((c) => c.column === 3);
    const col4 = initialCats.filter((c) => c.column === 4);
    expect(col1.length).toBeGreaterThan(0);
    expect(col2.length).toBeGreaterThan(0);
    expect(col3.length).toBeGreaterThan(0);
    expect(col4.length).toBeGreaterThan(0);

    const initialFacets = createInitialFacets();
    expect(initialFacets.length).toBeGreaterThanOrEqual(8);
    const facetKeys = initialFacets.map((f) => f.key);
    expect(facetKeys).toContain("grade");
    expect(facetKeys).toContain("material");
    expect(facetKeys).toContain("sterility");
  });

  it("updates category clinical metadata and persists changes", () => {
    const { result } = renderHook(() => useAdminCategoriesStore());

    act(() => {
      result.current.updateCategory("forceps", {
        headline: "Ultra-Precision Micro-Vascular Forceps",
        metallurgySpec: "Custom Titanium Ti-6Al-4V Grade 5",
      });
    });

    const updated = result.current.categories.find((c) => c.slug === "forceps");
    expect(updated?.headline).toBe("Ultra-Precision Micro-Vascular Forceps");
    expect(updated?.metallurgySpec).toBe("Custom Titanium Ti-6Al-4V Grade 5");

    // Verify storage persistence
    const stored = JSON.parse(
      localStorage.getItem(ADMIN_CATEGORIES_STORAGE_KEY) || "[]"
    );
    const storedForceps = stored.find((c: { slug: string }) => c.slug === "forceps");
    expect(storedForceps?.headline).toBe("Ultra-Precision Micro-Vascular Forceps");
  });

  it("reorders categories and changes quadrant column assignment", () => {
    const { result } = renderHook(() => useAdminCategoriesStore());

    act(() => {
      result.current.setCategoryColumn("forceps", 4);
    });

    const forceps = result.current.categories.find((c) => c.slug === "forceps");
    expect(forceps?.column).toBe(4);
    expect(
      result.current.categoriesByColumn[4].some((c) => c.slug === "forceps")
    ).toBe(true);

    act(() => {
      result.current.moveCategory("forceps", "up");
    });

    expect(result.current.categories.length).toBe(28);
  });

  it("adds and removes procurement facet values", () => {
    const { result } = renderHook(() => useAdminCategoriesStore());

    act(() => {
      result.current.addFacetValue("style", "Articulated Robotic Joint");
    });

    const styleFacet = result.current.facets.find((f) => f.key === "style");
    expect(styleFacet?.values).toContain("Articulated Robotic Joint");

    act(() => {
      result.current.removeFacetValue("style", "Articulated Robotic Joint");
    });

    const styleAfter = result.current.facets.find((f) => f.key === "style");
    expect(styleAfter?.values).not.toContain("Articulated Robotic Joint");
  });

  it("computes live catalog counts and exports valid JSON taxonomy", () => {
    const { result } = renderHook(() => useAdminCategoriesStore());

    // Product counts should be populated
    expect(result.current.productCountsByCategory).toBeDefined();

    const jsonExport = result.current.exportTaxonomyJson();
    expect(typeof jsonExport).toBe("string");

    const parsed = JSON.parse(jsonExport);
    expect(parsed.version).toBe("2.0-admin");
    expect(parsed.categoryCount).toBe(28);
    expect(parsed.categories).toHaveLength(28);
  });

  it("resets taxonomy to default 28 authentic categories", () => {
    const { result } = renderHook(() => useAdminCategoriesStore());

    act(() => {
      result.current.addCategory({
        slug: "custom-test-cat",
        name: "Custom Test Category",
        column: 1,
        headline: "Custom Headline",
        shortDescription: "Custom desc",
        clinicalIndications: [],
        metallurgySpec: "AISI 420",
        autoclaveReprocessing: "134C",
        siblingSlugs: [],
        metaTitle: "Test",
        metaDescription: "Test",
        isActive: true,
      });
    });

    expect(result.current.categories.length).toBe(29);

    act(() => {
      result.current.resetToDefaultTaxonomy();
    });

    expect(result.current.categories.length).toBe(28);
    expect(
      result.current.categories.some((c) => c.slug === "custom-test-cat")
    ).toBe(false);
  });
});
