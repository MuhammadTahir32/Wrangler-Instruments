#!/usr/bin/env node

/**
 * Dead-Code & Orphan File Scanner
 * Part of Dead-Code-Audit Skill for Antigravity
 * 
 * Scans a project for:
 * 1. Unreferenced / Orphan Source Files (files not imported by any other file)
 * 2. Unused npm dependencies in package.json
 * 3. Dormant debug / test bypass tokens in production code
 */

import fs from "node:fs";
import path from "node:path";

const CWD = process.cwd();
const SRC_DIR = path.resolve(CWD, "src");
const PKG_PATH = path.resolve(CWD, "package.json");

// Known standard entry points that do not require internal imports
const ENTRY_POINTS = [
  "main.tsx",
  "main.ts",
  "index.tsx",
  "index.ts",
  "App.tsx",
  "worker.ts",
  "server.ts",
  "index.html",
  "api-handler.ts",
];

// Helper to recursively list files
function getFilesRecursively(dir, extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs"]) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== ".git" && entry.name !== "dist") {
        files = files.concat(getFilesRecursively(fullPath, extensions));
      }
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  return files;
}

console.log("====================================================================");
console.log(" 🔍 DEAD CODE & ATTACK SURFACE AUDIT SCANNER");
console.log("====================================================================");

if (!fs.existsSync(SRC_DIR)) {
  console.log(`[!] No src/ directory found at ${SRC_DIR}. Exiting.`);
  process.exit(0);
}

const allSourceFiles = getFilesRecursively(SRC_DIR);
console.log(`[+] Found ${allSourceFiles.length} source files in src/`);

// Collect contents
const fileContents = new Map();
for (const file of allSourceFiles) {
  fileContents.set(file, fs.readFileSync(file, "utf-8"));
}

// 1. Scan for Orphan Files
console.log("\n--- Layer 1: Orphan File Analysis ---");
const orphanFiles = [];

for (const file of allSourceFiles) {
  const baseName = path.basename(file);
  const nameWithoutExt = baseName.replace(/\.[^/.]+$/, "");
  const relPath = path.relative(SRC_DIR, file).replace(/\\/g, "/");

  // Skip known entry points
  if (ENTRY_POINTS.includes(baseName)) continue;
  // Skip route files in file-system routing trees
  if (relPath.startsWith("routes/") || relPath.startsWith("pages/")) continue;

  let isImported = false;

  for (const [otherFile, content] of fileContents.entries()) {
    if (otherFile === file) continue;

    // Check if imported by path or by name
    if (
      content.includes(nameWithoutExt) ||
      content.includes(relPath) ||
      content.includes(`./${baseName}`) ||
      content.includes(`../${baseName}`)
    ) {
      isImported = true;
      break;
    }
  }

  if (!isImported) {
    orphanFiles.push(relPath);
  }
}

if (orphanFiles.length === 0) {
  console.log("✅ Zero unreferenced orphan files detected in src/.");
} else {
  console.log(`⚠️  Found ${orphanFiles.length} potentially orphan files:`);
  for (const orphan of orphanFiles) {
    console.log(`   • src/${orphan}`);
  }
}

// 2. Scan for Dormant Security / Debug Bypasses
console.log("\n--- Layer 2: Dormant Security & Test Bypass Analysis ---");
const suspiciousPatterns = [
  { label: "Mock bypass token", regex: /mock-test-token|mock-token|bypass-auth/i },
  { label: "Debug override flag", regex: /ALLOW_DEBUG|DEBUG_BYPASS|ADMIN_BYPASS/i },
  { label: "Hardcoded fake password", regex: /password123|admin123|secret123/i },
  { label: "Insecure Math.random in security context", regex: /Math\.random\(\)\.toString\(16\)/i },
];

let suspiciousCount = 0;
for (const [file, content] of fileContents.entries()) {
  const relPath = path.relative(CWD, file).replace(/\\/g, "/");
  const lines = content.split("\n");

  lines.forEach((line, index) => {
    for (const pattern of suspiciousPatterns) {
      if (pattern.regex.test(line)) {
        console.log(`⚠️  [${pattern.label}] ${relPath}:${index + 1} -> ${line.trim()}`);
        suspiciousCount++;
      }
    }
  });
}

if (suspiciousCount === 0) {
  console.log("✅ Zero dormant security bypasses or test tokens found in production source files.");
}

// 3. Scan for Unused Dependencies in package.json
console.log("\n--- Layer 3: Unused Package Dependencies (Supply Chain) ---");
if (fs.existsSync(PKG_PATH)) {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf-8"));
  const deps = Object.keys(pkg.dependencies || {});
  const unusedDeps = [];

  const combinedSource = Array.from(fileContents.values()).join("\n");

  for (const dep of deps) {
    // Check if imported anywhere in source files
    const importRegex = new RegExp(`['"]${dep}['"]|['"]${dep}/`, "m");
    if (!importRegex.test(combinedSource)) {
      unusedDeps.push(dep);
    }
  }

  if (unusedDeps.length === 0) {
    console.log(`✅ All ${deps.length} production dependencies are actively imported.`);
  } else {
    console.log(`⚠️  Found ${unusedDeps.length} packages not directly imported in src/:`);
    for (const dep of unusedDeps) {
      console.log(`   • ${dep}`);
    }
    console.log("   (Note: Verify if consumed in build config or CSS before removal).");
  }
}

console.log("\n====================================================================");
console.log(" ✅ DEAD CODE SCAN COMPLETE");
console.log("====================================================================\n");
