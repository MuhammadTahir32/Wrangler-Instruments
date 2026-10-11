/**
 * Content Migration & Entity Sanitization Type Definitions
 * Wrangler Surgical Instruments · P7-05
 * Matches 01-PRD.md §11.3, REGULATORY-CLAIMS.md, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

export type ContentItemType = "article" | "page" | "site_block" | "policy";

export type InconsistencyCategory =
  | "entity_naming"
  | "regulatory_claims"
  | "typography"
  | "slug_format";

export type InconsistencySeverity = "error" | "warning" | "info";

export interface InconsistencyRule {
  id: string;
  category: InconsistencyCategory;
  severity: InconsistencySeverity;
  pattern: RegExp;
  replacement: string | ((substring: string, ...args: string[]) => string);
  explanation: string;
  regulatoryCitation?: string;
}

export interface InconsistencyOccurrence {
  ruleId: string;
  category: InconsistencyCategory;
  severity: InconsistencySeverity;
  originalSnippet: string;
  replacedSnippet: string;
  explanation: string;
  regulatoryCitation?: string;
  documentTitle: string;
  documentSlug: string;
  lineOrLocation?: string;
}

export interface MigratedContentItem {
  id: string;
  type: ContentItemType;
  sourceSlug: string;
  targetSlug: string;
  title: string;
  subtitle?: string;
  category: string;
  categoryLabel?: string;
  originalContent: string;
  sanitizedContent: string;
  occurrences: InconsistencyOccurrence[];
  isClean: boolean;
  metadata: {
    authorName?: string;
    readingTimeMinutes?: number;
    metaDescription?: string;
    isFeatured?: boolean;
    publishedDate?: string;
    tags?: string[];
  };
}

export interface ContentMigrationSummary {
  totalDocuments: number;
  totalArticles: number;
  totalPages: number;
  totalSiteBlocks: number;
  totalPolicies: number;
  cleanDocumentsCount: number;
  modifiedDocumentsCount: number;
  entityCorrectionsCount: number;
  regulatoryCorrectionsCount: number;
  typographyCorrectionsCount: number;
  totalModifications: number;
  complianceScorePercent: number;
}

export interface ContentMigrationBatchResult {
  timestamp: string;
  isDryRun: boolean;
  summary: ContentMigrationSummary;
  items: MigratedContentItem[];
  allOccurrences: InconsistencyOccurrence[];
  executedAtIso: string;
}

export interface ContentMigrationOptions {
  isDryRun?: boolean;
  enforceRegulatorySanitization?: boolean;
  enforceEntityNamingUnification?: boolean;
  enforceTypographyNormalization?: boolean;
}
