-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP TEST SUITE 03: ROLE LIMITS & RBAC
-- Task: P3-09 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.5)
-- Verifies staff role boundaries (sales, catalog_manager, viewer, owner)
-- ====================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(19);

-- --------------------------------------------------------------------
-- Test Fixtures Setup (Run as superuser / service context)
-- --------------------------------------------------------------------
DO $$
DECLARE
  v_role_sales_id UUID;
  v_role_catalog_id UUID;
  v_role_viewer_id UUID;
  v_role_owner_id UUID;

  v_staff_sales_id UUID := '33333333-3333-3333-3333-333333333333';
  v_staff_catalog_id UUID := '44444444-4444-4444-4444-444444444444';
  v_staff_viewer_id UUID := '55555555-5555-5555-5555-555555555555';
  v_staff_owner_id UUID := '66666666-6666-6666-6666-666666666666';

  v_cust_id UUID := '99999999-9999-9999-9999-999999999999';
  v_cat_id UUID;
  v_zone_id UUID;
BEGIN
  SELECT id INTO v_role_sales_id FROM public.roles WHERE slug = 'sales';
  SELECT id INTO v_role_catalog_id FROM public.roles WHERE slug = 'catalog_manager';
  SELECT id INTO v_role_viewer_id FROM public.roles WHERE slug = 'viewer';
  SELECT id INTO v_role_owner_id FROM public.roles WHERE slug = 'owner';

  -- Create dummy profiles for staff
  INSERT INTO public.profiles (id, full_name, email)
  VALUES
    (v_staff_sales_id, 'Sales Rep Tariq', 'tariq.sales@wranglersurgical.com'),
    (v_staff_catalog_id, 'Catalog Lead Bilal', 'bilal.catalog@wranglersurgical.com'),
    (v_staff_viewer_id, 'Auditor Sarah', 'sarah.viewer@wranglersurgical.com'),
    (v_staff_owner_id, 'Owner Zafar', 'zafar.owner@wranglersurgical.com')
  ON CONFLICT (id) DO NOTHING;

  -- Create staff members
  INSERT INTO public.staff_members (id, profile_id, role_id, full_name, email, department, is_active)
  VALUES
    (v_staff_sales_id, v_staff_sales_id, v_role_sales_id, 'Sales Rep Tariq', 'tariq.sales@wranglersurgical.com', 'International Sales', true),
    (v_staff_catalog_id, v_staff_catalog_id, v_role_catalog_id, 'Catalog Lead Bilal', 'bilal.catalog@wranglersurgical.com', 'Product Operations', true),
    (v_staff_viewer_id, v_staff_viewer_id, v_role_viewer_id, 'Auditor Sarah', 'sarah.viewer@wranglersurgical.com', 'External Audit', true),
    (v_staff_owner_id, v_staff_owner_id, v_role_owner_id, 'Owner Zafar', 'zafar.owner@wranglersurgical.com', 'Executive Office', true)
  ON CONFLICT (id) DO NOTHING;

  -- Insert dummy test order and quote for visibility checking
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (v_cust_id, 'Institutional Buyer', 'buyer@hospital.pk')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.customers (id, profile_id, email, full_name, phone, company_name, segment)
  VALUES (v_cust_id, v_cust_id, 'buyer@hospital.pk', 'Institutional Buyer', '+923001234567', 'Mayo Hospital', 'hospital_institution'::customer_segment)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.delivery_zones (id, code, name, base_shipping_fee_pkr)
  VALUES ('z9000000-0000-0000-0000-000000000001', 'RBAC_TEST_ZONE', 'RBAC Test Zone', 250)
  ON CONFLICT (code) DO NOTHING;

  SELECT id INTO v_zone_id FROM public.delivery_zones WHERE code = 'RBAC_TEST_ZONE';

  INSERT INTO public.orders (
    id, customer_id, profile_id, delivery_zone_id, subtotal_amount, total_amount, shipping_address, billing_address
  ) VALUES (
    'e9000000-0000-0000-0000-000000000001', v_cust_id, v_cust_id, v_zone_id, 12000, 12250, '{}'::jsonb, '{}'::jsonb
  ) ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.quotes (
    id, customer_id, profile_id, destination_country, magic_token_hash
  ) VALUES (
    'q9000000-0000-0000-0000-000000000001', v_cust_id, v_cust_id, 'US', 'token_hash_rbac'
  ) ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.store_settings (key, value, description)
  VALUES ('rbac_test_key', '{"protected":true}'::jsonb, 'Test configuration setting')
  ON CONFLICT (key) DO NOTHING;
END;
$$;

-- --------------------------------------------------------------------
-- 1. Helper Function RBAC Permission Checks
-- --------------------------------------------------------------------

-- Test 1: Sales has orders.read
SELECT is(
  public.has_permission('orders.read', '33333333-3333-3333-3333-333333333333'::UUID),
  true,
  'Sales role has orders.read permission'
);

-- Test 2: Sales CANNOT edit settings (settings.write is false)
SELECT is(
  public.has_permission('settings.write', '33333333-3333-3333-3333-333333333333'::UUID),
  false,
  'Sales role cannot edit store settings (settings.write is false)'
);

-- Test 3: Catalog Manager has catalog.write
SELECT is(
  public.has_permission('catalog.write', '44444444-4444-4444-4444-444444444444'::UUID),
  true,
  'Catalog Manager has catalog.write permission'
);

-- Test 4: Catalog Manager CANNOT view orders (orders.read is false)
SELECT is(
  public.has_permission('orders.read', '44444444-4444-4444-4444-444444444444'::UUID),
  false,
  'Catalog Manager cannot read customer orders'
);

-- Test 5: Catalog Manager CANNOT view quotes (quotes.read is false)
SELECT is(
  public.has_permission('quotes.read', '44444444-4444-4444-4444-444444444444'::UUID),
  false,
  'Catalog Manager cannot read customer quotes'
);

-- Test 6: Viewer has catalog.read and orders.read
SELECT is(
  public.has_permission('catalog.read', '55555555-5555-5555-5555-555555555555'::UUID),
  true,
  'Viewer has read-only access to catalog'
);

-- Test 7: Viewer CANNOT edit catalog (catalog.write is false)
SELECT is(
  public.has_permission('catalog.write', '55555555-5555-5555-5555-555555555555'::UUID),
  false,
  'Viewer role cannot modify catalog items'
);

-- Test 8: Viewer CANNOT edit orders (orders.write is false)
SELECT is(
  public.has_permission('orders.write', '55555555-5555-5555-5555-555555555555'::UUID),
  false,
  'Viewer role cannot modify orders'
);

-- Test 9: Owner wildcard grants all module permissions
SELECT is(
  public.has_permission('any_custom_permission.manage', '66666666-6666-6666-6666-666666666666'::UUID),
  true,
  'Owner wildcard permission grants access to all modules'
);

-- Test 10: Sales has orders.transition (SEC-02)
SELECT is(
  public.has_permission('orders.transition', '33333333-3333-3333-3333-333333333333'::UUID),
  true,
  'Sales role has orders.transition permission'
);

-- Test 11: Sales has quotes.transition (SEC-02)
SELECT is(
  public.has_permission('quotes.transition', '33333333-3333-3333-3333-333333333333'::UUID),
  true,
  'Sales role has quotes.transition permission'
);

-- Test 12: Catalog Manager CANNOT transition orders (orders.transition is false)
SELECT is(
  public.has_permission('orders.transition', '44444444-4444-4444-4444-444444444444'::UUID),
  false,
  'Catalog Manager cannot transition order status'
);

-- Test 13: Viewer CANNOT transition quotes (quotes.transition is false)
SELECT is(
  public.has_permission('quotes.transition', '55555555-5555-5555-5555-555555555555'::UUID),
  false,
  'Viewer role cannot transition quote status'
);

-- Test 14: Catalog Manager has inventory.adjust (SEC-03)
SELECT is(
  public.has_permission('inventory.adjust', '44444444-4444-4444-4444-444444444444'::UUID),
  true,
  'Catalog Manager has inventory.adjust permission'
);

-- Test 15: Sales CANNOT adjust inventory (inventory.adjust is false) (SEC-03)
SELECT is(
  public.has_permission('inventory.adjust', '33333333-3333-3333-3333-333333333333'::UUID),
  false,
  'Sales role cannot adjust warehouse inventory levels'
);

-- Test 16: Viewer CANNOT adjust inventory (inventory.adjust is false) (SEC-03)
SELECT is(
  public.has_permission('inventory.adjust', '55555555-5555-5555-5555-555555555555'::UUID),
  false,
  'Viewer role cannot adjust warehouse inventory levels'
);

-- --------------------------------------------------------------------
-- 2. Session Simulation Under RLS
-- --------------------------------------------------------------------

-- Test 17: Under Catalog Manager session, orders table returns zero rows
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.role = 'authenticated';
SET LOCAL request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';

SELECT is_empty(
  'SELECT * FROM public.orders WHERE id = ''e9000000-0000-0000-0000-000000000001''',
  'Catalog Manager session cannot view orders table due to RLS'
);

-- Test 18: Under Sales session, orders table is accessible
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.role = 'authenticated';
SET LOCAL request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';

SELECT is(
  (SELECT count(*)::INT FROM public.orders WHERE id = 'e9000000-0000-0000-0000-000000000001'),
  1,
  'Sales session can view orders table via orders.read permission'
);

-- Test 19: Sales session cannot see store settings
SELECT is_empty(
  'SELECT * FROM public.store_settings WHERE key = ''rbac_test_key''',
  'Sales session cannot inspect store settings due to lack of settings.read'
);

SELECT * FROM finish();

ROLLBACK;
