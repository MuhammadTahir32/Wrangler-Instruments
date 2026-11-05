-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 06: AUTH, ROLES & PERMISSIONS
-- Task: P3-06 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- RBAC Roles · Granular Permissions · Staff Members · Custom Access Token Hook
-- ====================================================================

-- 1. TABLE: ROLES
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,                       -- 'owner', 'admin', 'sales', 'catalog_manager', 'content_editor', 'viewer'
  description TEXT NOT NULL,
  is_system_role BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TABLE: ROLE_PERMISSIONS (Granular module.action strings)
CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission TEXT NOT NULL,                        -- e.g., 'orders.read', 'orders.write', 'catalog.publish'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_role_permission UNIQUE (role_id, permission)
);

-- 3. TABLE: STAFF_MEMBERS (Active internal personnel linked to auth.users)
CREATE TABLE IF NOT EXISTS public.staff_members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  mfa_enforced BOOLEAN NOT NULL DEFAULT false,
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_staff_members_updated_at
  BEFORE UPDATE ON public.staff_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. SEED DEFAULT ROLES & GRANULAR PERMISSIONS
INSERT INTO public.roles (name, description, is_system_role)
VALUES
  ('owner', 'Super Administrator with complete organizational, financial, and access authority', true),
  ('admin', 'Operational Administrator managing all catalog, sales, inventory, and staff operations', true),
  ('sales', 'Sales Specialist managing international export RFQs, pricing, and domestic order confirmations', true),
  ('catalog_manager', 'Catalog Manager maintaining surgical instruments, taxonomy, variants, and certifications', true),
  ('content_editor', 'Content Editor maintaining articles, marketing pages, and dynamic site blocks', true),
  ('viewer', 'Auditor with read-only access to catalogs, orders, and reporting analytics', true)
ON CONFLICT (name) DO NOTHING;

-- Seed Granular Permissions per Role
DO $$
DECLARE
  role_owner_id UUID;
  role_admin_id UUID;
  role_sales_id UUID;
  role_catalog_id UUID;
  role_content_id UUID;
  role_viewer_id UUID;
BEGIN
  SELECT id INTO role_owner_id FROM public.roles WHERE name = 'owner';
  SELECT id INTO role_admin_id FROM public.roles WHERE name = 'admin';
  SELECT id INTO role_sales_id FROM public.roles WHERE name = 'sales';
  SELECT id INTO role_catalog_id FROM public.roles WHERE name = 'catalog_manager';
  SELECT id INTO role_content_id FROM public.roles WHERE name = 'content_editor';
  SELECT id INTO role_viewer_id FROM public.roles WHERE name = 'viewer';

  -- Permissions for OWNER (All permissions)
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_owner_id, '*'),
    (role_owner_id, 'orders.read'), (role_owner_id, 'orders.write'), (role_owner_id, 'orders.transition'),
    (role_owner_id, 'quotes.read'), (role_owner_id, 'quotes.write'), (role_owner_id, 'quotes.price'), (role_owner_id, 'quotes.transition'),
    (role_owner_id, 'catalog.read'), (role_owner_id, 'catalog.write'), (role_owner_id, 'catalog.publish'),
    (role_owner_id, 'inventory.read'), (role_owner_id, 'inventory.adjust'),
    (role_owner_id, 'customers.read'), (role_owner_id, 'customers.write'),
    (role_owner_id, 'content.read'), (role_owner_id, 'content.write'),
    (role_owner_id, 'settings.read'), (role_owner_id, 'settings.write'),
    (role_owner_id, 'staff.read'), (role_owner_id, 'staff.write'),
    (role_owner_id, 'audit.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for ADMIN
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_admin_id, 'orders.read'), (role_admin_id, 'orders.write'), (role_admin_id, 'orders.transition'),
    (role_admin_id, 'quotes.read'), (role_admin_id, 'quotes.write'), (role_admin_id, 'quotes.price'), (role_admin_id, 'quotes.transition'),
    (role_admin_id, 'catalog.read'), (role_admin_id, 'catalog.write'), (role_admin_id, 'catalog.publish'),
    (role_admin_id, 'inventory.read'), (role_admin_id, 'inventory.adjust'),
    (role_admin_id, 'customers.read'), (role_admin_id, 'customers.write'),
    (role_admin_id, 'content.read'), (role_admin_id, 'content.write'),
    (role_admin_id, 'settings.read'), (role_admin_id, 'staff.read'), (role_admin_id, 'staff.write'),
    (role_admin_id, 'audit.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for SALES
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_sales_id, 'orders.read'), (role_sales_id, 'orders.write'), (role_sales_id, 'orders.transition'),
    (role_sales_id, 'quotes.read'), (role_sales_id, 'quotes.write'), (role_sales_id, 'quotes.price'), (role_sales_id, 'quotes.transition'),
    (role_sales_id, 'catalog.read'),
    (role_sales_id, 'inventory.read'),
    (role_sales_id, 'customers.read'), (role_sales_id, 'customers.write')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for CATALOG MANAGER
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_catalog_id, 'catalog.read'), (role_catalog_id, 'catalog.write'), (role_catalog_id, 'catalog.publish'),
    (role_catalog_id, 'inventory.read'), (role_catalog_id, 'inventory.adjust')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for CONTENT EDITOR
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_content_id, 'content.read'), (role_content_id, 'content.write'),
    (role_content_id, 'catalog.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for VIEWER
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_viewer_id, 'catalog.read'),
    (role_viewer_id, 'orders.read'),
    (role_viewer_id, 'quotes.read'),
    (role_viewer_id, 'inventory.read'),
    (role_viewer_id, 'content.read')
  ON CONFLICT (role_id, permission) DO NOTHING;
END $$;

-- 5. SECURITY HELPER FUNCTIONS (Used in RLS Policies & Stored Procedures; Hardened SEC-09 / CWE-426)
CREATE OR REPLACE FUNCTION public.is_staff(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
BEGIN
  IF user_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.staff_members
    WHERE id = user_id AND is_active = true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.has_permission(required_permission TEXT, user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  staff_role_id UUID;
BEGIN
  IF user_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT role_id INTO staff_role_id
  FROM public.staff_members
  WHERE id = user_id AND is_active = true;

  IF staff_role_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.role_permissions
    WHERE role_id = staff_role_id
      AND (permission = '*' OR permission = required_permission)
  );
END;
$$;

-- 6. SUPABASE CUSTOM ACCESS TOKEN (JWT) HOOK (Hardened: VULN-07 / CWE-284 / CWE-426)
-- Injects app_role and permissions directly into the Supabase JWT claims
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  claims JSONB;
  user_id UUID;
  staff_rec RECORD;
  permissions_list JSONB;
BEGIN
  claims := event->'claims';
  user_id := (event->>'user_id')::UUID;

  SELECT s.role_id, r.name AS role_name, s.mfa_enforced
  INTO staff_rec
  FROM public.staff_members s
  JOIN public.roles r ON r.id = s.role_id
  WHERE s.id = user_id AND s.is_active = true;

  IF FOUND THEN
    SELECT jsonb_agg(permission)
    INTO permissions_list
    FROM public.role_permissions
    WHERE role_id = staff_rec.role_id;

    claims := jsonb_set(claims, '{app_role}', to_jsonb(staff_rec.role_name));
    claims := jsonb_set(claims, '{permissions}', coalesce(permissions_list, '[]'::jsonb));
    claims := jsonb_set(claims, '{is_staff}', 'true'::jsonb);
  ELSE
    claims := jsonb_set(claims, '{app_role}', '"customer"'::jsonb);
    claims := jsonb_set(claims, '{is_staff}', 'false'::jsonb);
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Security hardening (VULN-07 / CWE-284 / CWE-269 / CWE-426):
-- Revoke execute from PUBLIC, anon, and authenticated to prevent unauthorized RPC invocation
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM anon;
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM authenticated;

-- Restrict execution strictly to Supabase Auth Admin and service_role
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;';
  END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO service_role;

-- 7. OWNER BOOTSTRAP UTILITY PROCEDURE (Hardened: SEC-01 / CWE-269 / CWE-426)
CREATE OR REPLACE FUNCTION public.bootstrap_owner(owner_email TEXT, owner_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  owner_role_id UUID;
BEGIN
  -- Defensive validation: Check required parameters
  IF owner_email IS NULL OR trim(owner_email) = '' OR owner_user_id IS NULL THEN
    RAISE EXCEPTION 'Privilege escalation blocked: owner_email and owner_user_id must be provided'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Guard condition: Ensure invocation only on unseeded staff roster
  IF EXISTS (SELECT 1 FROM public.staff_members) THEN
    RAISE EXCEPTION 'Privilege escalation blocked: Staff roster is already seeded. bootstrap_owner can only be executed during initial unseeded setup.'
      USING ERRCODE = 'integrity_constraint_violation';
  END IF;

  SELECT id INTO owner_role_id FROM public.roles WHERE name = 'owner';
  IF owner_role_id IS NULL THEN
    RAISE EXCEPTION 'System role owner not found'
      USING ERRCODE = 'undefined_object';
  END IF;

  INSERT INTO public.staff_members (id, role_id, email, full_name, is_active, mfa_enforced)
  VALUES (
    owner_user_id,
    owner_role_id,
    owner_email,
    'System Owner',
    true,
    true
  )
  ON CONFLICT (id) DO UPDATE
  SET role_id = owner_role_id, is_active = true, mfa_enforced = true;
END;
$$;

-- Security hardening (SEC-01 / CWE-269):
-- Revoke execute from PUBLIC, anon, and authenticated to prevent unauthorized RPC invocation
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM anon;
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM authenticated;

-- Restrict strictly to service_role (backend worker / initial setup orchestration)
GRANT EXECUTE ON FUNCTION public.bootstrap_owner(TEXT, UUID) TO service_role;

-- 8. INDEXES
CREATE INDEX IF NOT EXISTS idx_staff_members_role ON public.staff_members (role_id);
CREATE INDEX IF NOT EXISTS idx_staff_members_active ON public.staff_members (is_active);
CREATE INDEX IF NOT EXISTS idx_role_permissions_lookup ON public.role_permissions (role_id, permission);
