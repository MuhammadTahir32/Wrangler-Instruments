/**
 * Facet Canonicalization & URL Sanitization Engine
 * Wrangler Surgical Instruments · P10-05
 * Matches 01-PRD.md §15.2 and 04-ROADMAP.md §P10-05
 * Strict TypeScript: Zero `any` policy
 */

import { SITE_URL } from "@/lib/json-ld";
import type { CatalogSearch } from "@/lib/search-params";
import { ROBOTS_DISALLOW_RULES } from "@/server/robots";

/**
 * Transient tracking and analytics query parameters to strip from canonical links
 */
export const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "msclkid",
  "ref",
  "_ga",
];

/**
 * Builds the canonical URL for catalog listing requests, consolidating link equity
 * and eliminating duplicate-content penalties from faceted search parameters.
 *
 * Rules:
 * 1. If a category filter is active, canonicalizes to `/categories/:slug` rather than `/products?category=...`.
 * 2. If paginated (page > 1), preserves `page` to enable search crawlers to traverse deep catalog items.
 * 3. Strips all ephemeral facet filters (alloy, finish, tip style, length range), sorting, and layout views (grid vs table).
 */
export function buildFacetCanonicalUrl(
  params: Partial<CatalogSearch>,
  baseUrl = SITE_URL,
): string {
  const root = baseUrl.replace(/\/+$/, "");

  if (params.category && params.category.trim().length > 0) {
    const categorySlug = encodeURIComponent(params.category.trim().toLowerCase());
    const base = `${root}/categories/${categorySlug}`;
    if (params.page && params.page > 1) {
      return `${base}?page=${params.page}`;
    }
    return base;
  }

  const base = `${root}/products`;
  if (params.page && params.page > 1) {
    return `${base}?page=${params.page}`;
  }

  return base;
}

/**
 * Sanitizes and normalizes any canonical URL:
 * - Ensures absolute URL format with baseUrl
 * - Strips trailing slash on pathnames (except root `/`)
 * - Strips tracking query parameters (UTM, gclid, etc.)
 */
export function normalizeCanonicalUrl(url: string, baseUrl = SITE_URL): string {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `${baseUrl.replace(/\/+$/, "")}${url.startsWith("/") ? "" : "/"}${url}`);
    
    // Clean trailing slash
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }

    // Strip tracking parameters
    for (const p of TRACKING_PARAMS) {
      parsed.searchParams.delete(p);
    }

    const query = parsed.searchParams.toString();
    return query ? `${parsed.origin}${parsed.pathname}?${query}` : `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url;
  }
}

/**
 * Determines whether a given route pathname should be indexed or marked with noindex.
 */
export function isIndexableRoute(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  for (const rule of ROBOTS_DISALLOW_RULES) {
    const cleanRule = rule.replace(/\/+$/, "");
    if (normalized === cleanRule || normalized.startsWith(`${cleanRule}/`)) {
      return false;
    }
  }
  return true;
}
