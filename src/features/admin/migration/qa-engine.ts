/**
 * Catalog Dry-Run & QA Audit Engine
 * Wrangler Surgical Instruments · P7-03
 * Matches 01-PRD.md §11.3 & 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

import { NormalizedProductRecord } from "./importer-types";
import { QaAnomaly, QaReport } from "./qa-types";
import { executeSpotCheck } from "./qa-spot-check";

/**
 * Runs a comprehensive dry-run QA audit across imported instruments
 */
export function runDryRunQaAudit(
  records: NormalizedProductRecord[],
  existingCatalogSkus: Set<string> = new Set()
): QaReport {
  const anomalies: QaAnomaly[] = [];
  const seenSkus = new Map<string, number>();

  let criticalCount = 0;
  let warningCount = 0;
  let autoFixableCount = 0;

  records.forEach((record, idx) => {
    const rowNum = idx + 1;
    const cleanSku = (record.sku || "").trim().toUpperCase();

    // 1. Check SKU Validity & Collisions
    if (!cleanSku) {
      criticalCount++;
      autoFixableCount++;
      anomalies.push({
        id: `anomaly-sku-missing-${rowNum}`,
        sku: "EMPTY",
        productName: record.name || "Unknown Instrument",
        type: "sku_collision",
        severity: "critical",
        field: "sku",
        message: "Primary key SKU is completely missing or empty.",
        autoFixable: true,
      });
    } else {
      const occurrences = seenSkus.get(cleanSku) || 0;
      seenSkus.set(cleanSku, occurrences + 1);

      if (occurrences > 0) {
        criticalCount++;
        autoFixableCount++;
        anomalies.push({
          id: `anomaly-sku-dup-${rowNum}`,
          sku: cleanSku,
          productName: record.name,
          type: "sku_collision",
          severity: "critical",
          field: "sku",
          message: `Duplicate SKU detected in import batch: "${cleanSku}".`,
          autoFixable: true,
        });
      } else if (existingCatalogSkus.has(cleanSku)) {
        warningCount++;
        anomalies.push({
          id: `anomaly-sku-exist-${rowNum}`,
          sku: cleanSku,
          productName: record.name,
          type: "sku_collision",
          severity: "warning",
          field: "sku",
          message: `SKU "${cleanSku}" already exists in live database (will update record).`,
          autoFixable: false,
        });
      }
    }

    // 2. Check Product Images
    const validImages = (record.imageUrls || []).filter((u) => u && u.trim().length > 0);
    if (validImages.length === 0) {
      warningCount++;
      autoFixableCount++;
      anomalies.push({
        id: `anomaly-img-${rowNum}`,
        sku: cleanSku || `ROW-${rowNum}`,
        productName: record.name,
        type: "missing_image",
        severity: "warning",
        field: "imageUrls",
        message: "No product image provided. Instrument requires a 4:5 calibrated plate.",
        autoFixable: true,
      });
    }

    // 3. Check Clinical Dimensions (Length mm/inch)
    if (!record.lengthMm && !record.lengthInch) {
      warningCount++;
      anomalies.push({
        id: `anomaly-dim-${rowNum}`,
        sku: cleanSku || `ROW-${rowNum}`,
        productName: record.name,
        type: "missing_dimension",
        severity: "warning",
        field: "lengthMm",
        message: "Clinical length dimension missing in both millimeters and inches.",
        autoFixable: false,
      });
    }

    // 4. Check SEO Slug
    if (!record.slug || record.slug.trim().length < 3) {
      criticalCount++;
      autoFixableCount++;
      anomalies.push({
        id: `anomaly-slug-${rowNum}`,
        sku: cleanSku || `ROW-${rowNum}`,
        productName: record.name,
        type: "missing_slug",
        severity: "critical",
        field: "slug",
        message: "URL slug is missing or invalid for storefront routing.",
        autoFixable: true,
      });
    }

    // 5. Check Category Taxonomy
    if (!record.categorySlug || record.categorySlug.trim().length === 0) {
      criticalCount++;
      anomalies.push({
        id: `anomaly-cat-${rowNum}`,
        sku: cleanSku || `ROW-${rowNum}`,
        productName: record.name,
        type: "unmapped_category",
        severity: "critical",
        field: "categorySlug",
        message: "Category not mapped to official 28 surgical categories.",
        autoFixable: false,
      });
    }

    // 6. Check Regulatory Certifications
    if (!record.certifications || record.certifications.length === 0) {
      warningCount++;
      autoFixableCount++;
      anomalies.push({
        id: `anomaly-cert-${rowNum}`,
        sku: cleanSku || `ROW-${rowNum}`,
        productName: record.name,
        type: "missing_certification",
        severity: "warning",
        field: "certifications",
        message: "Regulatory compliance credentials missing for MDR compliance.",
        autoFixable: true,
      });
    }
  });

  // 30-SKU Hero Spot Check
  const spotCheckResults = executeSpotCheck(records);
  const spotCheckPassedCount = spotCheckResults.filter((r) => r.status === "passed").length;

  // Calculate Data Integrity Score (0 to 100)
  const penalty = criticalCount * 8 + warningCount * 1.5;
  const integrityScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

  const isProductionReady = criticalCount === 0 && integrityScore >= 80;

  return {
    totalAudited: records.length,
    integrityScore,
    anomalies,
    criticalCount,
    warningCount,
    autoFixableCount,
    spotCheckResults,
    spotCheckPassedCount,
    spotCheckTotalCount: spotCheckResults.length,
    isProductionReady,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Formats full QA diagnostic report into RFC-4180 standard CSV
 */
export function exportQaReportToCsv(report: QaReport): string {
  const headers = [
    "Anomaly ID",
    "SKU",
    "Instrument Title",
    "Anomaly Type",
    "Severity",
    "Affected Field",
    "Diagnostic Message",
    "Auto-Fixable",
  ];

  const rows = report.anomalies.map((a) => [
    `"${a.id}"`,
    `"${a.sku}"`,
    `"${a.productName.replace(/"/g, '""')}"`,
    `"${a.type}"`,
    `"${a.severity.toUpperCase()}"`,
    `"${a.field}"`,
    `"${a.message.replace(/"/g, '""')}"`,
    `"${a.autoFixable ? "YES" : "NO"}"`,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}
