/**
 * 301 Redirects & Edge Middleware Types
 * Wrangler Surgical Instruments · P7-06
 * Matches 01-PRD.md §11.3, REDIRECTS-AND-SEO-MAP.md, and 03-IMPLEMENTATION-PLAN.md §4
 * Strict TypeScript: Zero `any` policy
 */

export type RedirectRuleType = "exact" | "pattern" | "prefix";

export type RedirectCategory =
  | "products"
  | "categories"
  | "corporate"
  | "csr_education"
  | "retail_deprecation";

export type RedirectHttpStatus = 301 | 308;

export interface RedirectRule {
  id: string;
  from: string;
  to: string;
  type: RedirectRuleType;
  status: RedirectHttpStatus;
  category: RedirectCategory;
  reason: string;
  preserveQuery?: boolean;
}

export interface RedirectMatchResult {
  matched: boolean;
  rule?: RedirectRule;
  originalPath: string;
  redirectPath: string;
  redirectUrl: string;
  status: RedirectHttpStatus;
  reason: string;
  headers: Record<string, string>;
}

export interface RedirectManifestJsonItem {
  from: string;
  to: string;
  status: number;
  reason: string;
  category?: string;
}

export interface RedirectManifest {
  version: string;
  generated_at: string;
  redirects: RedirectManifestJsonItem[];
}

export interface RedirectAuditStats {
  totalRules: number;
  exactRules: number;
  patternRules: number;
  productRules: number;
  categoryRules: number;
  corporateRules: number;
  csrEducationRules: number;
  retailDeprecationRules: number;
  verifiedUrlsTested: number;
  brokenDestinations: number;
  circularRedirects: number;
}
