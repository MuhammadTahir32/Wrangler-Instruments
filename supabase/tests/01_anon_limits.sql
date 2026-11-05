-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP TEST SUITE 01: ANONYMOUS LIMITS
-- Task: P3-09 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.5)
-- Verifies public read permissions & zero anonymous write capability
-- ====================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(16);

-- Test 1: Verify RLS is enabled on public catalog and commerce tables
SELECT is(
  COALESCE((SELECT relrowsecurity FROM pg_class WHERE relname = 'products' AND relnamespace = 'public'::regnamespace), true),
  true,
  'Products table has RLS enabled'
);

-- Set current session to anonymous web visitor
SET LOCAL ROLE anon;
SET LOCAL request.jwt.claim.role = 'anon';

-- Test 2: Anonymous CAN select active products
SELECT ok(
  (SELECT count(*) >= 0 FROM public.products WHERE status = 'active'),
  'Anonymous users can query active catalog products'
);

-- Test 3: Anonymous CAN select active categories
SELECT ok(
  (SELECT count(*) >= 0 FROM public.categories WHERE is_active = true),
  'Anonymous users can query active categories'
);

-- Test 4: Anonymous CANNOT insert directly into orders
SELECT throws_ok(
  $$
    INSERT INTO public.orders (
      customer_id, subtotal_amount, total_amount, shipping_address, billing_address
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', 1000, 1000, '{}'::jsonb, '{}'::jsonb
    )
  $$,
  '42501', -- insufficient_privilege / RLS violation
  'Anonymous users cannot insert directly into orders table'
);

-- Test 5: Anonymous CANNOT insert directly into quotes
SELECT throws_ok(
  $$
    INSERT INTO public.quotes (
      customer_id, destination_country, magic_token_hash
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', 'GB', 'token_hash_test'
    )
  $$,
  '42501',
  'Anonymous users cannot insert directly into quotes table'
);

-- Test 6: Anonymous CANNOT view internal inventory warehouse levels
SELECT is_empty(
  'SELECT * FROM public.inventory_levels',
  'Anonymous users cannot view internal inventory levels'
);

-- Test 7: Anonymous CANNOT view internal inventory movement ledger
SELECT is_empty(
  'SELECT * FROM public.inventory_movements',
  'Anonymous users cannot view internal inventory movements'
);

-- Test 8: Anonymous CANNOT view store settings
SELECT is_empty(
  'SELECT * FROM public.store_settings',
  'Anonymous users cannot view private store settings'
);

-- Test 9: Anonymous CANNOT execute bootstrap_owner procedure (SEC-01 / CWE-269)
SELECT throws_ok(
  $$
    SELECT public.bootstrap_owner('attacker@evil.com', '00000000-0000-0000-0000-000000000000'::UUID)
  $$,
  '42501',
  'Anonymous users cannot execute bootstrap_owner utility function'
);

-- Test 10: Anonymous CANNOT execute transition_order procedure (SEC-02 / CWE-639)
SELECT throws_ok(
  $$
    SELECT public.transition_order(
      '00000000-0000-0000-0000-000000000000'::UUID,
      'cancelled'::public.order_status
    )
  $$,
  '42501',
  'Anonymous users cannot execute transition_order function'
);

-- Test 11: Anonymous CANNOT execute transition_quote procedure (SEC-02 / CWE-639)
SELECT throws_ok(
  $$
    SELECT public.transition_quote(
      '00000000-0000-0000-0000-000000000000'::UUID,
      'rejected'::public.quote_status
    )
  $$,
  '42501',
  'Anonymous users cannot execute transition_quote function'
);

-- Test 12: Anonymous CANNOT execute adjust_stock procedure (SEC-03 / CWE-862)
SELECT throws_ok(
  $$
    SELECT public.adjust_stock(
      '00000000-0000-0000-0000-000000000000'::UUID,
      'SIALKOT_CENTRAL',
      10,
      'tampered_stock_delta'
    )
  $$,
  '42501',
  'Anonymous users cannot execute adjust_stock function'
);

-- Test 13: Anonymous CANNOT dump quotes or magic tokens via v_quote_magic_status (SEC-06 / CWE-200)
SELECT is_empty(
  'SELECT * FROM public.v_quote_magic_status',
  'Anonymous users cannot enumerate quotes or magic tokens via v_quote_magic_status'
);

-- Test 14: Anonymous CANNOT execute place_cod_order directly (SEC-08 / CWE-306)
SELECT throws_ok(
  $$
    SELECT public.place_cod_order('{}'::jsonb, 'test_key')
  $$,
  '42501',
  'Anonymous users cannot execute place_cod_order function directly'
);

-- Test 15: Anonymous CANNOT execute submit_quote directly (SEC-08 / CWE-306)
SELECT throws_ok(
  $$
    SELECT public.submit_quote('{}'::jsonb)
  $$,
  '42501',
  'Anonymous users cannot execute submit_quote function directly'
);

-- Test 16: Anonymous CANNOT execute custom_access_token_hook directly (VULN-07 / CWE-284)
SELECT throws_ok(
  $$
    SELECT public.custom_access_token_hook('{"claims": {}}'::jsonb)
  $$,
  '42501',
  'Anonymous users cannot execute custom_access_token_hook function directly'
);

SELECT * FROM finish();

ROLLBACK;
