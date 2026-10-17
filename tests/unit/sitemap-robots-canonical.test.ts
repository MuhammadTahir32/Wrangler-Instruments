/**
 * Automated Verification Suite for Sitemap, Robots.txt & Facet Canonicalization
 * Wrangler Surgical Instruments · P10-05
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  generateSitemapIndexXml,
  generatePagesSitemapXml,
  generateCategoriesSitemapXml,
  generateProductsSitemapXml,
  generateArticlesSitemapXml,
  STATIC_PUBLIC_ROUTES,
} from "@/server/sitemap";
import { generateRobotsTxt, ROBOTS_DISALLOW_RULES } from "@/server/robots";
import {
  buildFacetCanonicalUrl,
  normalizeCanonicalUrl,
  isIndexableRoute,
  TRACKING_PARAMS,
} from "@/lib/canonical";
import { SITE_URL } from "@/lib/json-ld";

describe("P10-05: Sitemap, Robots.txt & Facet Canonicalization Engine", () => {
  describe("XML Sitemap Generation Subsystem", () => {
    it("generates valid master sitemap index with child sitemaps", () => {
      const xml = generateSitemapIndexXml("2026-10-18");

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`);
      expect(xml).toContain(`${SITE_URL}/sitemap-pages.xml`);
      expect(xml).toContain(`${SITE_URL}/sitemap-categories.xml`);
      expect(xml).toContain(`${SITE_URL}/sitemap-products.xml`);
      expect(xml).toContain(`${SITE_URL}/sitemap-articles.xml`);
      expect(xml).toContain(`<lastmod>2026-10-18</lastmod>`);
      expect(xml.endsWith("</sitemapindex>\n")).toBe(true);
    });

    it("generates pages sitemap covering all marketing, compliance, and legal routes", () => {
      const xml = generatePagesSitemapXml("2026-10-18");

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`);

      for (const route of STATIC_PUBLIC_ROUTES) {
        expect(xml).toContain(`<loc>${SITE_URL}${route.loc === "/" ? "/" : route.loc}</loc>`);
        expect(xml).toContain(`<priority>${route.priority.toFixed(2)}</priority>`);
        expect(xml).toContain(`<changefreq>${route.changefreq}</changefreq>`);
      }
    });

    it("generates categories sitemap listing all 28 clinical specialties", () => {
      const xml = generateCategoriesSitemapXml("2026-10-18");

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`<loc>${SITE_URL}/categories/forceps</loc>`);
      expect(xml).toContain(`<loc>${SITE_URL}/categories/scissors-shears</loc>`);
      expect(xml).toContain(`<loc>${SITE_URL}/categories/needle-holders</loc>`);
      expect(xml).toContain(`<priority>0.85</priority>`);

      // Count number of <url> occurrences (should be 28)
      const urlCount = (xml.match(/<url>/g) || []).length;
      expect(urlCount).toBe(28);
    });

    it("generates products sitemap with Google Image XML schema", () => {
      const xml = generateProductsSitemapXml("2026-10-18");

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`);
      expect(xml).toContain(`<image:image>`);
      expect(xml).toContain(`<image:loc>`);
      expect(xml).toContain(`<image:title>`);

      const urlCount = (xml.match(/<url>/g) || []).length;
      expect(urlCount).toBeGreaterThanOrEqual(140);
    });

    it("generates articles sitemap for clinical whitepapers and IFUs", () => {
      const xml = generateArticlesSitemapXml("2026-10-18");

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`${SITE_URL}/resources/care-sterilization-of-equipment`);
      expect(xml).toContain(`${SITE_URL}/resources/how-electrosurgery-works`);
      expect(xml).toContain(`${SITE_URL}/resources/types-of-surgical-instruments`);

      const urlCount = (xml.match(/<url>/g) || []).length;
      expect(urlCount).toBe(3);
    });
  });

  describe("Robots.txt Crawl Directives", () => {
    it("generates standard RFC 9309 robots.txt with disallows and sitemap index link", () => {
      const robots = generateRobotsTxt();

      expect(robots).toContain("User-agent: *");
      expect(robots).toContain("Allow: /");
      for (const rule of ROBOTS_DISALLOW_RULES) {
        expect(robots).toContain(`Disallow: ${rule}`);
      }
      expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    });

    it("verifies public/robots.txt exists on disk with production directives", () => {
      const filePath = path.resolve(process.cwd(), "public/robots.txt");
      expect(fs.existsSync(filePath)).toBe(true);

      const content = fs.readFileSync(filePath, "utf-8");
      expect(content).toContain("Disallow: /admin");
      expect(content).toContain("Disallow: /checkout");
      expect(content).toContain("Disallow: /basket");
      expect(content).toContain("Disallow: /search");
      expect(content).toContain("Sitemap: https://wranglersurgical.com/sitemap.xml");
    });
  });

  describe("Facet Canonicalization Engine", () => {
    it("canonicalizes category filter on /products to the dedicated /categories/:slug URL", () => {
      const canonical = buildFacetCanonicalUrl({
        category: "cardiovascular",
        sort: "price_asc",
        view: "table",
        material: "AISI 420",
      });

      expect(canonical).toBe(`${SITE_URL}/categories/cardiovascular`);
    });

    it("preserves pagination parameter on category canonical URL", () => {
      const canonical = buildFacetCanonicalUrl({
        category: "cardiovascular",
        page: 2,
        sort: "price_desc",
      });

      expect(canonical).toBe(`${SITE_URL}/categories/cardiovascular?page=2`);
    });

    it("strips ephemeral facet filters and preserves pagination on catalog root", () => {
      const canonical = buildFacetCanonicalUrl({
        grade: "operating_room",
        sterility: "sterile",
        profile: "curved",
        sort: "sku_asc",
        view: "grid",
        page: 3,
      });

      expect(canonical).toBe(`${SITE_URL}/products?page=3`);
    });

    it("returns clean /products root when on page 1 with facets", () => {
      const canonical = buildFacetCanonicalUrl({
        grade: "operating_room",
        sort: "popular",
        page: 1,
      });

      expect(canonical).toBe(`${SITE_URL}/products`);
    });

    it("normalizes URLs by stripping trailing slashes and tracking query parameters", () => {
      const dirtyUrl = `${SITE_URL}/products/?utm_source=google&utm_medium=cpc&gclid=abc123xyz`;
      const cleanUrl = normalizeCanonicalUrl(dirtyUrl);

      expect(cleanUrl).toBe(`${SITE_URL}/products`);
    });

    it("preserves root / slash during normalization", () => {
      const cleanRoot = normalizeCanonicalUrl(`${SITE_URL}/`);
      expect(cleanRoot).toBe(`${SITE_URL}/`);
    });

    it("identifies indexable vs non-indexable private routes", () => {
      expect(isIndexableRoute("/")).toBe(true);
      expect(isIndexableRoute("/products")).toBe(true);
      expect(isIndexableRoute("/categories/cardiovascular")).toBe(true);
      expect(isIndexableRoute("/resources")).toBe(true);

      // Private routes should be non-indexable
      expect(isIndexableRoute("/admin")).toBe(false);
      expect(isIndexableRoute("/admin/orders")).toBe(false);
      expect(isIndexableRoute("/account")).toBe(false);
      expect(isIndexableRoute("/checkout")).toBe(false);
      expect(isIndexableRoute("/basket")).toBe(false);
      expect(isIndexableRoute("/search")).toBe(false);
      expect(isIndexableRoute("/api/inquiries")).toBe(false);
    });
  });

  describe("Static Sitemap Files on Disk", () => {
    it("verifies all sitemap XML files exist in public/ and contain well-formed XML", () => {
      const files = [
        "public/sitemap.xml",
        "public/sitemap-pages.xml",
        "public/sitemap-categories.xml",
        "public/sitemap-products.xml",
        "public/sitemap-articles.xml",
      ];

      for (const relPath of files) {
        const fullPath = path.resolve(process.cwd(), relPath);
        expect(fs.existsSync(fullPath)).toBe(true);

        const xml = fs.readFileSync(fullPath, "utf-8");
        expect(xml.startsWith(`<?xml version="1.0" encoding="UTF-8"?>`)).toBe(true);
      }
    });
  });
});
