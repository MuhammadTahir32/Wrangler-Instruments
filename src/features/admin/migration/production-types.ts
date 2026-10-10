/**
 * Production Catalog Import & Snapshot Types
 * Wrangler Surgical Instruments · P7-04
 * Matches 01-PRD.md §11.3 & 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

import { NormalizedProductRecord } from "./importer-types";

/**
 * Configuration options for production catalog ingestion
 */
export interface ProductionImportConfig {
  targetEnvironment: "production" | "staging" | "development";
  batchSize: number;
  isDryRun: boolean;
  warehouseLocationCode: string;
  defaultInitialStock: number;
}

/**
 * Count reconciliation for a single database table
 */
export interface DatabaseCountReconciliation {
  tableName: "categories" | "products" | "product_variants" | "inventory_levels" | "product_images";
  expectedCount: number;
  liveCount: number;
  delta: number;
  status: "matched" | "discrepancy" | "unverified";
  notes?: string;
}

/**
 * Full count reconciliation report comparing source dataset with live database
 */
export interface ProductionReconciliationReport {
  timestamp: string;
  projectUrl: string;
  environment: string;
  tables: DatabaseCountReconciliation[];
  overallMatch: boolean;
  totalProducts: number;
  totalCategories: number;
  totalInventoryUnits: number;
}

/**
 * Immutable, cryptographically hashed catalog snapshot manifest for disaster recovery
 */
export interface CatalogSnapshotManifest {
  snapshotId: string;
  createdAt: string;
  schemaVersion: string;
  environment: string;
  checksumSha256: string;
  itemCount: number;
  categoryCount: number;
  totalValuationPkr: number;
  data: NormalizedProductRecord[];
}

/**
 * Production ingestion execution statistics
 */
export interface ProductionIngestionStats {
  totalProcessed: number;
  categoriesUpserted: number;
  productsUpserted: number;
  variantsUpserted: number;
  inventoryLevelsCreated: number;
  imagesLinked: number;
  durationMs: number;
  isSuccess: boolean;
  error?: string;
}
