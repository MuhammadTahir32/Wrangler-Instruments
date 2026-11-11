/**
 * Bundle Analysis & Code-Splitting Unit Tests
 * Wrangler Surgical Instruments · P10-02
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies that the client bundle satisfies the PRD §15.4 performance budgets:
 * 1. Home initial JS entry ≤ 180 KB gzipped
 * 2. Admin operations panel is isolated into a separate tree
 * 3. PDF generation (pdf-lib) is decoupled from public catalog routes
 * 4. GSAP & Lenis smooth scroll libraries are isolated chunks
 * 5. Third-party production dependencies are cleanly audited with zero build tool leakages
 */

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  analyzeClientDist,
  auditDependencies,
  BUDGETS,
} from "../../scripts/audit-bundle-and-dependencies.js";

describe("Bundle Analysis & Code-Split Engine (P10-02)", () => {
  describe("Production Client Chunks Isolation", () => {
    const analysis = analyzeClientDist();

    it("enforces that the public initial JS entry chunk meets the ≤180 KB gzipped budget", () => {
      expect(analysis.entryChunk).toBeDefined();
      expect(analysis.entryChunk?.gzipKb).toBeLessThanOrEqual(BUDGETS.maxEntryGzipKb);
      // Ensure it's under 140 KB gz for optimal mobile Core Web Vitals
      expect(analysis.entryChunk?.gzipKb).toBeLessThan(140);
    });

    it("isolates administrative directorate components into feature-admin chunk", () => {
      expect(analysis.adminChunk).toBeDefined();
      expect(analysis.adminChunk?.fileName).toMatch(/^feature-admin-/);
      expect(analysis.adminChunk?.gzipKb).toBeGreaterThan(50); // Confirms heavy admin logic is extracted
    });

    it("isolates pdf-lib generation into a dedicated vendor-pdf chunk", () => {
      expect(analysis.pdfChunk).toBeDefined();
      expect(analysis.pdfChunk?.fileName).toMatch(/^vendor-pdf-/);
      expect(analysis.pdfChunk?.gzipKb).toBeGreaterThan(100); // Decoupled heavy PDF binary encoder
    });

    it("isolates GSAP and Lenis into dedicated animation vendor chunks", () => {
      expect(analysis.gsapChunk).toBeDefined();
      expect(analysis.gsapChunk?.fileName).toMatch(/^vendor-gsap-/);

      expect(analysis.lenisChunk).toBeDefined();
      expect(analysis.lenisChunk?.fileName).toMatch(/^vendor-lenis-/);
    });

    it("reports zero budget violations across the distribution manifest", () => {
      expect(analysis.violations).toEqual([]);
    });
  });

  describe("Third-Party Dependency Audit", () => {
    const depAudit = auditDependencies();

    it("confirms production dependency set contains zero dev/test tool leakages", () => {
      expect(depAudit.violations).toEqual([]);
      expect(depAudit.dependencyCount).toBeGreaterThan(20);
      expect(depAudit.devDependencyCount).toBeGreaterThan(15);
    });

    it("enforces SEC-05: @tanstack/react-form is >=0.42.1 to prevent prototype pollution (GHSA-ggv3-vmgw-xv2q)", () => {
      const pkgPath = path.resolve(process.cwd(), "package.json");
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8")) as {
        dependencies: Record<string, string>;
      };
      const formVer = pkg.dependencies["@tanstack/react-form"];
      expect(formVer).toBeDefined();

      const cleanVer = formVer.replace(/^[^0-9]*/, "");
      const [major, minor, patch] = cleanVer.split(".").map(Number);
      const isSecure =
        major > 0 ||
        (major === 0 && minor > 42) ||
        (major === 0 && minor === 42 && patch >= 1);
      expect(isSecure).toBe(true);
    });

    it("enforces SEC-13: Production sourcemaps are disabled or hidden to prevent source code exposure (CWE-540)", () => {
      const viteConfigPath = path.resolve(process.cwd(), "vite.config.ts");
      const content = fs.readFileSync(viteConfigPath, "utf-8");

      // Verify that sourcemap is not statically hardcoded to true
      expect(content).not.toMatch(/build:\s*\{[\s\S]*?sourcemap:\s*true/);

      // Verify conditional production sourcemap configuration (false or 'hidden')
      expect(content).toMatch(/sourcemap:\s*isProduction/);
      expect(content).toMatch(/process\.env\.SOURCEMAP\s*===\s*["']hidden["']/);
      expect(content).toContain("CWE-540");
    });

    it("enforces SEC-14: Toolchain dev dependency overrides are configured for ws, undici, sharp, fast-uri (CWE-1395)", () => {
      const workspacePath = path.resolve(process.cwd(), "pnpm-workspace.yaml");
      const content = fs.readFileSync(workspacePath, "utf-8");

      expect(content).toContain("overrides:");
      expect(content).toMatch(/ws:\s*["']>=8\.21\.0["']/);
      expect(content).toMatch(/undici:\s*["']>=8\.12\.2["']/);
      expect(content).toMatch(/fast-uri:\s*["']>=3\.1\.9["']/);
      expect(content).toMatch(/sharp:\s*["']>=0\.35\.5["']/);
      expect(content).toMatch(/esbuild:\s*["']>=0\.25\.0["']/);
      expect(content).toMatch(/turbo-stream:\s*["']>=3\.0\.0["']/);
      expect(content).toMatch(/minimatch:\s*["']>=11\.0\.1["']/);
    });

    it("enforces SEC-AUDIT-02: Zod is >=4.6.6 to eliminate collection memory exhaustion (GHSA-mrhx-c7xc-m3w5 / CWE-400)", () => {
      const pkgPath = path.resolve(process.cwd(), "package.json");
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8")) as {
        dependencies: Record<string, string>;
      };
      const zodVer = pkg.dependencies["zod"];
      expect(zodVer).toBeDefined();

      const cleanVer = zodVer.replace(/^[^0-9]*/, "");
      const [major, minor, patch] = cleanVer.split(".").map(Number);
      const isSecure =
        major > 4 ||
        (major === 4 && minor > 6) ||
        (major === 4 && minor === 6 && patch >= 6);
      expect(isSecure).toBe(true);

      const workspacePath = path.resolve(process.cwd(), "pnpm-workspace.yaml");
      const workspaceContent = fs.readFileSync(workspacePath, "utf-8");
      expect(workspaceContent).toMatch(/zod:\s*["']>=4\.6\.6["']/);
    });

    it("enforces AUDIT-04: Miniflare 3 Zod override protects Wrangler CLI from breaking changes", () => {
      const workspacePath = path.resolve(process.cwd(), "pnpm-workspace.yaml");
      const workspaceContent = fs.readFileSync(workspacePath, "utf-8");
      expect(workspaceContent).toMatch(/miniflare>zod:\s*["']3\.22\.3["']/);
    });

    it("enforces AUD-002: GHSA-mrhx-c7xc-m3w5 is ignored in audit configuration as Miniflare dev-only toolchain", () => {
      const workspacePath = path.resolve(process.cwd(), "pnpm-workspace.yaml");
      const workspaceContent = fs.readFileSync(workspacePath, "utf-8");
      expect(workspaceContent).toMatch(/GHSA-mrhx-c7xc-m3w5/);
    });
  });
});
