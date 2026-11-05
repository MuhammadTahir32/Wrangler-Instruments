import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type {
  StaffMember,
  Role,
  CustomAccessTokenClaims,
} from "@/types/database";

describe("RBAC Roles, Permissions & Custom Access Token Hook Modeling", () => {
  it("models roles with hierarchy descriptions", () => {
    const ownerRole: Role = {
      id: "role-owner-01",
      name: "owner",
      description: "Super Administrator with complete organizational, financial, and access authority",
      is_system_role: true,
      created_at: new Date().toISOString(),
    };

    expect(ownerRole.name).toBe("owner");
    expect(ownerRole.is_system_role).toBe(true);
  });

  it("verifies wildcard permission evaluation for owner role", () => {
    const ownerPermissions = ["*", "orders.read", "orders.write"];
    const salesPermissions = ["orders.read", "orders.write", "quotes.read", "quotes.write"];

    const checkPermission = (perms: string[], required: string): boolean => {
      return perms.includes("*") || perms.includes(required);
    };

    expect(checkPermission(ownerPermissions, "settings.write")).toBe(true);
    expect(checkPermission(ownerPermissions, "staff.write")).toBe(true);
    expect(checkPermission(salesPermissions, "orders.write")).toBe(true);
    expect(checkPermission(salesPermissions, "settings.write")).toBe(false);
  });

  it("models custom access token claims for JWT injection", () => {
    const staffClaims: CustomAccessTokenClaims = {
      app_role: "sales",
      permissions: ["orders.read", "orders.write", "quotes.read", "quotes.write"],
      is_staff: true,
    };

    const customerClaims: CustomAccessTokenClaims = {
      app_role: "customer",
      permissions: [],
      is_staff: false,
    };

    expect(staffClaims.is_staff).toBe(true);
    expect(staffClaims.app_role).toBe("sales");
    expect(customerClaims.is_staff).toBe(false);
    expect(customerClaims.app_role).toBe("customer");
  });

  it("models active staff member with MFA enforcement requirements", () => {
    const staff: StaffMember = {
      id: "user-uuid-tariq",
      role_id: "role-admin-01",
      email: "tariq.admin@wranglersurgical.com",
      full_name: "Tariq Mahmood",
      is_active: true,
      mfa_enforced: true,
      invited_by: "user-uuid-owner",
      last_login_at: "2026-10-07T08:00:00Z",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(staff.is_active).toBe(true);
    expect(staff.mfa_enforced).toBe(true);
    expect(staff.email).toMatch(/@wranglersurgical\.com$/);
  });

  describe("SEC-01 Privilege Escalation & bootstrap_owner Invariants (CWE-269 / CWE-426)", () => {
    const migrationPath = path.resolve(
      process.cwd(),
      "supabase/migrations/20261007000006_auth_roles_permissions.sql"
    );
    const sqlContent = fs.readFileSync(migrationPath, "utf-8");

    it("enforces SEC-01: revokes execution of bootstrap_owner from PUBLIC, anon, and authenticated", () => {
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM PUBLIC;");
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM anon;");
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM authenticated;");
    });

    it("enforces SEC-01: restricts bootstrap_owner execution strictly to service_role", () => {
      expect(sqlContent).toContain("GRANT EXECUTE ON FUNCTION public.bootstrap_owner(TEXT, UUID) TO service_role;");
    });

    it("enforces SEC-01: implements unseeded staff roster guard condition", () => {
      expect(sqlContent).toContain("IF EXISTS (SELECT 1 FROM public.staff_members) THEN");
      expect(sqlContent).toContain("RAISE EXCEPTION 'Privilege escalation blocked: Staff roster is already seeded");
    });

    it("enforces SEC-01: pins search_path to public, pg_temp to prevent CWE-426 search path hijacking", () => {
      expect(sqlContent).toMatch(/CREATE OR REPLACE FUNCTION public\.bootstrap_owner[\s\S]*?SET search_path = public, pg_temp/);
    });
  });

  describe("VULN-07 Access Token Hook Execution Hardening & Revocation (CWE-284 / CWE-269 / CWE-426)", () => {
    const migrationPath = path.resolve(
      process.cwd(),
      "supabase/migrations/20261007000006_auth_roles_permissions.sql"
    );
    const sqlContent = fs.readFileSync(migrationPath, "utf-8");

    it("enforces VULN-07: revokes execution of custom_access_token_hook from PUBLIC, anon, and authenticated", () => {
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM PUBLIC;");
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM anon;");
      expect(sqlContent).toContain("REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM authenticated;");
    });

    it("enforces VULN-07: restricts custom_access_token_hook execution strictly to supabase_auth_admin and service_role", () => {
      expect(sqlContent).toContain("GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO service_role;");
      expect(sqlContent).toContain("GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;");
    });

    it("enforces VULN-07: marks custom_access_token_hook as SECURITY DEFINER and pins search_path to public, pg_temp", () => {
      expect(sqlContent).toMatch(
        /CREATE OR REPLACE FUNCTION public\.custom_access_token_hook[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = public, pg_temp/
      );
    });
  });
});
