/**
 * Cloudflare Cache Purge on Publish Engine
 * Wrangler Surgical Instruments · P10-03
 * Strict TypeScript: Zero `any` policy
 *
 * Implements automated edge cache invalidation when catalog products,
 * categories, or compliance documents are updated or published in Admin.
 * Supports both Cloudflare Enterprise Tag-based purge and standard URL-based purge
 * matching 01-PRD.md §15.4 and 03-IMPLEMENTATION-PLAN.md §14.
 */

export interface CachePurgeTarget {
  entityType: "product" | "category" | "certificate" | "global";
  slug?: string;
  categorySlug?: string;
}

export interface CachePurgePlan {
  urls: string[];
  tags: string[];
  strategy: "tags" | "urls" | "hybrid";
}

export interface CachePurgeResult {
  success: boolean;
  purgedUrls: string[];
  purgedTags: string[];
  strategyUsed: "tags" | "urls" | "simulated";
  message: string;
  timestamp: string;
}

/**
 * Builds the exact purge list of URLs and Cache-Tags for an entity update
 */
export function buildPurgePlan(
  target: CachePurgeTarget,
  siteUrl = "https://wranglersurgical.com"
): CachePurgePlan {
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  const urls: string[] = [];
  const tags: string[] = [];

  switch (target.entityType) {
    case "product": {
      tags.push("catalog", "catalog-products");
      urls.push(`${cleanSiteUrl}/products`);
      urls.push(`${cleanSiteUrl}/`);
      urls.push(`${cleanSiteUrl}/sitemap.xml`);

      if (target.slug) {
        const cleanSlug = target.slug.toLowerCase().trim();
        tags.push(`product-${cleanSlug}`);
        urls.push(`${cleanSiteUrl}/products/${cleanSlug}`);
      }
      if (target.categorySlug) {
        const cleanCat = target.categorySlug.toLowerCase().trim();
        tags.push(`category-${cleanCat}`);
        urls.push(`${cleanSiteUrl}/categories/${cleanCat}`);
      }
      break;
    }

    case "category": {
      tags.push("catalog", "catalog-categories");
      urls.push(`${cleanSiteUrl}/categories`);
      urls.push(`${cleanSiteUrl}/products`);
      urls.push(`${cleanSiteUrl}/`);
      urls.push(`${cleanSiteUrl}/sitemap.xml`);

      if (target.slug) {
        const cleanSlug = target.slug.toLowerCase().trim();
        tags.push(`category-${cleanSlug}`);
        urls.push(`${cleanSiteUrl}/categories/${cleanSlug}`);
      }
      break;
    }

    case "certificate": {
      tags.push("compliance", "certificates");
      urls.push(`${cleanSiteUrl}/quality`);
      urls.push(`${cleanSiteUrl}/quality/certifications`);
      urls.push(`${cleanSiteUrl}/`);
      break;
    }

    case "global":
    default: {
      tags.push("site", "catalog", "home", "compliance");
      urls.push(`${cleanSiteUrl}/`);
      urls.push(`${cleanSiteUrl}/products`);
      urls.push(`${cleanSiteUrl}/categories`);
      urls.push(`${cleanSiteUrl}/quality`);
      urls.push(`${cleanSiteUrl}/sitemap.xml`);
      break;
    }
  }

  // Deduplicate entries
  return {
    urls: Array.from(new Set(urls)),
    tags: Array.from(new Set(tags)),
    strategy: "hybrid",
  };
}

/**
 * Executes or simulates cache purge against Cloudflare Edge API
 */
export async function executeCachePurge(
  target: CachePurgeTarget,
  options: {
    zoneId?: string;
    apiToken?: string;
    siteUrl?: string;
    preferTags?: boolean;
  } = {}
): Promise<CachePurgeResult> {
  const plan = buildPurgePlan(target, options.siteUrl);
  const zoneId = options.zoneId || process.env.CLOUDFLARE_ZONE_ID;
  const apiToken = options.apiToken || process.env.CLOUDFLARE_API_TOKEN;
  const preferTags = options.preferTags ?? (process.env.CLOUDFLARE_CACHE_PURGE_MODE === "tags");

  // In development, test environments, or when Cloudflare API credentials are not bound, simulate safely
  if (!zoneId || !apiToken) {
    return {
      success: true,
      purgedUrls: plan.urls,
      purgedTags: plan.tags,
      strategyUsed: "simulated",
      message: `Simulated edge cache purge for ${target.entityType} ${target.slug || ""}: ${plan.urls.length} URLs, ${plan.tags.length} Cache-Tags recorded.`,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const endpoint = `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`;
    const payload = preferTags
      ? { tags: plan.tags }
      : { files: plan.urls };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { success?: boolean; errors?: Array<{ message: string }> };

    if (!res.ok || !data.success) {
      const errMsg = data.errors?.[0]?.message || `HTTP ${res.status}`;
      return {
        success: false,
        purgedUrls: plan.urls,
        purgedTags: plan.tags,
        strategyUsed: preferTags ? "tags" : "urls",
        message: `Cloudflare Purge API failed: ${errMsg}`,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      success: true,
      purgedUrls: plan.urls,
      purgedTags: plan.tags,
      strategyUsed: preferTags ? "tags" : "urls",
      message: `Successfully purged ${preferTags ? plan.tags.length + " tags" : plan.urls.length + " URLs"} via Cloudflare Edge API.`,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    const errText = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      purgedUrls: plan.urls,
      purgedTags: plan.tags,
      strategyUsed: preferTags ? "tags" : "urls",
      message: `Network error dispatching cache purge: ${errText}`,
      timestamp: new Date().toISOString(),
    };
  }
}
