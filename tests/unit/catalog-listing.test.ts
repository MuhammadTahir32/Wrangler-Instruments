import { describe, it, expect } from "vitest";
import {
  catalogSearchSchema,
  buildCatalogSearchUrl,
  buildPaginationUrls,
  buildCanonicalListingUrl,
  DEFAULT_CATALOG_SEARCH,
} from "@/lib/search-params";
import {
  searchCatalogLocally,
  getAllTaxonomyCategories,
  getCategoryBySlug,
} from "@/lib/catalog";

describe("Catalog Listing Route & URL State Suite (P5-01)", () => {
  describe("catalogSearchSchema validation", () => {
    it("provides safe defaults and fallbacks", () => {
      const parsed = catalogSearchSchema.parse({});
      expect(parsed.sort).toBe("relevance");
      expect(parsed.view).toBe("grid");
      expect(parsed.page).toBe(1);
      expect(parsed.pageSize).toBe(24);
      expect(parsed.q).toBeUndefined();
      expect(parsed.category).toBeUndefined();
    });

    it("parses valid query parameters including channels and sort modes", () => {
      const parsed = catalogSearchSchema.parse({
        q: "Metzenbaum",
        category: "scissors-shears",
        specialty: "cardiovascular",
        sort: "price_asc",
        view: "table",
        page: "2",
        pageSize: "48",
        channel: "cod",
      });

      expect(parsed.q).toBe("Metzenbaum");
      expect(parsed.category).toBe("scissors-shears");
      expect(parsed.specialty).toBe("cardiovascular");
      expect(parsed.sort).toBe("price_asc");
      expect(parsed.view).toBe("table");
      expect(parsed.page).toBe(2);
      expect(parsed.pageSize).toBe(48);
      expect(parsed.channel).toBe("cod");
    });

    it("sanitizes invalid or malicious parameters gracefully", () => {
      const parsed = catalogSearchSchema.parse({
        page: "-10",
        pageSize: "99999",
        sort: "non_existent_sort",
        view: "unknown_view",
        channel: "invalid_channel",
      });

      expect(parsed.page).toBe(1);
      expect(parsed.sort).toBe("relevance");
      expect(parsed.view).toBe("grid");
      expect(parsed.channel).toBeUndefined();
    });
  });

  describe("URL Builders and Canonical Rules", () => {
    it("builds normalized catalog search URLs omitting defaults", () => {
      const url = buildCatalogSearchUrl({
        q: "forceps",
        category: "forceps",
        page: 1,
        view: "grid",
        sort: "relevance",
      });

      expect(url).toBe("/products?q=forceps&category=forceps");
    });

    it("includes page and view when they differ from default", () => {
      const url = buildCatalogSearchUrl({
        category: "scissors-shears",
        page: 3,
        view: "table",
        sort: "sku_asc",
      });

      expect(url).toContain("category=scissors-shears");
      expect(url).toContain("page=3");
      expect(url).toContain("view=table");
      expect(url).toContain("sort=sku_asc");
    });

    it("generates correct pagination links with prev and next URLs", () => {
      const pagination = buildPaginationUrls(
        {
          ...DEFAULT_CATALOG_SEARCH,
          category: "forceps",
          page: 2,
        },
        5,
      );

      expect(pagination.prevUrl).toBe("/products?category=forceps");
      expect(pagination.nextUrl).toBe("/products?category=forceps&page=3");
      expect(pagination.pageUrls).toHaveLength(5);
      expect(pagination.pageUrls[1].isCurrent).toBe(true);
      expect(pagination.pageUrls[1].page).toBe(2);
    });

    it("disables prev on first page and next on last page", () => {
      const firstPage = buildPaginationUrls(
        { ...DEFAULT_CATALOG_SEARCH, page: 1 },
        3,
      );
      expect(firstPage.prevUrl).toBeNull();
      expect(firstPage.nextUrl).toBe("/products?page=2");

      const lastPage = buildPaginationUrls(
        { ...DEFAULT_CATALOG_SEARCH, page: 3 },
        3,
      );
      expect(lastPage.prevUrl).toBe("/products?page=2");
      expect(lastPage.nextUrl).toBeNull();
    });

    it("enforces canonical URL rules by stripping transient sort and view", () => {
      const canonicalBase = buildCanonicalListingUrl(DEFAULT_CATALOG_SEARCH);
      expect(canonicalBase).toBe("https://wranglersurgical.com/products");

      const canonicalCategory = buildCanonicalListingUrl({
        ...DEFAULT_CATALOG_SEARCH,
        category: "forceps",
        sort: "price_desc",
        view: "table",
      });
      expect(canonicalCategory).toBe("https://wranglersurgical.com/products?category=forceps");

      const canonicalPaginated = buildCanonicalListingUrl({
        ...DEFAULT_CATALOG_SEARCH,
        category: "forceps",
        page: 4,
      });
      expect(canonicalPaginated).toBe("https://wranglersurgical.com/products?category=forceps&page=4");
    });
  });

  describe("In-Memory Search Engine & Category Coverage", () => {
    it("returns authentic categories from taxonomy manifest", () => {
      const categories = getAllTaxonomyCategories();
      expect(categories).toHaveLength(28);

      const forceps = getCategoryBySlug("forceps");
      expect(forceps?.name).toBe("Forceps");
      expect(forceps?.slug).toBe("forceps");
    });

    it("searches catalog items by query keywords", () => {
      const result = searchCatalogLocally({
        ...DEFAULT_CATALOG_SEARCH,
        q: "Adson",
      });

      expect(result.total_count).toBeGreaterThan(0);
      expect(result.items.some((i) => i.name.includes("Adson"))).toBe(true);
    });

    it("filters catalog items by category slug", () => {
      const result = searchCatalogLocally({
        ...DEFAULT_CATALOG_SEARCH,
        category: "forceps",
      });

      expect(result.total_count).toBeGreaterThan(0);
      result.items.forEach((item) => {
        expect(item.category_slug).toBe("forceps");
      });
    });

    it("sorts catalog items by SKU ascending", () => {
      const result = searchCatalogLocally({
        ...DEFAULT_CATALOG_SEARCH,
        sort: "sku_asc",
      });

      expect(result.items.length).toBeGreaterThan(1);
      const skus = result.items.map((i) => i.sku);
      const sortedSkus = [...skus].sort();
      expect(skus).toEqual(sortedSkus);
    });

    it("calculates disjunctive facet counts correctly", () => {
      const result = searchCatalogLocally(DEFAULT_CATALOG_SEARCH);

      expect(result.facet_counts.category).toBeDefined();
      expect(result.facet_counts.clinical_grade).toBeDefined();
      expect(result.facet_counts.reusable_or_single).toBeDefined();
      expect(result.total_count).toBeGreaterThanOrEqual(8);
    });
  });
});
