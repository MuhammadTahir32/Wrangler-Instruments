/**
 * Production Environments & Deployment Topology Unit Verification Suite
 * Wrangler Surgical Instruments · P11-01
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies multi-tier infrastructure configurations and secrets isolation
 * matching PRD §15.5, Implementation Plan §15-16, and Roadmap §P11-01:
 * 1. wrangler.jsonc staging and production environment topologies and custom routes
 * 2. 11 database migrations sequencing, integrity, and checksum generation
 * 3. Public client vs server-only secret segmentation and fail-fast validation
 * 4. Zero live credential leakage in version control configuration templates
 * 5. Production runbook and automated audit runner execution
 */

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  EXPECTED_MIGRATIONS,
  inspectMigrations,
  runMigrationsHarness,
} from "../../scripts/apply-migrations.js";
import { runProductionEnvAudit } from "../../scripts/verify-production-env.js";
import { getPublicEnv } from "../../src/lib/env.js";
import { getServerEnv } from "../../src/server/env.js";

const ROOT_DIR = process.cwd();
const WRANGLER_CONFIG = path.resolve(ROOT_DIR, "wrangler.jsonc");
const RUNBOOK_DOC = path.resolve(ROOT_DIR, "All docs/PRODUCTION-ENV-RUNBOOK.md");
const REPORT_FILE = path.resolve(ROOT_DIR, "data/production-env-audit-report.json");

interface WranglerParsed {
  name: string;
  compatibility_flags?: string[];
  assets?: { directory: string; binding: string };
  triggers?: { crons: string[] };
  vars?: Record<string, string>;
  env?: {
    staging?: {
      name: string;
      routes?: { pattern: string; zone_name: string }[];
      vars?: Record<string, string>;
    };
    production?: {
      name: string;
      routes?: { pattern: string; zone_name: string }[];
      vars?: Record<string, string>;
    };
  };
}

describe("Production Environments & Deployment Topology (P11-01)", () => {
  describe("Cloudflare Workers Multi-Environment Topology (`wrangler.jsonc`)", () => {
    it("exists and defines valid configuration for dev, staging, and production", () => {
      expect(fs.existsSync(WRANGLER_CONFIG)).toBe(true);
      const raw = fs.readFileSync(WRANGLER_CONFIG, "utf-8");
      const cleanJson = raw.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      const config = JSON.parse(cleanJson) as WranglerParsed;

      expect(config.name).toBe("wrangler-surgical");
      expect(config.compatibility_flags).toContain("nodejs_compat");
      expect(config.assets?.directory).toBe("./dist/client");
      expect(config.triggers?.crons).toContain("* * * * *");
    });

    it("configures dedicated staging environment with custom route and SWR purge mode", () => {
      const raw = fs.readFileSync(WRANGLER_CONFIG, "utf-8");
      const cleanJson = raw.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      const config = JSON.parse(cleanJson) as WranglerParsed;

      const staging = config.env?.staging;
      expect(staging).toBeDefined();
      expect(staging?.name).toBe("wrangler-surgical-staging");
      expect(staging?.vars?.SITE_URL).toBe("https://staging.wranglersurgical.com");
      expect(staging?.vars?.CLOUDFLARE_CACHE_PURGE_MODE).toBe("urls");

      const hasStagingRoute = staging?.routes?.some((r) => r.pattern === "staging.wranglersurgical.com/*");
      expect(hasStagingRoute).toBe(true);
    });

    it("configures high-availability production environment with apex and www domain routes", () => {
      const raw = fs.readFileSync(WRANGLER_CONFIG, "utf-8");
      const cleanJson = raw.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      const config = JSON.parse(cleanJson) as WranglerParsed;

      const prod = config.env?.production;
      expect(prod).toBeDefined();
      expect(prod?.name).toBe("wrangler-surgical-prod");
      expect(prod?.vars?.SITE_URL).toBe("https://wranglersurgical.com");
      expect(prod?.vars?.CLOUDFLARE_CACHE_PURGE_MODE).toBe("auto");

      const hasApex = prod?.routes?.some((r) => r.pattern === "wranglersurgical.com/*");
      const hasWww = prod?.routes?.some((r) => r.pattern === "www.wranglersurgical.com/*");
      expect(hasApex).toBe(true);
      expect(hasWww).toBe(true);
    });
  });

  describe("Database Migration Chain & Sequencing", () => {
    it("discovers all 11 database migrations in exact deterministic alphanumeric sequence", () => {
      const { manifest, errors, total } = inspectMigrations();

      expect(total).toBe(11);
      expect(errors).toEqual([]);
      expect(manifest.length).toBe(11);

      for (let i = 0; i < EXPECTED_MIGRATIONS.length; i++) {
        expect(manifest[i]?.fileName).toBe(EXPECTED_MIGRATIONS[i]);
        expect(manifest[i]?.sequence).toBe(i + 1);
        expect(manifest[i]?.checksum.length).toBeGreaterThanOrEqual(16);
      }
    });

    it("confirms dry-run migration harness succeeds with zero errors", () => {
      const result = runMigrationsHarness({ dryRun: true, targetEnv: "staging" });
      expect(result.success).toBe(true);
      expect(result.errors).toEqual([]);
    });
  });

  describe("Public Client vs Server-Only Secrets Runtime Contracts", () => {
    it("safely resolves public client variables with getPublicEnv()", () => {
      const env = getPublicEnv();

      expect(env.PUBLIC_SUPABASE_URL).toBeDefined();
      expect(env.PUBLIC_SUPABASE_ANON_KEY).toBeDefined();
      expect(env.PUBLIC_SITE_URL).toBeDefined();
      expect(env.PUBLIC_ENVIRONMENT).toBeDefined();
    });

    it("fails fast with descriptive diagnostic error if server secrets are missing", () => {
      // Missing SUPABASE_SERVICE_ROLE_KEY throws an error
      expect(() => {
        getServerEnv({
          PUBLIC_SUPABASE_URL: "https://mock.supabase.co",
          PUBLIC_SUPABASE_ANON_KEY: "mock-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: "", // Blank service role key
        });
      }).toThrow(/FATAL CONFIG ERROR/i);
    });

    it("successfully validates server secrets when required credentials are provided", () => {
      const serverEnv = getServerEnv({
        PUBLIC_SUPABASE_URL: "https://prod-project.supabase.co",
        PUBLIC_SUPABASE_ANON_KEY: "prod-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "prod-service-role-secret-key-12345",
        SESSION_SECRET: "cryptographic-session-secret-32-bytes-long",
        ENVIRONMENT: "production",
        SITE_URL: "https://wranglersurgical.com",
      });

      expect(serverEnv.ENVIRONMENT).toBe("production");
      expect(serverEnv.SITE_URL).toBe("https://wranglersurgical.com");
      expect(serverEnv.SUPABASE_SERVICE_ROLE_KEY).toBe("prod-service-role-secret-key-12345");
      expect(serverEnv.SESSION_SECRET).toBe("cryptographic-session-secret-32-bytes-long");
    });

    it("rejects insecure default SESSION_SECRET in production environment (AUDIT-10)", () => {
      expect(() => {
        getServerEnv({
          PUBLIC_SUPABASE_URL: "https://prod-project.supabase.co",
          PUBLIC_SUPABASE_ANON_KEY: "prod-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: "prod-service-role-secret-key-12345",
          SESSION_SECRET: "dev-session-secret-at-least-16-chars", // Insecure default
          ENVIRONMENT: "production",
          SITE_URL: "https://wranglersurgical.com",
        });
      }).toThrow(/Insecure default SESSION_SECRET cannot be used in production/i);
    });

    it("rejects missing SESSION_SECRET when ENVIRONMENT is production (AUDIT-10)", () => {
      expect(() => {
        getServerEnv({
          PUBLIC_SUPABASE_URL: "https://prod-project.supabase.co",
          PUBLIC_SUPABASE_ANON_KEY: "prod-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: "prod-service-role-secret-key-12345",
          ENVIRONMENT: "production", // SESSION_SECRET omitted, would otherwise fallback to insecure default
          SITE_URL: "https://wranglersurgical.com",
        });
      }).toThrow(/Insecure default SESSION_SECRET cannot be used in production/i);
    });

    it("rejects insecure default SESSION_SECRET in staging environment (AUDIT-10)", () => {
      expect(() => {
        getServerEnv({
          PUBLIC_SUPABASE_URL: "https://staging.supabase.co",
          PUBLIC_SUPABASE_ANON_KEY: "staging-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: "staging-service-role-secret-key-12345",
          SESSION_SECRET: "dev-session-secret-at-least-16-chars",
          ENVIRONMENT: "staging",
          SITE_URL: "https://staging.wranglersurgical.com",
        });
      }).toThrow(/Insecure default SESSION_SECRET cannot be used in production or staging/i);
    });

    it("accepts dev default SESSION_SECRET when ENVIRONMENT is development (AUDIT-10)", () => {
      const devEnv = getServerEnv({
        PUBLIC_SUPABASE_URL: "https://dev.supabase.co",
        PUBLIC_SUPABASE_ANON_KEY: "dev-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "dev-service-role-secret-key-12345",
        ENVIRONMENT: "development",
      });

      expect(devEnv.ENVIRONMENT).toBe("development");
      expect(devEnv.SESSION_SECRET).toBe("dev-session-secret-at-least-16-chars");
    });
  });

  describe("Production Environment & Secrets Auditor Execution", () => {
    const auditResult = runProductionEnvAudit();

    it("successfully passes the automated production environments audit", () => {
      expect(auditResult.success).toBe(true);
      expect(auditResult.report.status).toBe("PASS");
      expect(auditResult.report.violations).toEqual([]);
    });

    it("confirms server secrets are documented in .dev.vars.example with zero live key leaks", () => {
      const secretsAudit = auditResult.report.secretsAudit;
      expect(secretsAudit.hasEnvExample).toBe(true);
      expect(secretsAudit.hasDevVarsExample).toBe(true);
      expect(secretsAudit.serverSecretsDocumented).toBe(true);
    });

    it("verifies production deployment runbook documentation exists", () => {
      expect(fs.existsSync(RUNBOOK_DOC)).toBe(true);
      const runbook = fs.readFileSync(RUNBOOK_DOC, "utf-8");

      expect(runbook).toContain("Production Environments & Deployment Runbook");
      expect(runbook).toContain("wrangler secret put SUPABASE_SERVICE_ROLE_KEY");
      expect(runbook).toContain("Instant Cloudflare Worker Rollback");
    });

    it("generates and persists the production environment audit report artifact", () => {
      expect(fs.existsSync(REPORT_FILE)).toBe(true);
      const savedReport = JSON.parse(fs.readFileSync(REPORT_FILE, "utf-8")) as {
        status: string;
        timestamp: string;
        environments: Record<string, unknown>;
      };

      expect(savedReport.status).toBe("PASS");
      expect(savedReport.environments.production).toBeDefined();
      expect(savedReport.environments.staging).toBeDefined();
    });
  });
});
