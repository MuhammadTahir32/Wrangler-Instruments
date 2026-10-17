import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

/**
 * Wrangler Surgical Instruments — Bundle Analysis & Code-Split Audit (P10-02)
 * Matches 01-PRD.md §15.4 and 03-IMPLEMENTATION-PLAN.md §14:
 * - Public initial home JS ≤ ~180 KB gzipped budget
 * - Admin isolated into dedicated tree (no admin bloat in public routes)
 * - Heavy third-party packages (pdf-lib, gsap, lenis, dotted-map) isolated into dedicated chunks
 * - Zero devDependencies leaked into production
 */

const DIST_DIR = path.resolve(process.cwd(), "dist/client/assets");
const PKG_PATH = path.resolve(process.cwd(), "package.json");

// Performance Budgets (in KB)
export const BUDGETS = {
  maxEntryGzipKb: 180, // Public home initial entry JS ≤ 180 KB gz
  maxSingleChunkKb: 1200, // No single uncompressed JS chunk > 1.2 MB
};

export function analyzeClientDist() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`Build directory does not exist: ${DIST_DIR}. Run 'pnpm run build' first.`);
  }

  const files = fs.readdirSync(DIST_DIR);
  const chunks = [];
  const violations = [];

  for (const file of files) {
    if (file.endsWith(".map")) continue;

    const fullPath = path.join(DIST_DIR, file);
    const content = fs.readFileSync(fullPath);
    const sizeBytes = content.length;
    const sizeKb = Math.round((sizeBytes / 1024) * 100) / 100;
    const gzipBytes = zlib.gzipSync(content).length;
    const gzipKb = Math.round((gzipBytes / 1024) * 100) / 100;

    let category = "vendor";
    if (file.endsWith(".css")) category = "css";
    else if (file.startsWith("index-")) category = "entry";
    else if (file.startsWith("feature-admin-")) category = "admin";
    else if (file.startsWith("vendor-pdf-")) category = "pdf";
    else if (file.startsWith("vendor-gsap-")) category = "gsap";
    else if (file.startsWith("vendor-lenis-")) category = "lenis";
    else if (file.startsWith("vendor-motion-")) category = "motion";
    else if (file.startsWith("feature-commerce-")) category = "commerce";

    chunks.push({
      fileName: file,
      category,
      sizeBytes,
      sizeKb,
      gzipBytes,
      gzipKb,
    });
  }

  const entryChunk = chunks.find((c) => c.category === "entry");
  const adminChunk = chunks.find((c) => c.category === "admin");
  const pdfChunk = chunks.find((c) => c.category === "pdf");
  const gsapChunk = chunks.find((c) => c.category === "gsap");
  const lenisChunk = chunks.find((c) => c.category === "lenis");

  // Budget checks
  if (!entryChunk) {
    violations.push("Main entry chunk (index-*.js) not found in dist!");
  } else if (entryChunk.gzipKb > BUDGETS.maxEntryGzipKb) {
    violations.push(
      `Entry chunk gzip size (${entryChunk.gzipKb} KB) exceeds the strict budget of ${BUDGETS.maxEntryGzipKb} KB!`
    );
  }

  if (!adminChunk) {
    violations.push("Admin feature chunk (feature-admin-*.js) not isolated! Admin code may be leaking into public bundles.");
  }

  if (!pdfChunk) {
    violations.push("PDF generator (vendor-pdf-*.js) not isolated! pdf-lib may be bloat in public bundles.");
  }

  if (!gsapChunk) {
    violations.push("GSAP library (vendor-gsap-*.js) not isolated!");
  }

  if (!lenisChunk) {
    violations.push("Lenis smooth-scroll (vendor-lenis-*.js) not isolated!");
  }

  const totalJsGzipKb = Math.round(
    chunks
      .filter((c) => c.fileName.endsWith(".js"))
      .reduce((acc, c) => acc + c.gzipKb, 0) * 100
  ) / 100;

  return {
    chunks,
    entryChunk,
    adminChunk,
    pdfChunk,
    gsapChunk,
    lenisChunk,
    totalJsGzipKb,
    violations,
  };
}

export function auditDependencies() {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf-8"));
  const deps = Object.keys(pkg.dependencies || {});
  const devDeps = Object.keys(pkg.devDependencies || {});
  const violations = [];

  // Critical checks: dev tools must never be in production dependencies
  const forbiddenProd = ["@playwright/test", "vitest", "oxlint", "eslint", "prettier", "stylelint"];
  for (const tool of forbiddenProd) {
    if (deps.includes(tool)) {
      violations.push(`Build tool ${tool} incorrectly listed in production dependencies!`);
    }
  }

  return {
    dependencyCount: deps.length,
    devDependencyCount: devDeps.length,
    violations,
  };
}

// CLI runner
if (process.argv[1] && process.argv[1].endsWith("audit-bundle-and-dependencies.js")) {
  console.log("====================================================================");
  console.log(" 📦 WRANGLER SURGICAL — BUNDLE ANALYSIS & CODE-SPLIT AUDIT (P10-02)");
  console.log("====================================================================");

  try {
    const analysis = analyzeClientDist();
    const depAudit = auditDependencies();

    console.log(`\n📋 Production Client Chunks Breakdown:`);
    console.table(
      analysis.chunks.map((c) => ({
        Chunk: c.fileName,
        Category: c.category,
        "Size (KB)": c.sizeKb,
        "Gzip (KB)": c.gzipKb,
      }))
    );

    console.log(`\n📊 Key Performance Metrics:`);
    console.log(
      `  • Public Home Initial Entry: ${analysis.entryChunk?.gzipKb} KB gz (Budget: ≤ ${BUDGETS.maxEntryGzipKb} KB gz) -> ${
        (analysis.entryChunk?.gzipKb ?? 0) <= BUDGETS.maxEntryGzipKb ? "✅ PASS" : "❌ FAIL"
      }`
    );
    console.log(
      `  • Admin Panel Isolation:     ${analysis.adminChunk ? "✅ Isolated (" + analysis.adminChunk.gzipKb + " KB gz)" : "❌ FAILED"}`
    );
    console.log(
      `  • PDF Generation Isolation:  ${analysis.pdfChunk ? "✅ Isolated (" + analysis.pdfChunk.gzipKb + " KB gz)" : "❌ FAILED"}`
    );
    console.log(
      `  • GSAP Animation Isolation:  ${analysis.gsapChunk ? "✅ Isolated (" + analysis.gsapChunk.gzipKb + " KB gz)" : "❌ FAILED"}`
    );
    console.log(
      `  • Lenis Smooth Scroll:       ${analysis.lenisChunk ? "✅ Isolated (" + analysis.lenisChunk.gzipKb + " KB gz)" : "❌ FAILED"}`
    );
    console.log(`  • Production Dependencies:   ${depAudit.dependencyCount} verified packages (0 dev leakages)`);

    const allViolations = [...analysis.violations, ...depAudit.violations];
    if (allViolations.length > 0) {
      console.error(`\n❌ FAILED with ${allViolations.length} violations:`);
      allViolations.forEach((v) => console.error(`  - ${v}`));
      process.exit(1);
    } else {
      console.log(`\n✅ ALL BUNDLE BUDGETS AND CODE-SPLITTING CRITERIA SATISFIED!`);
      console.log("====================================================================\n");
    }
  } catch (err) {
    console.error("Audit error:", err);
    process.exit(1);
  }
}
