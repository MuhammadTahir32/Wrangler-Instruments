/**
 * Catalog Dry-Run & QA Types
 * Wrangler Surgical Instruments · P7-03
 * Matches 01-PRD.md §11.3, PHOTOGRAPHY-AND-SHOOT-LIST.md §4, and 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

export type QaAnomalySeverity = "critical" | "warning" | "info";

export type QaAnomalyType =
  | "sku_collision"
  | "missing_image"
  | "missing_dimension"
  | "missing_slug"
  | "unmapped_category"
  | "invalid_price_mode"
  | "missing_certification";

/**
 * A specific integrity issue detected during dry-run audit
 */
export interface QaAnomaly {
  id: string;
  sku: string;
  productName: string;
  type: QaAnomalyType;
  severity: QaAnomalySeverity;
  field: string;
  message: string;
  autoFixable: boolean;
  fixed?: boolean;
}

/**
 * Priority 30-SKU hero instrument verification check
 * Matching PHOTOGRAPHY-AND-SHOOT-LIST.md §4
 */
export interface SpotCheckInstrument {
  sku: string;
  name: string;
  specialty:
    | "Cutting & Dissecting"
    | "Holding & Clamping"
    | "Exposure & Access"
    | "Electrosurgery & Advanced"
    | "Probing & Diagnostic";
  expectedLengthMm?: number;
  isHero: boolean;
  status: "passed" | "warning" | "failed";
  checks: {
    hasValidSku: boolean;
    hasTitle: boolean;
    hasCategory: boolean;
    hasDimension: boolean;
    hasImage: boolean;
    hasCertification: boolean;
  };
  matchedRecordSku?: string;
  notes?: string;
}

/**
 * Summary diagnostic report produced by dry-run QA audit
 */
export interface QaReport {
  totalAudited: number;
  integrityScore: number; // 0 to 100%
  anomalies: QaAnomaly[];
  criticalCount: number;
  warningCount: number;
  autoFixableCount: number;
  spotCheckResults: SpotCheckInstrument[];
  spotCheckPassedCount: number;
  spotCheckTotalCount: number;
  isProductionReady: boolean;
  timestamp: string;
}

/**
 * Result returned after executing automated repair fix loop
 */
export interface FixLoopResult {
  fixedRecords: import("./importer-types").NormalizedProductRecord[];
  appliedFixesCount: number;
  fixedAnomaliesCount: number;
  summaryNotes: string[];
}
