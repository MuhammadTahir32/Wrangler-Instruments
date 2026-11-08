-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP TEST SUITE 02: CROSS-CUSTOMER ISOLATION
-- Task: P3-09 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.5)
-- Verifies zero cross-tenant data leakage between authenticated customers
-- ====================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(18);

-- --------------------------------------------------------------------
-- Test Fixtures Setup (Run as superuser / service context)
-- --------------------------------------------------------------------
DO $$
DECLARE
  v_cat_id UUID;
  v_prod_id UUID;
  v_var_id UUID;
  v_zone_id UUID;
  v_cust_a_id UUID := '11111111-1111-1111-1111-111111111111';
  v_cust_b_id UUID := '22222222-2222-2222-2222-222222222222';
BEGIN
  -- Insert dummy category, product, and variant for foreign keys
  INSERT INTO public.categories (id, name, slug, specialty)
  VALUES ('c0000000-0000-0000-0000-000000000001', 'Test Category', 'test-cat', 'General Surgery')
  ON CONFLICT (slug) DO NOTHING;

  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'test-cat';

  INSERT INTO public.products (id, primary_category_id, sku, slug, name, clinical_grade, reusable_or_single, mdr_class)
  VALUES ('p0000000-0000-0000-0000-000000000001', v_cat_id, 'TEST-SKU-01', 'test-product', 'Test Product', 'operating_room', 'reusable', 'class_i')
  ON CONFLICT (sku) DO NOTHING;

  SELECT id INTO v_prod_id FROM public.products WHERE sku = 'TEST-SKU-01';

  INSERT INTO public.product_variants (id, product_id, sku, name, base_price_pkr, base_price_usd)
  VALUES ('v0000000-0000-0000-0000-000000000001', v_prod_id, 'TEST-SKU-01-V', 'Default Variant', 1000, 10)
  ON CONFLICT (sku) DO NOTHING;

  SELECT id INTO v_var_id FROM public.product_variants WHERE sku = 'TEST-SKU-01-V';

  INSERT INTO public.delivery_zones (id, code, name, base_shipping_fee_pkr)
  VALUES ('z0000000-0000-0000-0000-000000000001', 'TEST_ZONE', 'Test Delivery Zone', 250)
  ON CONFLICT (code) DO NOTHING;

  SELECT id INTO v_zone_id FROM public.delivery_zones WHERE code = 'TEST_ZONE';

  -- Profiles
  INSERT INTO public.profiles (id, full_name, email)
  VALUES 
    (v_cust_a_id, 'Customer Alpha', 'alpha@hospital.pk'),
    (v_cust_b_id, 'Customer Beta', 'beta@clinic.pk')
  ON CONFLICT (id) DO NOTHING;

  -- Customers
  INSERT INTO public.customers (id, profile_id, email, full_name, phone, company_name, segment)
  VALUES
    (v_cust_a_id, v_cust_a_id, 'alpha@hospital.pk', 'Customer Alpha', '+923001111111', 'Alpha Hospital Lahore', 'hospital_institution'::customer_segment),
    (v_cust_b_id, v_cust_b_id, 'beta@clinic.pk', 'Customer Beta', '+923002222222', 'Beta Clinic Karachi', 'domestic_retail'::customer_segment)
  ON CONFLICT (id) DO NOTHING;

  -- Addresses
  INSERT INTO public.addresses (customer_id, recipient_name, street_line_1, city, state_province, phone)
  VALUES
    (v_cust_a_id, 'Dr. Alpha', 'Jail Road', 'Lahore', 'Punjab', '+923001111111'),
    (v_cust_b_id, 'Dr. Beta', 'Clifton Block 2', 'Karachi', 'Sindh', '+923002222222');

  -- Orders
  INSERT INTO public.orders (
    id, customer_id, profile_id, delivery_zone_id, subtotal_amount, total_amount, shipping_address, billing_address
  ) VALUES 
    ('ea000000-0000-0000-0000-000000000001', v_cust_a_id, v_cust_a_id, v_zone_id, 5000, 5250, '{"city":"Lahore"}'::jsonb, '{"city":"Lahore"}'::jsonb),
    ('eb000000-0000-0000-0000-000000000002', v_cust_b_id, v_cust_b_id, v_zone_id, 8000, 8250, '{"city":"Karachi"}'::jsonb, '{"city":"Karachi"}'::jsonb);

  -- Order Items
  INSERT INTO public.order_items (order_id, variant_id, product_id, sku, product_name, variant_name, unit_price, quantity, total_price)
  VALUES
    ('ea000000-0000-0000-0000-000000000001', v_var_id, v_prod_id, 'TEST-SKU-01-V', 'Test Product', 'Default Variant', 1000, 5, 5000),
    ('eb000000-0000-0000-0000-000000000002', v_var_id, v_prod_id, 'TEST-SKU-01-V', 'Test Product', 'Default Variant', 1000, 8, 8000);

  -- Quotes
  INSERT INTO public.quotes (id, customer_id, profile_id, destination_country, magic_token_hash)
  VALUES
    ('qa000000-0000-0000-0000-000000000001', v_cust_a_id, v_cust_a_id, 'PK', 'token_hash_alpha'),
    ('qb000000-0000-0000-0000-000000000002', v_cust_b_id, v_cust_b_id, 'GB', 'token_hash_beta');

  -- Quote Messages (Include internal note on Quote A)
  INSERT INTO public.quote_messages (quote_id, sender_name, message, is_internal_note)
  VALUES
    ('qa000000-0000-0000-0000-000000000001', 'Staff Member', 'Public quote message for Alpha', false),
    ('qa000000-0000-0000-0000-000000000001', 'Sales Director', 'Confidential margin note: do not discount below 15%', true),
    ('qb000000-0000-0000-0000-000000000002', 'Staff Member', 'Public quote message for Beta', false);
END;
$$;

-- --------------------------------------------------------------------
-- Impersonate Customer Alpha
-- --------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.role = 'authenticated';
SET LOCAL request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

-- Test 1: Customer A CAN read their own profile
SELECT results_eq(
  'SELECT email FROM public.profiles WHERE id = ''11111111-1111-1111-1111-111111111111''',
  $$ VALUES ('alpha@hospital.pk') $$,
  'Customer A can read their own profile'
);

-- Test 2: Customer A CANNOT see Customer B profile
SELECT is_empty(
  'SELECT * FROM public.profiles WHERE id = ''22222222-2222-2222-2222-222222222222''',
  'Customer A cannot view Customer B profile record'
);

-- Test 3: Customer A CAN read their own customer entity
SELECT results_eq(
  'SELECT company_name FROM public.customers WHERE id = ''11111111-1111-1111-1111-111111111111''',
  $$ VALUES ('Alpha Hospital Lahore') $$,
  'Customer A can read their own customer organization record'
);

-- Test 4: Customer A CANNOT see Customer B customer entity
SELECT is_empty(
  'SELECT * FROM public.customers WHERE id = ''22222222-2222-2222-2222-222222222222''',
  'Customer A cannot view Customer B customer organization record'
);

-- Test 5: Customer A CANNOT view Customer B addresses
SELECT is_empty(
  'SELECT * FROM public.addresses WHERE customer_id = ''22222222-2222-2222-2222-222222222222''',
  'Customer A cannot view Customer B shipping/billing addresses'
);

-- Test 6: Customer A CANNOT view Customer B orders
SELECT is_empty(
  'SELECT * FROM public.orders WHERE id = ''eb000000-0000-0000-0000-000000000002''',
  'Customer A cannot view Customer B orders'
);

-- Test 7: Customer A CANNOT view Customer B order items
SELECT is_empty(
  'SELECT * FROM public.order_items WHERE order_id = ''eb000000-0000-0000-0000-000000000002''',
  'Customer A cannot view Customer B order line items'
);

-- Test 8: Customer A CANNOT view Customer B quotes
SELECT is_empty(
  'SELECT * FROM public.quotes WHERE id = ''qb000000-0000-0000-0000-000000000002''',
  'Customer A cannot view Customer B quotes'
);

-- Test 9: Customer A CANNOT read internal notes even on their own quote
SELECT is_empty(
  'SELECT * FROM public.quote_messages WHERE quote_id = ''qa000000-0000-0000-0000-000000000001'' AND is_internal_note = true',
  'Customer A cannot view internal staff notes on their own quote'
);

-- Test 10: Customer A CANNOT update Customer B profile or order
SELECT lives_ok(
  $$ UPDATE public.profiles SET full_name = 'Attacker' WHERE id = '22222222-2222-2222-2222-222222222222' $$,
  'Executing update on other profile completes without error due to RLS filter'
);
SELECT is(
  (SELECT full_name FROM public.profiles WHERE id = '22222222-2222-2222-2222-222222222222'),
  'Customer Beta',
  'Customer B profile was not altered and remains intact'
);

-- Test 11: Customer A CAN insert their own customer record (AUDIT-03)
SELECT lives_ok(
  $$ INSERT INTO public.customers (id, profile_id, email, full_name, phone, company_name, segment)
     VALUES ('11111111-1111-1111-1111-333333333333', '11111111-1111-1111-1111-111111111111', 'alpha2@hospital.pk', 'Customer Alpha Branch', '+923001111112', 'Alpha Branch', 'hospital_institution'::customer_segment) $$,
  'Customer A can self-register their own customer record (AUDIT-03)'
);

-- Test 12: Customer A CANNOT insert a customer record for Customer B (profile_id spoofing)
SELECT throws_ok(
  $$ INSERT INTO public.customers (id, profile_id, email, full_name, phone, company_name, segment)
     VALUES ('22222222-2222-2222-2222-333333333333', '22222222-2222-2222-2222-222222222222', 'beta_spoof@clinic.pk', 'Spoofed Customer', '+923009999999', 'Spoofed Clinic', 'domestic_retail'::customer_segment) $$,
  '42501',
  NULL,
  'Customer A cannot insert a customer record for Customer B (RLS check violation)'
);

-- Test 13: Customer A CAN update their own customer record (AUDIT-03)
SELECT lives_ok(
  $$ UPDATE public.customers SET company_name = 'Alpha Medical Complex' WHERE id = '11111111-1111-1111-1111-111111111111' $$,
  'Customer A can update their own customer record (AUDIT-03)'
);
SELECT is(
  (SELECT company_name FROM public.customers WHERE id = '11111111-1111-1111-1111-111111111111'),
  'Alpha Medical Complex',
  'Customer A customer record company_name successfully updated'
);

-- Test 14: Customer A CANNOT update Customer B customer record (AUDIT-03)
SELECT lives_ok(
  $$ UPDATE public.customers SET company_name = 'Hacked Clinic' WHERE id = '22222222-2222-2222-2222-222222222222' $$,
  'Executing update on Customer B customer record completes without error due to RLS filter'
);
SELECT is(
  (SELECT company_name FROM public.customers WHERE id = '22222222-2222-2222-2222-222222222222'),
  'Beta Clinic Karachi',
  'Customer B customer record was not altered and remains intact'
);

-- Test 15: Customer A CANNOT place order specifying Customer B customer_id (AUDIT-06 / BOLA CWE-639)
SELECT throws_ok(
  $$
    SELECT public.place_cod_order(
      jsonb_build_object(
        'customer_id', '22222222-2222-2222-2222-222222222222',
        'delivery_zone_code', 'TEST_ZONE',
        'items', jsonb_build_array(
          jsonb_build_object(
            'variant_id', 'v0000000-0000-0000-0000-000000000001',
            'quantity', 1
          )
        )
      )
    )
  $$,
  '42501',
  NULL,
  'Customer A cannot place an order specifying Customer B customer_id (AUDIT-06)'
);

-- Test 16: Customer A CANNOT submit quote specifying Customer B customer_id (AUDIT-06 / BOLA CWE-639)
SELECT throws_ok(
  $$
    SELECT public.submit_quote(
      jsonb_build_object(
        'customer_id', '22222222-2222-2222-2222-222222222222',
        'destination_country', 'US',
        'items', jsonb_build_array(
          jsonb_build_object(
            'variant_id', 'v0000000-0000-0000-0000-000000000001',
            'quantity', 1
          )
        )
      )
    )
  $$,
  '42501',
  NULL,
  'Customer A cannot submit a quote specifying Customer B customer_id (AUDIT-06)'
);

SELECT * FROM finish();

ROLLBACK;
