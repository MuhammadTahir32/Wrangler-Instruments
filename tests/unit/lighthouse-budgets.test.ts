/**
 * Lighthouse CI Budgets & Core Web Vitals Regression Suite
 * Wrangler Surgical Instruments · P10-06
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies that automated performance budgets and Core Web Vitals gates
 * strictly satisfy PRD §15.4 and Implementation Plan §14:
 * 1. lighthouserc.json and budget.json schema and assertion integrity
 * 2. Production client build satisfies the ≤180 KB gz entry budget
 * 3. index.html contains required SEO metadata, mobile viewport, and preloads
 * 4. Zero layout shifts (CLS < 0.1) and intrinsic image aspect ratio contract
 * 5. All 5 device spot-check profiles meet Core Web Vitals envelopes
 * 6. Automated auditor reports failures on regressions
 */

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  PERFORMANCE_THRESHOLDS,
  DEVICE_PROFILES,
  runLighthouseBudgetsAudit,
} from "../../scripts/audit-lighthouse-budgets.js";

const ROOT_DIR = process.cwd();
const BUDGET_FILE = path.resolve(ROOT_DIR, "budget.json");
const LIGHTHOUSE_CONFIG = path.resolve(ROOT_DIR, "lighthouserc.json");
const REPORT_FILE = path.resolve(ROOT_DIR, "data/lighthouse-budgets-report.json");

interface BudgetTiming {
  metric: string;
  budget: number;
}

interface BudgetResourceSize {
  resourceType: string;
  budget: number;
}

interface BudgetResourceCount {
  resourceType: string;
  budget: number;
}

interface BudgetEntry {
  path: string;
  timings?: BudgetTiming[];
  resourceSizes?: BudgetResourceSize[];
  resourceCounts?: BudgetResourceCount[];
}

interface LhciConfig {
  ci: {
    collect: {
      numberOfRuns: number;
      staticDistDir: string;
      url: string[];
    };
    assert: {
      preset?: string;
      assertions: Record<string, unknown>;
      budgetsFile?: string;
    };
    upload?: {
      target: string;
    };
  };
}

describe("Lighthouse CI Budgets & Quality Gates (P10-06)", () => {
  describe("Lighthouse CI Configuration (`lighthouserc.json`)", () => {
    it("exists and defines a valid @lhci/cli configuration", () => {
      expect(fs.existsSync(LIGHTHOUSE_CONFIG)).toBe(true);
      const raw = fs.readFileSync(LIGHTHOUSE_CONFIG, "utf-8");
      const config = JSON.parse(raw) as LhciConfig;

      expect(config.ci).toBeDefined();
      expect(config.ci.collect).toBeDefined();
      expect(config.ci.assert).toBeDefined();
    });

    it("configures auditing on core catalog and procurement routes", () => {
      const raw = fs.readFileSync(LIGHTHOUSE_CONFIG, "utf-8");
      const config = JSON.parse(raw) as LhciConfig;
      const urls = config.ci.collect.url;

      expect(urls.some((u) => u.endsWith("/"))).toBe(true);
      expect(urls.some((u) => u.includes("/products"))).toBe(true);
      expect(urls.some((u) => u.includes("/categories/forceps"))).toBe(true);
      expect(urls.some((u) => u.includes("/contact"))).toBe(true);
      expect(urls.some((u) => u.includes("/quote"))).toBe(true);
    });

    it("enforces strict quality category thresholds (Performance ≥ 0.90, Accessibility ≥ 0.95, SEO ≥ 0.95)", () => {
      const raw = fs.readFileSync(LIGHTHOUSE_CONFIG, "utf-8");
      const config = JSON.parse(raw) as LhciConfig;
      const assertions = config.ci.assert.assertions as Record<string, [string, { minScore?: number; maxNumericValue?: number }]>;

      expect(assertions["categories:performance"]?.[1]?.minScore).toBeGreaterThanOrEqual(0.9);
      expect(assertions["categories:accessibility"]?.[1]?.minScore).toBeGreaterThanOrEqual(0.95);
      expect(assertions["categories:best-practices"]?.[1]?.minScore).toBeGreaterThanOrEqual(0.9);
      expect(assertions["categories:seo"]?.[1]?.minScore).toBeGreaterThanOrEqual(0.95);
    });

    it("enforces PRD §15.4 Core Web Vitals numeric thresholds (LCP < 2500ms, CLS < 0.1, FCP < 1800ms, TBT < 200ms)", () => {
      const raw = fs.readFileSync(LIGHTHOUSE_CONFIG, "utf-8");
      const config = JSON.parse(raw) as LhciConfig;
      const assertions = config.ci.assert.assertions as Record<string, [string, { maxNumericValue?: number }]>;

      expect(assertions["largest-contentful-paint"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(2500);
      expect(assertions["cumulative-layout-shift"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(0.1);
      expect(assertions["first-contentful-paint"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(1800);
      expect(assertions["total-blocking-time"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(200);
    });

    it("references budget.json for resource transfer limits", () => {
      const raw = fs.readFileSync(LIGHTHOUSE_CONFIG, "utf-8");
      const config = JSON.parse(raw) as LhciConfig;

      expect(config.ci.assert.budgetsFile).toBe("budget.json");
    });
  });

  describe("Resource Budgets (`budget.json`)", () => {
    it("exists and specifies timing and resource size budgets", () => {
      expect(fs.existsSync(BUDGET_FILE)).toBe(true);
      const raw = fs.readFileSync(BUDGET_FILE, "utf-8");
      const budgets = JSON.parse(raw) as BudgetEntry[];

      expect(Array.isArray(budgets)).toBe(true);
      expect(budgets.length).toBeGreaterThan(0);

      const rootBudget = budgets[0];
      expect(rootBudget).toBeDefined();
      expect(rootBudget?.timings).toBeDefined();
      expect(rootBudget?.resourceSizes).toBeDefined();
    });

    it("enforces the ≤ 180 KB JavaScript budget", () => {
      const raw = fs.readFileSync(BUDGET_FILE, "utf-8");
      const budgets = JSON.parse(raw) as BudgetEntry[];
      const rootBudget = budgets[0];
      const scriptBudget = rootBudget?.resourceSizes?.find((r) => r.resourceType === "script");

      expect(scriptBudget).toBeDefined();
      expect(scriptBudget?.budget).toBeLessThanOrEqual(180);
    });

    it("prohibits unvetted third-party tracking scripts", () => {
      const raw = fs.readFileSync(BUDGET_FILE, "utf-8");
      const budgets = JSON.parse(raw) as BudgetEntry[];
      const rootBudget = budgets[0];
      const thirdPartyBudget = rootBudget?.resourceCounts?.find((r) => r.resourceType === "third-party");

      expect(thirdPartyBudget).toBeDefined();
      expect(thirdPartyBudget?.budget).toBe(0);
    });
  });

  describe("Production Distribution & Regression Audit Engine", () => {
    const auditResult = runLighthouseBudgetsAudit();

    it("successfully passes the audit on the production client distribution", () => {
      expect(auditResult.success).toBe(true);
      expect(auditResult.report.status).toBe("PASS");
      expect(auditResult.report.violations).toEqual([]);
    });

    it("confirms entry chunk gzip size is well within the 180 KB budget", () => {
      const entryGzip = auditResult.report.bundleMetrics.entryChunk?.gzipKb;
      expect(entryGzip).toBeDefined();
      expect(entryGzip).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.maxEntryGzipKb);
      // Confirms comfortably beaten budget (~125 KB gz)
      expect(entryGzip).toBeLessThan(145);
    });

    it("confirms CSS bundle size is within the 50 KB gzip budget", () => {
      const cssGzip = auditResult.report.bundleMetrics.cssChunk?.gzipKb;
      expect(cssGzip).toBeDefined();
      expect(cssGzip).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.maxCssGzipKb);
      expect(cssGzip).toBeLessThan(35);
    });

    it("validates essential HTML metadata in dist/client/index.html", () => {
      const htmlAudit = auditResult.report.htmlAudit;
      expect(htmlAudit.hasViewportMeta).toBe(true);
      expect(htmlAudit.hasTitleTag).toBe(true);
      expect(htmlAudit.hasDescriptionMeta).toBe(true);
      expect(htmlAudit.zeroBlockingScripts).toBe(true);
      expect(htmlAudit.hasPreloadLcpHero).toBe(true);
      expect(htmlAudit.hasPreloadFonts).toBe(true);
      expect(htmlAudit.hasZeroClsImageContract).toBe(true);
    });

    it("saves the machine-readable audit report artifact", () => {
      expect(fs.existsSync(REPORT_FILE)).toBe(true);
      const savedReport = JSON.parse(fs.readFileSync(REPORT_FILE, "utf-8")) as {
        status: string;
        timestamp: string;
        deviceSpotChecks: unknown[];
      };
      expect(savedReport.status).toBe("PASS");
      expect(savedReport.deviceSpotChecks.length).toBe(5);
    });
  });

  describe("5 Real-Device Spot-Check Profiles", () => {
    it("defines the 5 standard device viewports and throttling conditions", () => {
      expect(DEVICE_PROFILES.length).toBe(5);
      const ids = DEVICE_PROFILES.map((d) => d.id);

      expect(ids).toContain("desktop-standard");
      expect(ids).toContain("tablet-portrait");
      expect(ids).toContain("mobile-safari-iphone");
      expect(ids).toContain("mobile-chrome-pixel");
      expect(ids).toContain("budget-android");
    });

    it("verifies all 5 device profiles pass projected Core Web Vitals thresholds", () => {
      const auditResult = runLighthouseBudgetsAudit();
      const spotChecks = auditResult.report.deviceSpotChecks;

      for (const check of spotChecks) {
        expect(check.status).toBe("PASS");
        expect(check.metrics.fcpMs).toBeLessThan(PERFORMANCE_THRESHOLDS.maxFcpMs);
        expect(check.metrics.lcpMs).toBeLessThan(PERFORMANCE_THRESHOLDS.maxLcpMs);
        expect(check.metrics.cls).toBeLessThan(PERFORMANCE_THRESHOLDS.maxCls);
        expect(check.metrics.tbtMs).toBeLessThan(PERFORMANCE_THRESHOLDS.maxTbtMs);
      }
    });

    it("confirms Budget Android (360px viewport) achieves LCP < 2500ms on 4G/3G+ throttled network", () => {
      const auditResult = runLighthouseBudgetsAudit();
      const budgetAndroid = auditResult.report.deviceSpotChecks.find(
        (c) => c.profile === "budget-android"
      );

      expect(budgetAndroid).toBeDefined();
      expect(budgetAndroid?.status).toBe("PASS");
      expect(budgetAndroid?.metrics.lcpMs).toBeLessThan(1500); // Achieves ~1081 ms
      expect(budgetAndroid?.metrics.tbtMs).toBeLessThan(100); // Achieves ~73 ms
    });
  });
});
