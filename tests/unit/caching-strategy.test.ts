/**
 * Caching Strategy & Edge SWR Invalidation Test Suite
 * Wrangler Surgical Instruments · P10-03
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies:
 * 1. TanStack Query staleTime and gcTime tier hierarchy
 * 2. Cloudflare edge cache policies and SWR headers
 * 3. Strict edge cache bypass for private/admin routes
 * 4. Cache-Tag header generation for targeted edge invalidation
 * 5. Purge on publish engine for catalog products and taxonomy categories
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  QUERY_STALE_TIMES,
  QUERY_GC_TIMES,
  queryKeys,
  createCalibratedQueryClient,
} from "@/lib/query-client";
import {
  getRouteCachePolicy,
  getRouteCacheHeaders,
  getCacheTagsForRoute,
  shouldBypassEdgeCache,
  CACHE_POLICIES,
} from "@/server/caching";
import {
  buildPurgePlan,
  executeCachePurge,
} from "@/server/cache-purge";

describe("Caching Strategy & Edge SWR Engine (P10-03)", () => {
  describe("TanStack Query Caching Tiers (Client SWR)", () => {
    it("enforces calibrated staleTime tiers across data domains", () => {
      expect(QUERY_STALE_TIMES.TRANSACTIONAL).toBe(0);
      expect(QUERY_STALE_TIMES.ADMIN_METRICS).toBe(30 * 1000); // 30s
      expect(QUERY_STALE_TIMES.CATALOG).toBe(5 * 60 * 1000); // 5 min
      expect(QUERY_STALE_TIMES.TAXONOMY).toBe(15 * 60 * 1000); // 15 min
      expect(QUERY_STALE_TIMES.CERTIFICATES).toBe(60 * 60 * 1000); // 1 hour
    });

    it("enforces garbage collection retention tiers", () => {
      expect(QUERY_GC_TIMES.SHORT).toBe(5 * 60 * 1000); // 5 min
      expect(QUERY_GC_TIMES.STANDARD).toBe(30 * 60 * 1000); // 30 min
      expect(QUERY_GC_TIMES.PERSISTENT).toBe(24 * 60 * 60 * 1000); // 24 hours
    });

    it("creates a QueryClient with catalog defaults and disabled window focus refetching", () => {
      const client = createCalibratedQueryClient();
      const defaultOptions = client.getDefaultOptions();

      expect(defaultOptions.queries?.staleTime).toBe(QUERY_STALE_TIMES.CATALOG);
      expect(defaultOptions.queries?.gcTime).toBe(QUERY_GC_TIMES.STANDARD);
      expect(defaultOptions.queries?.refetchOnWindowFocus).toBe(false);
      expect(defaultOptions.queries?.retry).toBe(1);
    });

    it("generates deterministic query keys for invalidation cascades", () => {
      expect(queryKeys.catalog.all).toEqual(["catalog"]);
      expect(queryKeys.catalog.list({ category: "forceps" })).toEqual([
        "catalog",
        "list",
        { category: "forceps" },
      ]);
      expect(queryKeys.catalog.detail("adson-forceps-120mm")).toEqual([
        "catalog",
        "detail",
        "adson-forceps-120mm",
      ]);
      expect(queryKeys.categories.tree()).toEqual(["categories", "tree"]);
      expect(queryKeys.quotes.detail("RFQ-2026-001")).toEqual(["quotes", "detail", "RFQ-2026-001"]);
      expect(queryKeys.admin.dashboard()).toEqual(["admin", "dashboard"]);
    });
  });

  describe("Cloudflare Edge Cache Rules & Route Policies", () => {
    it("strictly bypasses edge cache for private, transactional, and admin routes", () => {
      const privateRoutes = [
        "/admin",
        "/admin/orders",
        "/admin/products",
        "/admin/quotes/123",
        "/account",
        "/account/orders",
        "/checkout",
        "/checkout/cod",
        "/quote",
        "/quote/status/RFQ-999",
        "/basket",
        "/api/inquiries",
        "/auth/login",
      ];

      for (const route of privateRoutes) {
        expect(shouldBypassEdgeCache(route)).toBe(true);

        const policy = getRouteCachePolicy(route);
        expect(policy.isPrivate).toBe(true);
        expect(policy.browserMaxAge).toBe(0);
        expect(policy.edgeMaxAge).toBe(0);

        const headers = getRouteCacheHeaders(route);
        expect(headers["Cache-Control"]).toBe("private, no-cache, no-store, must-revalidate");
        expect(headers["CDN-Cache-Control"]).toBe("no-store");
      }
    });

    it("applies public catalog cache policy (5m browser, 1h edge, 24h SWR) on product & category routes", () => {
      const catalogRoutes = [
        "/products",
        "/products/metzenbaum-scissors-145mm",
        "/categories",
        "/categories/forceps",
        "/search",
      ];

      for (const route of catalogRoutes) {
        expect(shouldBypassEdgeCache(route)).toBe(false);

        const policy = getRouteCachePolicy(route);
        expect(policy).toEqual(CACHE_POLICIES.CATALOG);
        expect(policy.browserMaxAge).toBe(300); // 5 min
        expect(policy.edgeMaxAge).toBe(3600); // 1 hour
        expect(policy.swrMaxAge).toBe(86400); // 24 hours SWR

        const headers = getRouteCacheHeaders(route);
        expect(headers["Cache-Control"]).toContain("public");
        expect(headers["Cache-Control"]).toContain("max-age=300");
        expect(headers["Cache-Control"]).toContain("s-maxage=3600");
        expect(headers["Cache-Control"]).toContain("stale-while-revalidate=86400");
        expect(headers["CDN-Cache-Control"]).toBe("public, max-age=3600, stale-while-revalidate=86400");
      }
    });

    it("applies public editorial cache policy (1h browser, 24h edge, 7d SWR) on static pages", () => {
      const staticPages = [
        "/",
        "/about",
        "/quality",
        "/quality/certifications",
        "/sustainability",
        "/terms",
        "/privacy",
        "/shipping-returns",
        "/contact",
      ];

      for (const route of staticPages) {
        const policy = getRouteCachePolicy(route);
        expect(policy).toEqual(CACHE_POLICIES.PUBLIC_PAGE);

        const headers = getRouteCacheHeaders(route);
        expect(headers["Cache-Control"]).toContain("max-age=3600");
        expect(headers["Cache-Control"]).toContain("s-maxage=86400");
        expect(headers["Cache-Control"]).toContain("stale-while-revalidate=604800");
      }
    });

    it("enforces immutable 1-year caching for hashed static assets and fonts", () => {
      const assets = [
        "/assets/index-Duj6w48M.js",
        "/assets/index-C5Kuzq-W.css",
        "/fonts/inter-tight-latin-400-normal.woff2",
        "/images/hero/hero-bg-1.jpg",
      ];

      for (const asset of assets) {
        const policy = getRouteCachePolicy(asset);
        expect(policy.immutable).toBe(true);
        expect(policy.browserMaxAge).toBe(31536000);

        const headers = getRouteCacheHeaders(asset);
        expect(headers["Cache-Control"]).toBe("public, max-age=31536000, immutable");
        expect(headers["CDN-Cache-Control"]).toBe("public, max-age=31536000");
      }
    });

    it("generates Cache-Tag header for granular edge purging", () => {
      const productTags = getCacheTagsForRoute("/products/adson-forceps-120mm", {
        productSlug: "adson-forceps-120mm",
        categorySlug: "forceps",
      });
      expect(productTags).toContain("catalog");
      expect(productTags).toContain("catalog-products");
      expect(productTags).toContain("product-adson-forceps-120mm");

      const categoryTags = getCacheTagsForRoute("/categories/forceps", {
        categorySlug: "forceps",
      });
      expect(categoryTags).toContain("catalog");
      expect(categoryTags).toContain("catalog-categories");
      expect(categoryTags).toContain("category-forceps");

      const headers = getRouteCacheHeaders("/products/adson-forceps-120mm", {
        productSlug: "adson-forceps-120mm",
      });
      expect(headers["Cache-Tag"]).toContain("product-adson-forceps-120mm");
    });
  });

  describe("Purge on Publish Engine", () => {
    it("builds comprehensive URL and Tag purge plan for product updates", () => {
      const plan = buildPurgePlan({
        entityType: "product",
        slug: "metzenbaum-scissors-145mm",
        categorySlug: "scissors",
      });

      expect(plan.urls).toContain("https://wranglersurgical.com/products/metzenbaum-scissors-145mm");
      expect(plan.urls).toContain("https://wranglersurgical.com/categories/scissors");
      expect(plan.urls).toContain("https://wranglersurgical.com/products");
      expect(plan.urls).toContain("https://wranglersurgical.com/");
      expect(plan.urls).toContain("https://wranglersurgical.com/sitemap.xml");

      expect(plan.tags).toContain("catalog");
      expect(plan.tags).toContain("catalog-products");
      expect(plan.tags).toContain("product-metzenbaum-scissors-145mm");
      expect(plan.tags).toContain("category-scissors");
    });

    it("builds comprehensive purge plan for category hierarchy modifications", () => {
      const plan = buildPurgePlan({
        entityType: "category",
        slug: "rongeurs",
      });

      expect(plan.urls).toContain("https://wranglersurgical.com/categories/rongeurs");
      expect(plan.urls).toContain("https://wranglersurgical.com/categories");
      expect(plan.urls).toContain("https://wranglersurgical.com/products");
      expect(plan.urls).toContain("https://wranglersurgical.com/sitemap.xml");

      expect(plan.tags).toContain("catalog");
      expect(plan.tags).toContain("catalog-categories");
      expect(plan.tags).toContain("category-rongeurs");
    });

    it("simulates cache purge safely in dev/test when Cloudflare tokens are unbound", async () => {
      const result = await executeCachePurge({
        entityType: "product",
        slug: "mayo-hegar-needle-holder",
      });

      expect(result.success).toBe(true);
      expect(result.strategyUsed).toBe("simulated");
      expect(result.purgedUrls.length).toBeGreaterThan(0);
      expect(result.purgedTags.length).toBeGreaterThan(0);
      expect(result.message).toContain("Simulated edge cache purge");
    });
  });
});
