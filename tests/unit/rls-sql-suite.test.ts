import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Database RLS & pgTAP Test Suites (P3-09 Release Gate)", () => {
  const testsDir = path.resolve(process.cwd(), "supabase/tests");
  const testFiles = fs.readdirSync(testsDir).filter((file) => file.endsWith(".sql"));

  it("discovers all 6 mandatory pgTAP test suites", () => {
    const expectedSuites = [
      "00_rls_smoke.sql",
      "01_anon_limits.sql",
      "02_cross_customer_isolation.sql",
      "03_role_limits.sql",
      "04_business_invariants.sql",
      "05_query_plan_indexes.sql",
    ];

    expect(testFiles).toEqual(expect.arrayContaining(expectedSuites));
    expect(testFiles.length).toBeGreaterThanOrEqual(6);
  });

  testFiles.forEach((file) => {
    describe(`pgTAP Suite: ${file}`, () => {
      const filePath = path.join(testsDir, file);
      const content = fs.readFileSync(filePath, "utf-8");

      it("enforces transactional safety with BEGIN and ROLLBACK", () => {
        expect(content).toMatch(/^\s*BEGIN;/m);
        expect(content).toMatch(/ROLLBACK;\s*$/m);
      });

      it("loads pgtap extension and declares test plan and finish", () => {
        expect(content).toContain("CREATE EXTENSION IF NOT EXISTS pgtap;");
        expect(content).toMatch(/SELECT plan\(\d+\);/);
        expect(content).toContain("SELECT * FROM finish();");
      });
    });
  });

  describe("01_anon_limits.sql coverage", () => {
    const content = fs.readFileSync(path.join(testsDir, "01_anon_limits.sql"), "utf-8");

    it("verifies public read permissions on active catalog", () => {
      expect(content).toContain("SET LOCAL ROLE anon;");
      expect(content).toContain("products WHERE status = 'active'");
      expect(content).toContain("categories WHERE is_active = true");
    });

    it("verifies anonymous cannot insert directly into orders or quotes", () => {
      expect(content).toContain("INSERT INTO public.orders");
      expect(content).toContain("INSERT INTO public.quotes");
      expect(content).toContain("'42501'"); // insufficient_privilege
    });

    it("verifies zero anonymous access to internal inventory and settings", () => {
      expect(content).toContain("SELECT * FROM public.inventory_levels");
      expect(content).toContain("SELECT * FROM public.inventory_movements");
      expect(content).toContain("SELECT * FROM public.store_settings");
    });

    it("verifies anonymous execution of bootstrap_owner is strictly blocked (SEC-01)", () => {
      expect(content).toContain("public.bootstrap_owner");
      expect(content).toContain("'42501'");
    });

    it("verifies anonymous execution of transition_order & transition_quote is strictly blocked (SEC-02)", () => {
      expect(content).toContain("public.transition_order");
      expect(content).toContain("public.transition_quote");
      expect(content).toContain("'42501'");
    });

    it("verifies anonymous execution of adjust_stock is strictly blocked (SEC-03)", () => {
      expect(content).toContain("public.adjust_stock");
      expect(content).toContain("'42501'");
    });

    it("verifies anonymous cannot dump quotes or magic tokens via v_quote_magic_status (SEC-06)", () => {
      expect(content).toContain("SELECT * FROM public.v_quote_magic_status");
      expect(content).toContain("Anonymous users cannot enumerate quotes or magic tokens via v_quote_magic_status");
    });

    it("verifies anonymous cannot directly execute place_cod_order or submit_quote (SEC-08)", () => {
      expect(content).toContain("public.place_cod_order");
      expect(content).toContain("public.submit_quote");
      expect(content).toContain("Anonymous users cannot execute place_cod_order function directly");
      expect(content).toContain("Anonymous users cannot execute submit_quote function directly");
    });

    it("verifies anonymous cannot directly execute custom_access_token_hook (VULN-07)", () => {
      expect(content).toContain("public.custom_access_token_hook");
      expect(content).toContain("Anonymous users cannot execute custom_access_token_hook function directly");
      expect(content).toContain("'42501'");
    });
  });

  describe("02_cross_customer_isolation.sql coverage", () => {
    const content = fs.readFileSync(path.join(testsDir, "02_cross_customer_isolation.sql"), "utf-8");

    it("verifies customer cannot see other customers' profiles or addresses", () => {
      expect(content).toContain("public.profiles WHERE id = ''22222222-2222-2222-2222-222222222222''");
      expect(content).toContain("public.addresses WHERE customer_id = ''22222222-2222-2222-2222-222222222222''");
    });

    it("verifies customer cannot see other customers' orders or quotes", () => {
      expect(content).toContain("public.orders WHERE id = ''eb000000-0000-0000-0000-000000000002''");
      expect(content).toContain("public.quotes WHERE id = ''qb000000-0000-0000-0000-000000000002''");
    });

    it("verifies internal notes on quotes are hidden from customers", () => {
      expect(content).toContain("is_internal_note = true");
    });

    it("verifies customer cannot update other customers' profiles", () => {
      expect(content).toContain("UPDATE public.profiles SET full_name = 'Attacker'");
    });

    it("verifies customer self-registration insert and isolation (AUDIT-03)", () => {
      expect(content).toContain("Customer A can self-register their own customer record (AUDIT-03)");
      expect(content).toContain("Customer A cannot insert a customer record for Customer B (RLS check violation)");
      expect(content).toContain("Customer A can update their own customer record (AUDIT-03)");
      expect(content).toContain("Executing update on Customer B customer record completes without error due to RLS filter");
    });

    it("verifies BOLA / IDOR protection on place_cod_order and submit_quote (AUDIT-06)", () => {
      expect(content).toContain("Customer A cannot place an order specifying Customer B customer_id (AUDIT-06)");
      expect(content).toContain("Customer A cannot submit a quote specifying Customer B customer_id (AUDIT-06)");
    });
  });

  describe("03_role_limits.sql coverage", () => {
    const content = fs.readFileSync(path.join(testsDir, "03_role_limits.sql"), "utf-8");

    it("verifies sales role boundary (cannot edit settings or catalog)", () => {
      expect(content).toContain("public.has_permission('orders.read', '33333333-3333-3333-3333-333333333333'::UUID)");
      expect(content).toContain("public.has_permission('settings.write', '33333333-3333-3333-3333-333333333333'::UUID)");
    });

    it("verifies catalog manager boundary (cannot view orders or quotes)", () => {
      expect(content).toContain("public.has_permission('catalog.write', '44444444-4444-4444-4444-444444444444'::UUID)");
      expect(content).toContain("public.has_permission('orders.read', '44444444-4444-4444-4444-444444444444'::UUID)");
      expect(content).toContain("public.has_permission('quotes.read', '44444444-4444-4444-4444-444444444444'::UUID)");
    });

    it("verifies viewer boundary (read-only, write rejected)", () => {
      expect(content).toContain("public.has_permission('catalog.read', '55555555-5555-5555-5555-555555555555'::UUID)");
      expect(content).toContain("public.has_permission('catalog.write', '55555555-5555-5555-5555-555555555555'::UUID)");
      expect(content).toContain("public.has_permission('orders.write', '55555555-5555-5555-5555-555555555555'::UUID)");
    });

    it("verifies state transition permissions for sales, catalog_manager, and viewer (SEC-02)", () => {
      expect(content).toContain("public.has_permission('orders.transition', '33333333-3333-3333-3333-333333333333'::UUID)");
      expect(content).toContain("public.has_permission('quotes.transition', '33333333-3333-3333-3333-333333333333'::UUID)");
      expect(content).toContain("public.has_permission('orders.transition', '44444444-4444-4444-4444-444444444444'::UUID)");
      expect(content).toContain("public.has_permission('quotes.transition', '55555555-5555-5555-5555-555555555555'::UUID)");
    });

    it("verifies inventory.adjust permissions for catalog_manager, sales, and viewer (SEC-03)", () => {
      expect(content).toContain("public.has_permission('inventory.adjust', '44444444-4444-4444-4444-444444444444'::UUID)");
      expect(content).toContain("public.has_permission('inventory.adjust', '33333333-3333-3333-3333-333333333333'::UUID)");
      expect(content).toContain("public.has_permission('inventory.adjust', '55555555-5555-5555-5555-555555555555'::UUID)");
    });

    it("verifies owner wildcard grants all permissions", () => {
      expect(content).toContain("public.has_permission('any_custom_permission.manage', '66666666-6666-6666-6666-666666666666'::UUID)");
    });
  });

  describe("04_business_invariants.sql coverage", () => {
    const content = fs.readFileSync(path.join(testsDir, "04_business_invariants.sql"), "utf-8");

    it("verifies inventory non-negative and allocated within on-hand constraints", () => {
      expect(content).toContain("allocated_quantity greater than on_hand_quantity");
      expect(content).toContain("on_hand_quantity cannot be negative");
      expect(content).toContain("allocated_quantity cannot be negative");
      expect(content).toContain("'23514'"); // check_violation
    });

    it("verifies order financial totals and item quantity constraints", () => {
      expect(content).toContain("Order total_amount cannot be negative");
      expect(content).toContain("Order subtotal_amount cannot be negative");
      expect(content).toContain("Order item quantity must be greater than zero");
      expect(content).toContain("Order item unit_price cannot be negative");
    });

    it("verifies idempotency key and token hash uniqueness constraints", () => {
      expect(content).toContain("Duplicate order idempotency_key");
      expect(content).toContain("Duplicate email outbox idempotency_key");
      expect(content).toContain("Duplicate quote magic_token_hash");
      expect(content).toContain("'23505'"); // unique_violation
    });

    it("verifies multi-warehouse isolated inventory allocation (AUDIT-07)", () => {
      expect(content).toContain("Multi-warehouse isolated inventory allocation succeeds without cross-location constraint violation (AUDIT-07)");
    });
  });

  describe("SEC-06: v_quote_magic_status Security Invoker & Token Protection", () => {
    const migrationFile = path.resolve(process.cwd(), "supabase/migrations/20261007000007_rls_policies_and_views.sql");
    const fullSchemaFile = path.resolve(process.cwd(), "supabase/full_schema_01_to_09.sql");
    const allInOneFile = path.resolve(process.cwd(), "supabase/full_setup_all_in_one.sql");

    const migrationContent = fs.readFileSync(migrationFile, "utf-8");
    const fullSchemaContent = fs.readFileSync(fullSchemaFile, "utf-8");
    const allInOneContent = fs.readFileSync(allInOneFile, "utf-8");

    it("enforces WITH (security_invoker = true) across migration and schema bundles", () => {
      expect(migrationContent).toMatch(
        /CREATE OR REPLACE VIEW public\.v_quote_magic_status\s+WITH\s*\(\s*security_invoker\s*=\s*true\s*\)\s+AS/i
      );
      expect(fullSchemaContent).toMatch(
        /CREATE OR REPLACE VIEW public\.v_quote_magic_status\s+WITH\s*\(\s*security_invoker\s*=\s*true\s*\)\s+AS/i
      );
      expect(allInOneContent).toMatch(
        /CREATE OR REPLACE VIEW public\.v_quote_magic_status\s+WITH\s*\(\s*security_invoker\s*=\s*true\s*\)\s+AS/i
      );
    });

    it("strips magic_token_hash from public view column selection to prevent enumeration (CWE-200)", () => {
      const viewMatch = migrationContent.match(
        /CREATE OR REPLACE VIEW public\.v_quote_magic_status[\s\S]*?FROM public\.quotes/i
      );
      expect(viewMatch).toBeDefined();
      expect(viewMatch?.[0]).not.toContain("magic_token_hash");
    });
  });

  describe("SEC-08: Revoke anon execution on place_cod_order & submit_quote (CWE-306)", () => {
    const migrationFile = path.resolve(process.cwd(), "supabase/migrations/20261007000009_business_functions.sql");
    const fullSchemaFile = path.resolve(process.cwd(), "supabase/full_schema_01_to_09.sql");
    const allInOneFile = path.resolve(process.cwd(), "supabase/full_setup_all_in_one.sql");

    const migrationContent = fs.readFileSync(migrationFile, "utf-8");
    const fullSchemaContent = fs.readFileSync(fullSchemaFile, "utf-8");
    const allInOneContent = fs.readFileSync(allInOneFile, "utf-8");

    it("revokes execute on place_cod_order from PUBLIC and anon; grants to service_role", () => {
      [migrationContent, fullSchemaContent, allInOneContent].forEach((sql) => {
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM PUBLIC;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM anon;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO authenticated;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO service_role;");
      });
    });

    it("revokes execute on submit_quote from PUBLIC and anon; grants to service_role", () => {
      [migrationContent, fullSchemaContent, allInOneContent].forEach((sql) => {
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM PUBLIC;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM anon;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO authenticated;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO service_role;");
      });
    });
  });

  describe("SEC-09: Enforce SET search_path = public, pg_temp on all SECURITY DEFINER functions (CWE-426)", () => {
    const migration06 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261007000006_auth_roles_permissions.sql"), "utf-8");
    const migration09 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261007000009_business_functions.sql"), "utf-8");
    const fullSchemaContent = fs.readFileSync(path.resolve(process.cwd(), "supabase/full_schema_01_to_09.sql"), "utf-8");
    const allInOneContent = fs.readFileSync(path.resolve(process.cwd(), "supabase/full_setup_all_in_one.sql"), "utf-8");

    const expectedFunctionsIn06 = [
      "is_staff",
      "has_permission",
      "bootstrap_owner",
      "custom_access_token_hook",
    ];

    const expectedFunctionsIn09 = [
      "catalog_search",
      "place_cod_order",
      "submit_quote",
      "transition_order",
      "transition_quote",
      "adjust_stock",
    ];

    const allExpectedFunctions = [...expectedFunctionsIn06, ...expectedFunctionsIn09];

    it("verifies all SECURITY DEFINER functions in migration 06 pin search_path", () => {
      expectedFunctionsIn06.forEach((fnName) => {
        const regex = new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+public\\.${fnName}\\([\\s\\S]*?\\)[\\s\\S]*?SET\\s+search_path\\s*=\\s*public,\\s*pg_temp`, "i");
        expect(migration06).toMatch(regex);
      });
    });

    it("verifies all SECURITY DEFINER functions in migration 09 pin search_path", () => {
      expectedFunctionsIn09.forEach((fnName) => {
        const regex = new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+public\\.${fnName}\\([\\s\\S]*?\\)[\\s\\S]*?SET\\s+search_path\\s*=\\s*public,\\s*pg_temp`, "i");
        expect(migration09).toMatch(regex);
      });
    });

    it("verifies all 10 SECURITY DEFINER functions in full_schema_01_to_09 pin search_path", () => {
      allExpectedFunctions.forEach((fnName) => {
        const regex = new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+public\\.${fnName}\\([\\s\\S]*?\\)[\\s\\S]*?SET\\s+search_path\\s*=\\s*public,\\s*pg_temp`, "i");
        expect(fullSchemaContent).toMatch(regex);
      });
    });

    it("verifies all 10 SECURITY DEFINER functions in full_setup_all_in_one pin search_path", () => {
      allExpectedFunctions.forEach((fnName) => {
        const regex = new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+public\\.${fnName}\\([\\s\\S]*?\\)[\\s\\S]*?SET\\s+search_path\\s*=\\s*public,\\s*pg_temp`, "i");
        expect(allInOneContent).toMatch(regex);
      });
    });
  });

  describe("AUDIT-03: Customer Self-Registration & Isolation RLS Policies", () => {
    const migrationFile = path.resolve(process.cwd(), "supabase/migrations/20261007000007_rls_policies_and_views.sql");
    const fullSchemaFile = path.resolve(process.cwd(), "supabase/full_schema_01_to_09.sql");
    const allInOneFile = path.resolve(process.cwd(), "supabase/full_setup_all_in_one.sql");

    const migrationContent = fs.readFileSync(migrationFile, "utf-8");
    const fullSchemaContent = fs.readFileSync(fullSchemaFile, "utf-8");
    const allInOneContent = fs.readFileSync(allInOneFile, "utf-8");

    it("enforces Users insert own profile policy across migration and schema bundles", () => {
      [migrationContent, fullSchemaContent, allInOneContent].forEach((sql) => {
        expect(sql).toContain('CREATE POLICY "Users insert own profile" ON public.profiles');
        expect(sql).toContain("FOR INSERT WITH CHECK (id = auth.uid());");
      });
    });

    it("enforces Customers insert own record policy across migration and schema bundles", () => {
      [migrationContent, fullSchemaContent, allInOneContent].forEach((sql) => {
        expect(sql).toContain('CREATE POLICY "Customers insert own record" ON public.customers');
        expect(sql).toContain("FOR INSERT WITH CHECK (profile_id = auth.uid());");
      });
    });

    it("enforces Customers update own record policy across migration and schema bundles", () => {
      [migrationContent, fullSchemaContent, allInOneContent].forEach((sql) => {
        expect(sql).toContain('CREATE POLICY "Customers update own record" ON public.customers');
        expect(sql).toContain("FOR UPDATE USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());");
      });
    });
  });
});
