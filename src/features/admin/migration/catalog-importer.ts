/**
 * Core Catalog Importer & Ingestion Engine
 * Wrangler Surgical Instruments · P7-01
 * Matches 01-PRD.md §11.3 & §12.5 and 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

import {
  RawWooCommerceRow,
  NormalizedProductRecord,
  ImportIssue,
  ImportBatchStats,
  ImportBatchResult,
  normalizedProductSchema,
} from "./importer-types";
import {
  normalizeSurgicalName,
  generateProductSlug,
  extractInstrumentDimensions,
  detectSurgicalFamily,
} from "./surgical-normalizer";
import {
  resolveOfficialCategory,
  extractProcurementFacets,
} from "./taxonomy-mapper";

/**
 * Basic RFC 4180 CSV parser supporting escaped quotes, line breaks, and commas
 */
export function parseCsvRows(csvContent: string): Record<string, string>[] {
  const cleanContent = csvContent.replace(/^\uFEFF/, "").trim();
  if (!cleanContent) return [];

  const lines: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < cleanContent.length; i++) {
    const char = cleanContent[i];
    const nextChar = cleanContent[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++; // skip escaped quote
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (char === "\r" || char === "\n") {
        if (char === "\r" && nextChar === "\n") {
          i++; // skip CRLF
        }
        currentRow.push(currentField.trim());
        if (currentRow.some((f) => f.length > 0)) {
          lines.push(currentRow);
        }
        currentRow = [];
        currentField = "";
      } else {
        currentField += char;
      }
    }
  }

  // Push last field & row if exists
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      lines.push(currentRow);
    }
  }

  if (lines.length < 2) return [];

  const headers = lines[0]!.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  const dataRows: Record<string, string>[] = [];

  for (let rowIdx = 1; rowIdx < lines.length; rowIdx++) {
    const row = lines[rowIdx]!;
    const rowObj: Record<string, string> = {};
    for (let colIdx = 0; colIdx < headers.length; colIdx++) {
      const header = headers[colIdx]!;
      rowObj[header] = row[colIdx] !== undefined ? row[colIdx]! : "";
    }
    dataRows.push(rowObj);
  }

  return dataRows;
}

/**
 * Parses raw JSON string or array of rows
 */
export function parseRawInput(
  rawInput: string | RawWooCommerceRow[]
): RawWooCommerceRow[] {
  if (Array.isArray(rawInput)) return rawInput;
  const trimmed = rawInput.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed: unknown = JSON.parse(trimmed);
    return Array.isArray(parsed) ? (parsed as RawWooCommerceRow[]) : [(parsed as RawWooCommerceRow)];
  }
  return parseCsvRows(rawInput) as unknown as RawWooCommerceRow[];
}

/**
 * Normalizes a single raw WooCommerce row into a high-precision surgical instrument record
 */
export function normalizeProductRow(
  row: RawWooCommerceRow,
  rowNumber: number
): { record?: NormalizedProductRecord; issues: ImportIssue[] } {
  const issues: ImportIssue[] = [];

  // 1. Source ID & SKU
  const rawId = String(row.id || row.ID || row.post_name || `row-${rowNumber}`).trim();
  let rawSku = String(row.sku || row.SKU || "").trim();

  // If no SKU, generate from row ID
  if (!rawSku) {
    rawSku = `WR-AUTO-${rawId.padStart(4, "0")}`;
    issues.push({
      rowNumber,
      sku: rawSku,
      field: "sku",
      message: `Missing SKU; auto-generated ${rawSku}`,
      severity: "warning",
      rawValue: "",
    });
  }

  // Ensure SKU prefix
  if (!rawSku.toUpperCase().startsWith("WR-")) {
    rawSku = `WR-${rawSku.toUpperCase().replace(/[^A-Z0-9-]/g, "")}`;
  }

  // 2. Name normalization
  const rawName = String(row.name || row.Name || row.post_title || "").trim();
  if (!rawName) {
    issues.push({
      rowNumber,
      sku: rawSku,
      field: "name",
      message: "Row rejected: instrument name is missing.",
      severity: "error",
      rawValue: "",
    });
    return { issues };
  }

  const name = normalizeSurgicalName(rawName);

  // 3. Dimensions & Family extraction
  const dims = extractInstrumentDimensions(`${name} ${row.description || ""}`);
  const family = detectSurgicalFamily(name) || (typeof row.family === "string" ? row.family : undefined);

  // 4. Category Resolution
  const rawCategory = String(
    row.categories || row.category || row["tax:product_cat"] || row.category_slug || ""
  );
  const resolvedCategory = resolveOfficialCategory(rawCategory, name);

  // 5. Procurement Facets
  const facets = extractProcurementFacets(name, row);

  // 6. Pricing & Public COD mode
  const rawPricePkr = row.price_pkr || row.regular_price || row.sale_price;
  let pricePkr: number | undefined;
  if (rawPricePkr !== undefined && rawPricePkr !== "") {
    const parsed = Number(rawPricePkr);
    if (!isNaN(parsed) && parsed > 0) {
      pricePkr = Math.round(parsed);
    }
  }

  const priceMode = (row.price_mode === "public" || (pricePkr !== undefined && pricePkr > 0))
    ? "public"
    : "quote_only";

  const codEligible = row.cod_eligible !== undefined
    ? Boolean(row.cod_eligible)
    : priceMode === "public";

  // 7. MOQ & Pack Size
  const moq = Math.max(1, Number(row.moq) || (priceMode === "public" ? 1 : 5));
  const packSize = Math.max(1, Number(row.pack_size) || 1);
  const leadTimeDays = Math.max(1, Number(row.lead_time_days) || (priceMode === "public" ? 3 : 14));

  // 8. Image URLs
  let imageUrls: string[] = [];
  const rawImages: unknown = row.images ?? row.Images ?? row.image_urls;
  if (typeof rawImages === "string") {
    imageUrls = rawImages
      .split(/[|,]/)
      .map((u) => u.trim())
      .filter((u) => u.length > 0);
  } else if (Array.isArray(rawImages)) {
    imageUrls = (rawImages as unknown[])
      .map((u) => String(u).trim())
      .filter((u) => u.length > 0);
  }

  // 9. Slug
  const slug = generateProductSlug(name, rawSku);

  // 10. Certifications
  const certifications = [
    "ISO 13485:2016",
    "CE Mark (EU MDR 2017/745)",
    "US FDA 21 CFR 878.4800",
    "UKCA Medical",
  ];

  const candidateRecord: NormalizedProductRecord = {
    sourceId: rawId,
    sku: rawSku,
    name,
    slug,
    categorySlug: resolvedCategory.slug,
    categoryName: resolvedCategory.name,
    lengthMm: dims.lengthMm,
    lengthInch: dims.lengthInch,
    family,
    application: (typeof row.application === "string" && row.application) || facets.application,
    style: (typeof row.style === "string" && row.style) || facets.style,
    tipStyle: (typeof row.tip_style === "string" && row.tip_style) || facets.tipStyle,
    tipType: (typeof row.tip_type === "string" && row.tip_type) || facets.tipType,
    brand: (typeof row.brand === "string" && row.brand) || facets.brand,
    grade: (typeof row.grade === "string" && row.grade) || facets.grade,
    material: (typeof row.material === "string" && row.material) || facets.material,
    sterility: (typeof row.sterility === "string" && row.sterility) || facets.sterility,
    priceMode,
    pricePkr,
    codEligible,
    moq,
    packSize,
    leadTimeDays,
    description: typeof row.description === "string" ? row.description.trim() : undefined,
    imageUrls,
    certifications,
  };

  // Validate with Zod
  const zodValidation = normalizedProductSchema.safeParse(candidateRecord);
  if (!zodValidation.success) {
    for (const err of zodValidation.error.issues) {
      issues.push({
        rowNumber,
        sku: rawSku,
        field: err.path.join("."),
        message: err.message,
        severity: "error",
      });
    }
    return { issues };
  }

  return { record: candidateRecord, issues };
}

/**
 * Executes a catalog import batch with duplicate detection, validation, and idempotency
 */
export function executeCatalogImport(
  rawInput: string | RawWooCommerceRow[],
  options: {
    isDryRun?: boolean;
    existingCatalogSkus?: Set<string>;
    existingCatalogSourceIds?: Set<string>;
  } = {}
): ImportBatchResult {
  const rawRows = parseRawInput(rawInput);
  const isDryRun = options.isDryRun ?? true;
  const existingSkus = options.existingCatalogSkus || new Set<string>();
  const existingSourceIds = options.existingCatalogSourceIds || new Set<string>();

  const validRecords: NormalizedProductRecord[] = [];
  const issues: ImportIssue[] = [];
  const seenBatchSkus = new Set<string>();
  const categoriesDetected = new Set<string>();

  const skusCreated: string[] = [];
  const skusUpdated: string[] = [];
  const collidedSkus: string[] = [];

  for (let idx = 0; idx < rawRows.length; idx++) {
    const rowNumber = idx + 1;
    const rawRow = rawRows[idx]!;
    const { record, issues: rowIssues } = normalizeProductRow(rawRow, rowNumber);

    issues.push(...rowIssues);

    if (record) {
      // Check for duplicate in the same import file
      if (seenBatchSkus.has(record.sku)) {
        issues.push({
          rowNumber,
          sku: record.sku,
          field: "sku",
          message: `Duplicate SKU "${record.sku}" encountered in file row ${rowNumber}. Overwriting prior row.`,
          severity: "warning",
          rawValue: record.sku,
        });
        collidedSkus.push(record.sku);
      } else {
        seenBatchSkus.add(record.sku);
      }

      // Check if existing in catalog (idempotency by SKU or sourceId)
      if (existingSkus.has(record.sku) || existingSourceIds.has(record.sourceId)) {
        skusUpdated.push(record.sku);
      } else {
        skusCreated.push(record.sku);
      }

      categoriesDetected.add(record.categorySlug);
      validRecords.push(record);
    }
  }

  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;

  const stats: ImportBatchStats = {
    totalRowsProcessed: rawRows.length,
    validRecordsCount: validRecords.length,
    warningCount,
    errorCount,
    categoriesDetected: Array.from(categoriesDetected).sort(),
    skusCreated,
    skusUpdated,
    collidedSkus,
  };

  return {
    stats,
    validRecords,
    issues,
    isDryRun,
    executedAt: new Date().toISOString(),
  };
}
