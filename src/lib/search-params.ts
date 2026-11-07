import { z } from "zod";

/**
 * Validated Search Parameter Schema for Catalog Listing (/products)
 */
export const catalogSearchSchema = z.object({
  q: z.string().max(200).optional().catch(undefined),
  category: z.string().max(100).optional().catch(undefined),
  specialty: z.string().max(100).optional().catch(undefined),
  family: z.string().max(100).optional().catch(undefined),
  grade: z.string().max(100).optional().catch(undefined),
  material: z.string().max(100).optional().catch(undefined),
  sterility: z.string().max(100).optional().catch(undefined),
  profile: z.string().max(100).optional().catch(undefined),
  tip: z.string().max(100).optional().catch(undefined),
  regulatory: z.string().max(100).optional().catch(undefined),
  channel: z.enum(["all", "rfq", "cod"]).optional().catch(undefined),
  length_min: z.coerce.number().int().min(50).max(500).optional().catch(undefined),
  length_max: z.coerce.number().int().min(50).max(500).optional().catch(undefined),
  sort: z
    .enum([
      "relevance",
      "popular",
      "sku_asc",
      "sku_desc",
      "length_asc",
      "length_desc",
      "price_asc",
      "price_desc",
      "newest",
    ])
    .default("relevance")
    .catch("relevance"),
  view: z.enum(["grid", "table"]).default("grid").catch("grid"),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(24).catch(24),
  facets: z
    .record(z.string().max(50), z.union([z.string().max(100), z.array(z.string().max(100)).max(20)]))
    .optional()
    .catch(undefined),
});

export type CatalogSearch = z.infer<typeof catalogSearchSchema>;

export const DEFAULT_CATALOG_SEARCH: CatalogSearch = {
  sort: "relevance",
  view: "grid",
  page: 1,
  pageSize: 24,
};

/**
 * Builds a clean, normalized query string URL for the catalog listing.
 * Strips default values (page 1, view 'grid', sort 'relevance') to prevent URL pollution.
 */
export function buildCatalogSearchUrl(
  params: Partial<CatalogSearch>,
  basePath = "/products",
): string {
  const searchParams = new URLSearchParams();

  if (params.q && params.q.trim().length > 0) {
    searchParams.set("q", params.q.trim());
  }
  if (params.category && params.category.trim().length > 0) {
    searchParams.set("category", params.category.trim());
  }
  if (params.specialty) searchParams.set("specialty", params.specialty);
  if (params.family) searchParams.set("family", params.family);
  if (params.grade) searchParams.set("grade", params.grade);
  if (params.material) searchParams.set("material", params.material);
  if (params.sterility) searchParams.set("sterility", params.sterility);
  if (params.profile) searchParams.set("profile", params.profile);
  if (params.tip) searchParams.set("tip", params.tip);
  if (params.regulatory) searchParams.set("regulatory", params.regulatory);
  if (params.length_min) searchParams.set("length_min", params.length_min.toString());
  if (params.length_max) searchParams.set("length_max", params.length_max.toString());
  if (params.channel && params.channel !== "all") {
    searchParams.set("channel", params.channel);
  }

  if (params.sort && params.sort !== "relevance" && params.sort !== "popular") {
    searchParams.set("sort", params.sort);
  }
  if (params.view && params.view !== "grid") {
    searchParams.set("view", params.view);
  }
  if (params.page && params.page > 1) {
    searchParams.set("page", params.page.toString());
  }
  if (params.pageSize && params.pageSize !== 24) {
    searchParams.set("pageSize", params.pageSize.toString());
  }

  const query = searchParams.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/**
 * Generates pagination link metadata with canonical-safe URLs
 */
export function buildPaginationUrls(
  currentParams: CatalogSearch,
  totalPages: number,
  basePath = "/products",
): {
  prevUrl: string | null;
  nextUrl: string | null;
  pageUrls: { page: number; url: string; isCurrent: boolean }[];
} {
  const currentPage = currentParams.page;

  const prevUrl =
    currentPage > 1
      ? buildCatalogSearchUrl({ ...currentParams, page: currentPage - 1 }, basePath)
      : null;

  const nextUrl =
    currentPage < totalPages
      ? buildCatalogSearchUrl({ ...currentParams, page: currentPage + 1 }, basePath)
      : null;

  const pageUrls: { page: number; url: string; isCurrent: boolean }[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + 4);
  const adjustedStart = Math.max(1, end - 4);

  for (let p = adjustedStart; p <= end; p++) {
    pageUrls.push({
      page: p,
      url: buildCatalogSearchUrl({ ...currentParams, page: p }, basePath),
      isCurrent: p === currentPage,
    });
  }

  return { prevUrl, nextUrl, pageUrls };
}

/**
 * Computes canonical URL adhering to Google SEO guidelines.
 * Keeps category if present; drops transient sort/view to consolidate link equity.
 */
export function buildCanonicalListingUrl(
  params: CatalogSearch,
  baseUrl = "https://wranglersurgical.com/products",
): string {
  const searchParams = new URLSearchParams();

  if (params.category) {
    searchParams.set("category", params.category);
  }
  if (params.page > 1) {
    searchParams.set("page", params.page.toString());
  }

  const query = searchParams.toString();
  return query ? `${baseUrl}?${query}` : baseUrl;
}

/**
 * Validated Search Parameter Schema for Quote Builder (/quote)
 */
export const quoteSearchSchema = z.object({
  step: z.coerce.number().int().min(1).max(3).default(1).catch(1),
  draftId: z.string().max(100).optional().catch(undefined),
});

export type QuoteSearch = z.infer<typeof quoteSearchSchema>;

/**
 * Validated Search Parameter Schema for Admin Data Tables (/admin/*)
 */
export const adminTableSearchSchema = z.object({
  q: z.string().max(200).optional().catch(undefined),
  status: z.string().max(50).optional().catch(undefined),
  category: z.string().max(100).optional().catch(undefined),
  sort: z.string().max(50).default("created_at_desc").catch("created_at_desc"),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(25).catch(25),
});

export type AdminTableSearch = z.infer<typeof adminTableSearchSchema>;
