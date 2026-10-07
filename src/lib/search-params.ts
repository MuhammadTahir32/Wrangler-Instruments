import { z } from "zod";

/**
 * Validated Search Parameter Schema for Catalog Listing (/products)
 */
export const catalogSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  family: z.string().optional().catch(undefined),
  grade: z.string().optional().catch(undefined),
  material: z.string().optional().catch(undefined),
  sterility: z.string().optional().catch(undefined),
  sort: z
    .enum(["relevance", "sku_asc", "sku_desc", "length_asc", "length_desc"])
    .default("relevance")
    .catch("relevance"),
  view: z.enum(["grid", "table"]).default("grid").catch("grid"),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(24).catch(24),
});

export type CatalogSearch = z.infer<typeof catalogSearchSchema>;

/**
 * Validated Search Parameter Schema for Quote Builder (/quote)
 */
export const quoteSearchSchema = z.object({
  step: z.coerce.number().int().min(1).max(3).default(1).catch(1),
  draftId: z.string().optional().catch(undefined),
});

export type QuoteSearch = z.infer<typeof quoteSearchSchema>;

/**
 * Validated Search Parameter Schema for Admin Data Tables (/admin/*)
 */
export const adminTableSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  status: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  sort: z.string().default("created_at_desc").catch("created_at_desc"),
  page: z.coerce.number().int().min(1).default(1).catch(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(25).catch(25),
});

export type AdminTableSearch = z.infer<typeof adminTableSearchSchema>;
