-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP TEST SUITE 04: BUSINESS INVARIANTS
-- Task: P3-09 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.5)
-- Verifies database constraints, non-negative quantities, and idempotency
-- ====================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(13);

-- --------------------------------------------------------------------
-- Test Fixtures Setup
-- --------------------------------------------------------------------
DO $$
DECLARE
  v_cat_id UUID;
  v_prod_id UUID;
  v_var_id UUID;
  v_cust_id UUID := '77777777-7777-7777-7777-777777777777';
  v_zone_id UUID;
  v_order_id UUID := '88888888-8888-8888-8888-888888888888';
BEGIN
  INSERT INTO public.categories (id, name, slug, specialty)
  VALUES ('ca000000-0000-0000-0000-000000000001', 'Invariants Cat', 'inv-cat', 'General Surgery')
  ON CONFLICT (slug) DO NOTHING;

  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'inv-cat';

  INSERT INTO public.products (id, primary_category_id, sku, slug, name, clinical_grade, reusable_or_single, mdr_class)
  VALUES ('pa000000-0000-0000-0000-000000000001', v_cat_id, 'INV-SKU-01', 'inv-prod', 'Invariants Product', 'operating_room', 'reusable', 'class_i')
  ON CONFLICT (sku) DO NOTHING;

  SELECT id INTO v_prod_id FROM public.products WHERE sku = 'INV-SKU-01';

  INSERT INTO public.product_variants (id, product_id, sku, name, base_price_pkr, base_price_usd)
  VALUES ('va000000-0000-0000-0000-000000000001', v_prod_id, 'INV-SKU-01-V', 'Default Variant', 1000, 10)
  ON CONFLICT (sku) DO NOTHING;

  SELECT id INTO v_var_id FROM public.product_variants WHERE sku = 'INV-SKU-01-V';

  INSERT INTO public.delivery_zones (id, code, name, base_shipping_fee_pkr)
  VALUES ('za000000-0000-0000-0000-000000000001', 'INV_ZONE', 'Invariants Zone', 250)
  ON CONFLICT (code) DO NOTHING;

  SELECT id INTO v_zone_id FROM public.delivery_zones WHERE code = 'INV_ZONE';

  INSERT INTO public.profiles (id, full_name, email)
  VALUES (v_cust_id, 'Invariants Customer', 'inv@hospital.pk')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.customers (id, profile_id, email, full_name, phone, company_name, segment)
  VALUES (v_cust_id, v_cust_id, 'inv@hospital.pk', 'Invariants Customer', '+923007654321', 'Testing Hospital', 'hospital_institution'::customer_segment)
  ON CONFLICT (id) DO NOTHING;

  -- Initial valid order
  INSERT INTO public.orders (
    id, customer_id, profile_id, delivery_zone_id, subtotal_amount, total_amount, shipping_address, billing_address, idempotency_key
  ) VALUES (
    v_order_id, v_cust_id, v_cust_id, v_zone_id, 2000, 2250, '{}'::jsonb, '{}'::jsonb, 'idem-order-key-01'
  ) ON CONFLICT (id) DO NOTHING;

  -- Initial valid quote
  INSERT INTO public.quotes (
    id, customer_id, profile_id, destination_country, magic_token_hash
  ) VALUES (
    'qa000000-0000-0000-0000-000000000009', v_cust_id, v_cust_id, 'DE', 'unique_magic_hash_01'
  ) ON CONFLICT (id) DO NOTHING;

  -- Initial valid inventory level
  INSERT INTO public.inventory_levels (
    variant_id, location_code, on_hand_quantity, allocated_quantity
  ) VALUES (
    v_var_id, 'SIALKOT_CENTRAL', 100, 20
  ) ON CONFLICT (variant_id, location_code) DO NOTHING;
END;
$$;

-- --------------------------------------------------------------------
-- 1. Inventory Stock Invariants
-- --------------------------------------------------------------------

-- Test 1: Allocated cannot exceed on-hand
SELECT throws_ok(
  $$
    INSERT INTO public.inventory_levels (
      variant_id, location_code, on_hand_quantity, allocated_quantity
    ) VALUES (
      'va000000-0000-0000-0000-000000000001', 'LAHORE_DISPATCH', 5, 20
    )
  $$,
  '23514', -- check_violation
  'Inventory cannot have allocated_quantity greater than on_hand_quantity'
);

-- Test 2: On-hand quantity cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.inventory_levels (
      variant_id, location_code, on_hand_quantity, allocated_quantity
    ) VALUES (
      'va000000-0000-0000-0000-000000000001', 'LAHORE_DISPATCH', -10, 0
    )
  $$,
  '23514',
  'Inventory on_hand_quantity cannot be negative'
);

-- Test 3: Allocated quantity cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.inventory_levels (
      variant_id, location_code, on_hand_quantity, allocated_quantity
    ) VALUES (
      'va000000-0000-0000-0000-000000000001', 'LAHORE_DISPATCH', 10, -5
    )
  $$,
  '23514',
  'Inventory allocated_quantity cannot be negative'
);

-- Test 4: Duplicate variant + location unique constraint
SELECT throws_ok(
  $$
    INSERT INTO public.inventory_levels (
      variant_id, location_code, on_hand_quantity, allocated_quantity
    ) VALUES (
      'va000000-0000-0000-0000-000000000001', 'SIALKOT_CENTRAL', 50, 0
    )
  $$,
  '23505', -- unique_violation
  'Duplicate inventory level for same variant and location is prohibited'
);

-- --------------------------------------------------------------------
-- 2. Financial & Order Item Invariants
-- --------------------------------------------------------------------

-- Test 5: Order total amount cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.orders (
      customer_id, subtotal_amount, total_amount, shipping_address, billing_address
    ) VALUES (
      '77777777-7777-7777-7777-777777777777', 1000, -100, '{}'::jsonb, '{}'::jsonb
    )
  $$,
  '23514',
  'Order total_amount cannot be negative'
);

-- Test 6: Order subtotal cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.orders (
      customer_id, subtotal_amount, total_amount, shipping_address, billing_address
    ) VALUES (
      '77777777-7777-7777-7777-777777777777', -500, 500, '{}'::jsonb, '{}'::jsonb
    )
  $$,
  '23514',
  'Order subtotal_amount cannot be negative'
);

-- Test 7: Order item quantity must be strictly positive (greater than 0)
SELECT throws_ok(
  $$
    INSERT INTO public.order_items (
      order_id, variant_id, product_id, sku, product_name, variant_name, unit_price, quantity, total_price
    ) VALUES (
      '88888888-8888-8888-8888-888888888888',
      'va000000-0000-0000-0000-000000000001',
      'pa000000-0000-0000-0000-000000000001',
      'INV-SKU-01-V', 'Invariants Product', 'Default Variant', 1000, 0, 0
    )
  $$,
  '23514',
  'Order item quantity must be greater than zero (zero rejected)'
);

-- Test 8: Order item quantity cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.order_items (
      order_id, variant_id, product_id, sku, product_name, variant_name, unit_price, quantity, total_price
    ) VALUES (
      '88888888-8888-8888-8888-888888888888',
      'va000000-0000-0000-0000-000000000001',
      'pa000000-0000-0000-0000-000000000001',
      'INV-SKU-01-V', 'Invariants Product', 'Default Variant', 1000, -2, -2000
    )
  $$,
  '23514',
  'Order item quantity cannot be negative'
);

-- Test 9: Order item unit price cannot be negative
SELECT throws_ok(
  $$
    INSERT INTO public.order_items (
      order_id, variant_id, product_id, sku, product_name, variant_name, unit_price, quantity, total_price
    ) VALUES (
      '88888888-8888-8888-8888-888888888888',
      'va000000-0000-0000-0000-000000000001',
      'pa000000-0000-0000-0000-000000000001',
      'INV-SKU-01-V', 'Invariants Product', 'Default Variant', -100, 1, -100
    )
  $$,
  '23514',
  'Order item unit_price cannot be negative'
);

-- --------------------------------------------------------------------
-- 3. Idempotency & Unique Keys
-- --------------------------------------------------------------------

-- Test 10: Order idempotency key uniqueness
SELECT throws_ok(
  $$
    INSERT INTO public.orders (
      customer_id, subtotal_amount, total_amount, shipping_address, billing_address, idempotency_key
    ) VALUES (
      '77777777-7777-7777-7777-777777777777', 3000, 3250, '{}'::jsonb, '{}'::jsonb, 'idem-order-key-01'
    )
  $$,
  '23505',
  'Duplicate order idempotency_key violates unique constraint'
);

-- Test 11: Email outbox idempotency key uniqueness
INSERT INTO public.email_outbox (recipient_email, subject, template_name, idempotency_key)
VALUES ('dr.test@hospital.pk', 'Test Email', 'order_confirmed', 'idem-email-01');

SELECT throws_ok(
  $$
    INSERT INTO public.email_outbox (recipient_email, subject, template_name, idempotency_key)
    VALUES ('dr.test2@hospital.pk', 'Duplicate Test', 'order_confirmed', 'idem-email-01')
  $$,
  '23505',
  'Duplicate email outbox idempotency_key violates unique constraint'
);

-- Test 12: Quote magic_token_hash uniqueness
SELECT throws_ok(
  $$
    INSERT INTO public.quotes (
      customer_id, destination_country, magic_token_hash
    ) VALUES (
      '77777777-7777-7777-7777-777777777777', 'FR', 'unique_magic_hash_01'
    )
  $$,
  '23505',
  'Duplicate quote magic_token_hash violates unique constraint'
);

-- Test 13: Multi-warehouse isolated inventory allocation (AUDIT-07)
-- Insert a secondary warehouse location with low on-hand stock (5 units, 0 allocated)
INSERT INTO public.inventory_levels (
  variant_id, location_code, on_hand_quantity, allocated_quantity
) VALUES (
  'va000000-0000-0000-0000-000000000001', 'LAHORE_DISPATCH', 5, 0
) ON CONFLICT (variant_id, location_code) DO NOTHING;

-- Place COD order for 10 units (SIALKOT_CENTRAL has 100 on hand, 20 allocated -> 80 available)
-- Previously, updating by variant_id would attempt to allocate 10 units at LAHORE_DISPATCH,
-- throwing check constraint chk_allocated_within_on_hand (5 < 10) and crashing checkout.
SELECT lives_ok(
  $$
    SELECT public.place_cod_order(
      jsonb_build_object(
        'customer_id', '77777777-7777-7777-7777-777777777777',
        'delivery_zone_code', 'INV_ZONE',
        'items', jsonb_build_array(
          jsonb_build_object(
            'variant_id', 'va000000-0000-0000-0000-000000000001',
            'quantity', 10
          )
        )
      ),
      'idem-multi-wh-test-01'
    )
  $$,
  'Multi-warehouse isolated inventory allocation succeeds without cross-location constraint violation (AUDIT-07)'
);

SELECT * FROM finish();

ROLLBACK;
