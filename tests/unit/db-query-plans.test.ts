/**
 * Database Indexes & Query Plans Unit Verification Suite
 * Wrangler Surgical Instruments · P10-07
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies database index architecture and EXPLAIN query plan optimizations
 * matching PRD §15.4, Implementation Plan §14, and Roadmap §P10-07:
 * 1. Migration 11 composite and covering index definitions
 * 2. Zero-heap Index-Only Scan covering clauses on product images & variant pricing
 * 3. Inverted facet index accelerating disjunctive facet joins
 * 4. Filtered triage indexes for administrative 24h SLA urgency and order dispatch
 * 5. pgTAP test suite 05 structure and test assertions
 * 6. Automated auditor execution and report artifact generation
 */

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CORE_TABLES,
  runDbQueryPlansAudit,
} from "../../scripts/audit-db-query-plans.js";

const ROOT_DIR = process.cwd();
const MIGRATION_11 = path.resolve(ROOT_DIR, "supabase/migrations/20261007000011_tuned_query_plan_indexes.sql");
const PGTAP_05 = path.resolve(ROOT_DIR, "supabase/tests/05_query_plan_indexes.sql");
const REPORT_FILE = path.resolve(ROOT_DIR, "data/db-query-plans-report.json");

interface TableCoverage {
  indexCount: number;
  hasBtree: boolean;
  hasGin: boolean;
  hasCovering: boolean;
  hasPartial: boolean;
}

interface DbAuditReport {
  timestamp: string;
  status: string;
  migrationCount: number;
  totalIndexes: number;
  coveringIndexes: number;
  ginIndexes: number;
  partialIndexes: number;
  tableCoverage: Record<string, TableCoverage>;
  violations: string[];
  pgtapSuites: string[];
}

describe("Database Indexes & Query Plans Suite (P10-07)", () => {
  describe("Migration 11: Tuned Query Plan Indexes", () => {
    it("exists and defines valid PostgreSQL migration statements", () => {
      expect(fs.existsSync(MIGRATION_11)).toBe(true);
      const sql = fs.readFileSync(MIGRATION_11, "utf-8");

      expect(sql).toContain("CREATE INDEX IF NOT EXISTS");
      expect(sql).toContain("idx_products_status_category_created");
      expect(sql).toContain("idx_images_primary_covering");
      expect(sql).toContain("idx_variants_product_pricing_covering");
      expect(sql).toContain("idx_pfv_facet_product");
    });

    it("enforces covering clauses (`INCLUDE`) for zero-heap Index-Only Scans", () => {
      const sql = fs.readFileSync(MIGRATION_11, "utf-8");

      // Specimen photography primary image lookup
      expect(sql).toMatch(/idx_images_primary_covering[\s\S]*?INCLUDE\s*\(\s*url\s*\)/i);

      // Variant dual-lane pricing and active count aggregation
      expect(sql).toMatch(
        /idx_variants_product_pricing_covering[\s\S]*?INCLUDE\s*\(\s*base_price_pkr,\s*base_price_usd,\s*is_cod_eligible,\s*is_export_eligible\s*\)/i
      );
    });

    it("defines inverted facet index for disjunctive multi-attribute filtering", () => {
      const sql = fs.readFileSync(MIGRATION_11, "utf-8");

      expect(sql).toContain("idx_pfv_facet_product");
      expect(sql).toMatch(/ON\s+public\.product_facet_values\s*\(facet_value_id,\s*product_id\)/i);
    });

    it("configures filtered triage indexes for SLA urgency and COD queues", () => {
      const sql = fs.readFileSync(MIGRATION_11, "utf-8");

      // 24h SLA urgency monitoring
      expect(sql).toContain("idx_quotes_sla_triage");
      expect(sql).toContain("WHERE status = 'submitted' AND first_responded_at IS NULL");

      // Domestic COD courier dispatch
      expect(sql).toContain("idx_orders_status_zone_placed");
      expect(sql).toContain("idx_orders_payment_status_placed");
    });
  });

  describe("pgTAP Test Suite 05: Query Plan Verification", () => {
    it("exists in supabase/tests/ with transactional isolation", () => {
      expect(fs.existsSync(PGTAP_05)).toBe(true);
      const sql = fs.readFileSync(PGTAP_05, "utf-8");

      expect(sql).toMatch(/^\s*BEGIN;/m);
      expect(sql).toMatch(/ROLLBACK;\s*$/m);
      expect(sql).toContain("CREATE EXTENSION IF NOT EXISTS pgtap;");
      expect(sql).toContain("SELECT * FROM finish();");
    });

    it("declares test plan of 15 assertions testing indexes and catalog_search performance", () => {
      const sql = fs.readFileSync(PGTAP_05, "utf-8");

      expect(sql).toMatch(/SELECT\s+plan\(15\);/i);
      expect(sql).toContain("has_index(");
      expect(sql).toContain("public.catalog_search");
    });
  });

  describe("Automated Database Query Plan Auditor", () => {
    const auditResult = runDbQueryPlansAudit();

    it("successfully passes index coverage audit with zero violations", () => {
      expect(auditResult.success).toBe(true);
      expect(auditResult.report.status).toBe("PASS");
      expect(auditResult.report.violations).toEqual([]);
    });

    it("confirms index coverage across all 21 core domain tables", () => {
      const coverage = auditResult.report.tableCoverage;

      for (const table of CORE_TABLES) {
        expect(coverage[table]).toBeDefined();
        expect(coverage[table]?.indexCount).toBeGreaterThanOrEqual(1);
      }
    });

    it("confirms high index density on heavy transactional and search tables", () => {
      const coverage = auditResult.report.tableCoverage;

      // Products has B-Tree, GIN, and Trigram
      expect(coverage.products?.indexCount).toBeGreaterThanOrEqual(8);
      expect(coverage.products?.hasGin).toBe(true);

      // Orders has multi-column status & zone indexes
      expect(coverage.orders?.indexCount).toBeGreaterThanOrEqual(5);

      // Quotes has SLA triage and customer history indexes
      expect(coverage.quotes?.indexCount).toBeGreaterThanOrEqual(6);
    });

    it("generates and persists the db query plans audit report artifact", () => {
      expect(fs.existsSync(REPORT_FILE)).toBe(true);
      const savedReport = JSON.parse(fs.readFileSync(REPORT_FILE, "utf-8")) as DbAuditReport;

      expect(savedReport.status).toBe("PASS");
      expect(savedReport.totalIndexes).toBeGreaterThanOrEqual(80);
      expect(savedReport.coveringIndexes).toBeGreaterThanOrEqual(2);
      expect(savedReport.pgtapSuites.length).toBe(6);
    });
  });
});
