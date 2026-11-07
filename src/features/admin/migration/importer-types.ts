/**
 * Data Migration & Catalog Importer Types
 * Wrangler Surgical Instruments · P7-01
 * Matches 01-PRD.md §11.3 & §12.5 and 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

import { z } from "zod";

/**
 * Raw product format as exported from WooCommerce CSV or WP REST API
 */
export interface RawWooCommerceRow {
  id?: string | number;
  ID?: string | number;
  sku?: string;
  SKU?: string;
  name?: string;
  Name?: string;
  post_title?: string;
  slug?: string;
  post_name?: string;
  categories?: string;
  category?: string;
  "tax:product_cat"?: string;
  regular_price?: string | number;
  sale_price?: string | number;
  price_pkr?: string | number;
  manage_stock?: string | boolean;
  stock_quantity?: string | number;
  stock?: string | number;
  description?: string;
  short_description?: string;
  images?: string;
  Images?: string;
  attributes?: Record<string, string>;
  // Dynamic attribute columns from WooCommerce CSV
  [key: string]: unknown;
}

/**
 * Cleaned, standardized instrument record ready for Supabase catalog insertion
 */
export interface NormalizedProductRecord {
  sourceId: string;
  sku: string;
  name: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  lengthMm?: number;
  lengthInch?: number;
  family?: string;
  application: string;
  style: string;
  tipStyle: string;
  tipType: string;
  brand: string;
  grade: string;
  material: string;
  sterility: string;
  priceMode: "public" | "quote_only";
  pricePkr?: number;
  codEligible: boolean;
  moq: number;
  packSize: number;
  leadTimeDays: number;
  description?: string;
  imageUrls: string[];
  certifications: string[];
}

/**
 * Import validation warning or error item
 */
export interface ImportIssue {
  rowNumber: number;
  sku: string;
  field: string;
  message: string;
  severity: "warning" | "error";
  rawValue?: string;
}

/**
 * Dry-run and commit execution statistics
 */
export interface ImportBatchStats {
  totalRowsProcessed: number;
  validRecordsCount: number;
  warningCount: number;
  errorCount: number;
  categoriesDetected: string[];
  skusCreated: string[];
  skusUpdated: string[];
  collidedSkus: string[];
}

/**
 * Complete result returned by catalog importer
 */
export interface ImportBatchResult {
  stats: ImportBatchStats;
  validRecords: NormalizedProductRecord[];
  issues: ImportIssue[];
  isDryRun: boolean;
  executedAt: string;
}

/**
 * Zod schema to validate normalized surgical instrument
 */
export const normalizedProductSchema = z.object({
  sourceId: z.string().min(1, "Source identifier is required").max(100),
  sku: z.string().max(50).regex(/^WR-[A-Z0-9-]+$/i, "SKU must match format WR-XXX-XXX"),
  name: z.string().min(3, "Instrument name must be at least 3 characters").max(200),
  slug: z.string().min(3, "Slug must be at least 3 characters").max(200),
  categorySlug: z.string().min(2, "Category slug is required").max(100),
  categoryName: z.string().min(2, "Category name is required").max(100),
  lengthMm: z.number().positive().optional(),
  lengthInch: z.number().positive().optional(),
  family: z.string().max(100).optional(),
  application: z.string().min(2).max(100),
  style: z.string().min(2).max(100),
  tipStyle: z.string().min(2).max(100),
  tipType: z.string().min(2).max(100),
  brand: z.string().max(100).default("Wrangler"),
  grade: z.string().max(100).default("Surgical"),
  material: z.string().max(150).default("German Stainless Steel (AISI 420/440)"),
  sterility: z.string().max(100).default("Non-sterile"),
  priceMode: z.enum(["public", "quote_only"]),
  pricePkr: z.number().positive().optional(),
  codEligible: z.boolean().default(false),
  moq: z.number().int().positive().default(1),
  packSize: z.number().int().positive().default(1),
  leadTimeDays: z.number().int().positive().default(7),
  description: z.string().max(5000).optional(),
  imageUrls: z.array(z.string().max(2048)).max(50).default([]),
  certifications: z.array(z.string().max(100)).max(50).default([]),
});
