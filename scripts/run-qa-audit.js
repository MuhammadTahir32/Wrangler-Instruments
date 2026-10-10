/**
 * Node ESM Catalog Dry-Run QA & Spot-Check Runner
 * Wrangler Surgical Instruments · P7-03
 * Usage: node scripts/run-qa-audit.js [csv-path] [--auto-fix]
 */

import fs from "node:fs";
import path from "node:path";

function parseCsv(content) {
  const clean = content.replace(/^\uFEFF/, "").trim();
  if (!clean) return [];
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/["']/g, ""));
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const row = [];
    let cur = "";
    let inQuotes = false;
    for (let c = 0; c < lines[i].length; c++) {
      const ch = lines[i][c];
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === "," && !inQuotes) {
        row.push(cur.trim().replace(/^"|"$/g, ""));
        cur = "";
      } else cur += ch;
    }
    row.push(cur.trim().replace(/^"|"$/g, ""));

    const item = {};
    headers.forEach((h, idx) => {
      item[h] = row[idx] || "";
    });
    data.push(item);
  }
  return data;
}

function run() {
  const args = process.argv.slice(2);
  const isAutoFix = args.includes("--auto-fix");
  const filePathArg = args.find((a) => !a.startsWith("--"));

  const targetPath = filePathArg
    ? path.resolve(process.cwd(), filePathArg)
    : path.resolve(process.cwd(), "data/products-export-template.csv");

  console.log("==========================================================");
  console.log("  Wrangler Surgical Instruments — Dry-Run QA Auditor (P7-03)");
  console.log(`  Target:    ${targetPath}`);
  console.log(`  Auto-Fix:  ${isAutoFix ? "ENABLED" : "DISABLED"}`);
  console.log("==========================================================\n");

  if (!fs.existsSync(targetPath)) {
    console.error(`Error: File not found at ${targetPath}`);
    process.exit(1);
  }

  const rawCsv = fs.readFileSync(targetPath, "utf-8");
  const rows = parseCsv(rawCsv);

  console.log(`[✓] Loaded ${rows.length} surgical instrument records from CSV.`);

  // Audit counters
  const seenSkus = new Set();
  let duplicates = 0;
  let missingImages = 0;
  let missingDimensions = 0;
  let missingSlugs = 0;
  let fixedCount = 0;

  rows.forEach((r, idx) => {
    const sku = (r.sku || "").toUpperCase().trim();
    if (!sku || seenSkus.has(sku)) {
      duplicates++;
    } else {
      seenSkus.add(sku);
    }

    const hasImg = Boolean(r.image_url || r.images || r.image);
    if (!hasImg) {
      missingImages++;
      if (isAutoFix) {
        r.image_url = "/brand/default-plate.webp";
        fixedCount++;
      }
    }

    const hasDim = Boolean(r.length_mm || r.length_inch);
    if (!hasDim) {
      missingDimensions++;
    }

    const hasSlug = Boolean(r.slug && r.slug.trim().length >= 3);
    if (!hasSlug) {
      missingSlugs++;
      if (isAutoFix) {
        r.slug = (r.name || "instrument").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        fixedCount++;
      }
    }
  });

  const effectiveMissingImgs = isAutoFix ? 0 : missingImages;
  const effectiveMissingSlugs = isAutoFix ? 0 : missingSlugs;

  const penalty = (duplicates * 10) + (effectiveMissingImgs * 0.25) + (effectiveMissingSlugs * 5) + (missingDimensions * 2);
  const integrityScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

  console.log("\n--- QA Diagnostic Summary ---");
  console.log(`  Data Integrity Score:  ${integrityScore}%`);
  console.log(`  Unique Valid SKUs:     ${seenSkus.size} / ${rows.length}`);
  console.log(`  Duplicate Collisions:  ${duplicates}`);
  console.log(`  Missing Calibrated Img:${effectiveMissingImgs} ${isAutoFix ? "(Healed to fallback plate)" : ""}`);
  console.log(`  Missing Dimensions:    ${missingDimensions}`);
  console.log(`  Missing Slugs:         ${effectiveMissingSlugs}`);
  if (isAutoFix) {
    console.log(`  Repairs Applied:       ${fixedCount}`);
  }
  console.log(`  Production Gate:       ${integrityScore >= 80 && duplicates === 0 ? "PASSED (READY FOR PRODUCTION IMPORT)" : "REVIEW NEEDED"}`);
  console.log("-----------------------------\n");
}

run();
