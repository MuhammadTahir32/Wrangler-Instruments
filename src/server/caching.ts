/**
 * Cloudflare Edge Cache Rules & HTTP SWR Headers Engine
 * Wrangler Surgical Instruments · P10-03
 * Strict TypeScript: Zero `any` policy
 *
 * Implements edge caching headers, stale-while-revalidate policies,
 * Cache-Tag headers for targeted edge purging, and strict bypass for private routes
 * matching 01-PRD.md §15.4 and 03-IMPLEMENTATION-PLAN.md §14–15.
 */

export interface CachePolicy {
  browserMaxAge: number;
  edgeMaxAge: number;
  swrMaxAge: number;
  isPrivate: boolean;
  immutable?: boolean;
}

/**
 * Standard edge caching policies per route tier
 */
export const CACHE_POLICIES: Record<
  "STATIC_ASSET" | "PUBLIC_PAGE" | "CATALOG" | "PRIVATE_TRANSACTIONAL",
  CachePolicy
> = {
  /** Static immutable assets: 1 year immutable in browser and edge */
  STATIC_ASSET: {
    browserMaxAge: 31536000,
    edgeMaxAge: 31536000,
    swrMaxAge: 0,
    isPrivate: false,
    immutable: true,
  },
  /** Public editorial/legal pages: 1h browser, 24h edge, 7d SWR */
  PUBLIC_PAGE: {
    browserMaxAge: 3600,
    edgeMaxAge: 86400,
    swrMaxAge: 604800,
    isPrivate: false,
  },
  /** Dynamic catalog & search: 5m browser, 1h edge, 24h SWR */
  CATALOG: {
    browserMaxAge: 300,
    edgeMaxAge: 3600,
    swrMaxAge: 86400,
    isPrivate: false,
  },
  /** Private/Transactional: zero cache anywhere */
  PRIVATE_TRANSACTIONAL: {
    browserMaxAge: 0,
    edgeMaxAge: 0,
    swrMaxAge: 0,
    isPrivate: true,
  },
};

/**
 * Private path prefixes that must strictly bypass all CDN and edge caching
 */
const PRIVATE_ROUTE_PREFIXES = [
  "/admin",
  "/account",
  "/checkout",
  "/quote",
  "/basket",
  "/auth",
  "/api",
];

/**
 * Evaluates whether a given URL pathname must strictly bypass edge caching
 */
export function shouldBypassEdgeCache(pathname: string): boolean {
  if (!pathname || typeof pathname !== "string") return true;

  const normalized = pathname.toLowerCase().trim();

  return PRIVATE_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

/**
 * Determines the appropriate cache policy tier for a given pathname
 */
export function getRouteCachePolicy(pathname: string): CachePolicy {
  if (shouldBypassEdgeCache(pathname)) {
    return CACHE_POLICIES.PRIVATE_TRANSACTIONAL;
  }

  const normalized = pathname.toLowerCase().trim();

  // Immutable hashed assets & fonts
  if (
    normalized.startsWith("/assets/") ||
    normalized.startsWith("/fonts/") ||
    normalized.endsWith(".woff2") ||
    normalized.endsWith(".png") ||
    normalized.endsWith(".jpg") ||
    normalized.endsWith(".svg")
  ) {
    return CACHE_POLICIES.STATIC_ASSET;
  }

  // Catalog & Product detail routes
  if (
    normalized === "/products" ||
    normalized.startsWith("/products/") ||
    normalized === "/categories" ||
    normalized.startsWith("/categories/") ||
    normalized === "/search"
  ) {
    return CACHE_POLICIES.CATALOG;
  }

  // Default to public static page policy (Home, About, Quality, etc.)
  return CACHE_POLICIES.PUBLIC_PAGE;
}

/**
 * Generates Cloudflare Cache-Tags for targeted instant edge purging
 */
export function getCacheTagsForRoute(
  pathname: string,
  entityMeta?: { productSlug?: string; categorySlug?: string }
): string[] {
  const normalized = pathname.toLowerCase().trim();
  const tags: string[] = ["site"];

  if (normalized === "/" || normalized === "") {
    tags.push("home");
  } else if (normalized.startsWith("/products")) {
    tags.push("catalog", "catalog-products");
    if (entityMeta?.productSlug) {
      tags.push(`product-${entityMeta.productSlug.toLowerCase()}`);
    }
  } else if (normalized.startsWith("/categories")) {
    tags.push("catalog", "catalog-categories");
    if (entityMeta?.categorySlug) {
      tags.push(`category-${entityMeta.categorySlug.toLowerCase()}`);
    }
  } else if (normalized.startsWith("/quality") || normalized.startsWith("/certifications")) {
    tags.push("compliance", "certificates");
  } else if (normalized.startsWith("/resources")) {
    tags.push("resources");
  }

  return tags;
}

/**
 * Generates standard HTTP Cache-Control and CDN-Cache-Control headers
 */
export function getRouteCacheHeaders(
  pathname: string,
  entityMeta?: { productSlug?: string; categorySlug?: string }
): Record<string, string> {
  const policy = getRouteCachePolicy(pathname);

  if (policy.isPrivate) {
    return {
      "Cache-Control": "private, no-cache, no-store, must-revalidate",
      "CDN-Cache-Control": "no-store",
      Pragma: "no-cache",
      Expires: "0",
    };
  }

  if (policy.immutable) {
    return {
      "Cache-Control": `public, max-age=${policy.browserMaxAge}, immutable`,
      "CDN-Cache-Control": `public, max-age=${policy.edgeMaxAge}`,
    };
  }

  const cacheTags = getCacheTagsForRoute(pathname, entityMeta);

  const headers: Record<string, string> = {
    "Cache-Control": `public, max-age=${policy.browserMaxAge}, s-maxage=${policy.edgeMaxAge}, stale-while-revalidate=${policy.swrMaxAge}`,
    "CDN-Cache-Control": `public, max-age=${policy.edgeMaxAge}, stale-while-revalidate=${policy.swrMaxAge}`,
  };

  if (cacheTags.length > 0) {
    headers["Cache-Tag"] = cacheTags.join(",");
  }

  return headers;
}
