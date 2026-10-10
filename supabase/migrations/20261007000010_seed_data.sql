-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 10: COMPREHENSIVE SEED DATA
-- Task: P3-11
-- Updated with 183 real products
-- ====================================================================

-- 1. SEED DELIVERY ZONES (Pakistan Domestic Courier Coverage)
INSERT INTO public.delivery_zones (code, name, cities, base_shipping_fee_pkr, free_shipping_threshold_pkr, estimated_days, is_cod_enabled, is_active)
VALUES
  ('ZONE_MAJOR_URBAN', 'Major Metros (Lahore, Karachi, Islamabad, Sialkot, Rawalpindi)', ARRAY['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Sialkot', 'Faisalabad', 'Multan', 'Peshawar'], 350.00, 5000.00, '2-3 Business Days', true, true),
  ('ZONE_REGIONAL', 'Regional Punjab & Sindh Cities', ARRAY['Gujranwala', 'Bahawalpur', 'Sargodha', 'Sahiwal', 'Sukkur', 'Hyderabad', 'Jhelum', 'Sheikhupura'], 450.00, 8000.00, '3-5 Business Days', true, true),
  ('ZONE_REMOTE', 'Remote KPK, Balochistan, AJK & Gilgit-Baltistan', ARRAY['Quetta', 'Gwadar', 'Gilgit', 'Skardu', 'Muzaffarabad', 'Mirpur', 'Swat', 'Dera Ismail Khan'], 650.00, 12000.00, '5-7 Business Days', true, true),
  ('ZONE_EXPRESS_LHR', 'Same-Day / Next-Day Express (Lahore Corporate Hub)', ARRAY['Lahore'], 500.00, 10000.00, '24 Hours Express', true, true)
ON CONFLICT (code) DO UPDATE SET
  base_shipping_fee_pkr = EXCLUDED.base_shipping_fee_pkr,
  free_shipping_threshold_pkr = EXCLUDED.free_shipping_threshold_pkr;

-- 2. SEED CERTIFICATES
INSERT INTO public.certificates (slug, name, issuing_body, certificate_number, valid_from, valid_until, scope_description, is_active)
VALUES
  ('iso-13485-2016', 'ISO 13485:2016 Medical Devices QMS', 'TÜV SÜD Product Service GmbH', 'Q5 092734 0012 Rev. 02', '2024-01-15', '2027-01-14', 'Design, manufacture and distribution of sterile and non-sterile reusable surgical instruments.', true),
  ('ce-mdr-class-ir', 'EU MDR 2017/745 Class Ir Certification', 'BSI Group The Netherlands B.V. (NB 2797)', 'MDR 742189 R000', '2023-06-01', '2028-05-31', 'Reusable surgical instruments including scissors, forceps, needle holders and retractors under Regulation (EU) 2017/745.', true),
  ('fda-device-listing', 'US FDA Establishment Registration & Device Listing', 'U.S. Food and Drug Administration', 'FEI: 3004819204 / D392014', '2024-01-01', '2026-12-31', 'Class I surgical devices and manual surgical instruments 21 CFR 878.4800.', true),
  ('ukca-medical', 'UKCA Medical Devices Regulations 2002', 'SGS United Kingdom Limited (AB 0120)', 'UKCA 682014', '2023-09-01', '2028-08-31', 'General and cardiovascular manual surgical hand instruments conformant with UK MDR 2002.', true)
ON CONFLICT (slug) DO NOTHING;

-- 3. SEED STORE SETTINGS
INSERT INTO public.store_settings (key, value, description)
VALUES
  ('store_identity', '{"brand_name":"Wrangler Surgical Instruments","established_year":2007,"origin":"Sialkot, Pakistan","sales_hub":"Lahore, Pakistan"}'::jsonb, 'Corporate brand metadata'),
  ('contact_info', '{"sales_email":"export@wranglersurgical.com","phone":"+92 300 8612345","whatsapp":"+92 300 8612345","headquarters":"Kashmir Road, Pacca Garha, Sialkot 51310, Punjab, Pakistan","lahore_office":"Suit 402, Al-Hafeez Executive, Gulberg III, Lahore"}'::jsonb, 'Official contact and facility addresses'),
  ('financial_settings', '{"default_currency":"PKR","export_currency":"USD","ntn_number":"3194820-7","strn_number":"3277876123456","cod_max_limit_pkr":150000}'::jsonb, 'Commerce and tax rules')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 4. SEED CATEGORIES & PRODUCTS
DO $$
DECLARE
  v_cat_id UUID;
  v_prod_id UUID;
  v_var_id UUID;
  v_cert_iso_id UUID;
  v_cert_ce_id UUID;
BEGIN
  SELECT id INTO v_cert_iso_id FROM public.certificates WHERE slug = 'iso-13485-2016';
  SELECT id INTO v_cert_ce_id FROM public.certificates WHERE slug = 'ce-mdr-class-ir';

  -- Category: Biopsy Instruments (biopsy-instruments)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Biopsy Instruments', 'biopsy-instruments', '', 'Precision handcrafted biopsy instruments manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 1: Tru-Cut Biopsy Needle — 14G
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-001', 'tru-cut-biopsy-needle-14g', 'Tru-Cut Biopsy Needle — 14G', 'active', 'Tru-Cut Biopsy Needle — 14G. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-1.jpg', 'Tru-Cut Biopsy Needle — 14G - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-001', 'Standard Variant', '150mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 2: Keyes Punch Biopsy — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-002', 'keyes-punch-biopsy-3-mm', 'Keyes Punch Biopsy — 3 mm', 'active', 'Keyes Punch Biopsy — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-2.jpg', 'Keyes Punch Biopsy — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-002', 'Standard Variant', '120mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 3: Keyes Punch Biopsy — 6 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-003', 'keyes-punch-biopsy-6-mm', 'Keyes Punch Biopsy — 6 mm', 'active', 'Keyes Punch Biopsy — 6 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-3.jpg', 'Keyes Punch Biopsy — 6 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-003', 'Standard Variant', '120mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 4: Cervical Biopsy Forceps — Eppendorfer
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-004', 'cervical-biopsy-forceps-eppendorfer', 'Cervical Biopsy Forceps — Eppendorfer', 'active', 'Cervical Biopsy Forceps — Eppendorfer. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-4.jpg', 'Cervical Biopsy Forceps — Eppendorfer - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-004', 'Standard Variant', '280mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 5: Cervical Biopsy Forceps — Tischler
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-005', 'cervical-biopsy-forceps-tischler', 'Cervical Biopsy Forceps — Tischler', 'active', 'Cervical Biopsy Forceps — Tischler. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-5.jpg', 'Cervical Biopsy Forceps — Tischler - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-005', 'Standard Variant', '265mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 6: Bone Marrow Biopsy Needle — Jamshidi
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-006', 'bone-marrow-biopsy-needle-jamshidi', 'Bone Marrow Biopsy Needle — Jamshidi', 'active', 'Bone Marrow Biopsy Needle — Jamshidi. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-1.jpg', 'Bone Marrow Biopsy Needle — Jamshidi - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-006', 'Standard Variant', '100mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 7: Bronchial Biopsy Forceps — Alligator Jaw
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-007', 'bronchial-biopsy-forceps-alligator-jaw', 'Bronchial Biopsy Forceps — Alligator Jaw', 'active', 'Bronchial Biopsy Forceps — Alligator Jaw. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-2.jpg', 'Bronchial Biopsy Forceps — Alligator Jaw - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-007', 'Standard Variant', '600mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Curettes (curettes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Curettes', 'curettes', '', 'Precision handcrafted curettes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 8: Volkmann Spoon Curette — Size 1 (Sharp)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-001', 'volkmann-spoon-curette-size-1-sharp', 'Volkmann Spoon Curette — Size 1 (Sharp)', 'active', 'Volkmann Spoon Curette — Size 1 (Sharp). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-1.jpg', 'Volkmann Spoon Curette — Size 1 (Sharp) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-001', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 9: Volkmann Spoon Curette — Size 3 (Sharp)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-002', 'volkmann-spoon-curette-size-3-sharp', 'Volkmann Spoon Curette — Size 3 (Sharp)', 'active', 'Volkmann Spoon Curette — Size 3 (Sharp). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-2.jpg', 'Volkmann Spoon Curette — Size 3 (Sharp) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-002', 'Standard Variant', '260mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 10: Spratt Bone Curette — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-003', 'spratt-bone-curette-3-mm', 'Spratt Bone Curette — 3 mm', 'active', 'Spratt Bone Curette — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-3.jpg', 'Spratt Bone Curette — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-003', 'Standard Variant', '240mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 11: Bruns Bone Curette — 5 mm Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-004', 'bruns-bone-curette-5-mm-straight', 'Bruns Bone Curette — 5 mm Straight', 'active', 'Bruns Bone Curette — 5 mm Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-4.jpg', 'Bruns Bone Curette — 5 mm Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-004', 'Standard Variant', '245mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 12: Uterine Curette — Sharp, Small (4 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-005', 'uterine-curette-sharp-small-4-mm', 'Uterine Curette — Sharp, Small (4 mm)', 'active', 'Uterine Curette — Sharp, Small (4 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-5.jpg', 'Uterine Curette — Sharp, Small (4 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-005', 'Standard Variant', '280mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 13: Uterine Curette — Blunt, Medium (6 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-006', 'uterine-curette-blunt-medium-6-mm', 'Uterine Curette — Blunt, Medium (6 mm)', 'active', 'Uterine Curette — Blunt, Medium (6 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-1.jpg', 'Uterine Curette — Blunt, Medium (6 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-006', 'Standard Variant', '280mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 14: Sims Double-Ended Curette
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-007', 'sims-double-ended-curette', 'Sims Double-Ended Curette', 'active', 'Sims Double-Ended Curette. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-2.jpg', 'Sims Double-Ended Curette - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-007', 'Standard Variant', '270mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 15: Hartmann Ear Curette — Angled
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-008', 'hartmann-ear-curette-angled', 'Hartmann Ear Curette — Angled', 'active', 'Hartmann Ear Curette — Angled. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-3.jpg', 'Hartmann Ear Curette — Angled - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-008', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Extractors (extractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Extractors', 'extractors', '', 'Precision handcrafted extractors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 16: Tooth Extraction Forceps — Lower Molars
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-001', 'tooth-extraction-forceps-lower-molars', 'Tooth Extraction Forceps — Lower Molars', 'active', 'Tooth Extraction Forceps — Lower Molars. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-1.jpg', 'Tooth Extraction Forceps — Lower Molars - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-001', 'Standard Variant', '175mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 17: Tooth Extraction Forceps — Upper Incisors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-002', 'tooth-extraction-forceps-upper-incisors', 'Tooth Extraction Forceps — Upper Incisors', 'active', 'Tooth Extraction Forceps — Upper Incisors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-2.jpg', 'Tooth Extraction Forceps — Upper Incisors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-002', 'Standard Variant', '170mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 18: Tooth Extraction Forceps — Upper Wisdom
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-003', 'tooth-extraction-forceps-upper-wisdom', 'Tooth Extraction Forceps — Upper Wisdom', 'active', 'Tooth Extraction Forceps — Upper Wisdom. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-3.jpg', 'Tooth Extraction Forceps — Upper Wisdom - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-003', 'Standard Variant', '175mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 19: Foreign Body Forceps — Magill
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-004', 'foreign-body-forceps-magill', 'Foreign Body Forceps — Magill', 'active', 'Foreign Body Forceps — Magill. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-4.jpg', 'Foreign Body Forceps — Magill - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-004', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 20: Sinus Forceps — Lister
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-005', 'sinus-forceps-lister', 'Sinus Forceps — Lister', 'active', 'Sinus Forceps — Lister. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-5.jpg', 'Sinus Forceps — Lister - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-005', 'Standard Variant', '185mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 21: Stone Grasper Forceps — 3-Prong
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-006', 'stone-grasper-forceps-3-prong', 'Stone Grasper Forceps — 3-Prong', 'active', 'Stone Grasper Forceps — 3-Prong. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-1.jpg', 'Stone Grasper Forceps — 3-Prong - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-006', 'Standard Variant', '240mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Instrument Accessories (instrument-accessories)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Instrument Accessories', 'instrument-accessories', '', 'Precision handcrafted instrument accessories manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 22: Kidney Dish — Small 250 ml
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-001', 'kidney-dish-small-250-ml', 'Kidney Dish — Small 250 ml', 'active', 'Kidney Dish — Small 250 ml. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-1.jpg', 'Kidney Dish — Small 250 ml - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-001', 'Standard Variant', '100mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 23: Kidney Dish — Large 500 ml
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-002', 'kidney-dish-large-500-ml', 'Kidney Dish — Large 500 ml', 'active', 'Kidney Dish — Large 500 ml. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-2.jpg', 'Kidney Dish — Large 500 ml - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-002', 'Standard Variant', '130mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 24: Instrument Tray — Flat, 300 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-003', 'instrument-tray-flat-300-mm', 'Instrument Tray — Flat, 300 mm', 'active', 'Instrument Tray — Flat, 300 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-3.jpg', 'Instrument Tray — Flat, 300 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-003', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 25: Instrument Tray — Perforated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-004', 'instrument-tray-perforated', 'Instrument Tray — Perforated', 'active', 'Instrument Tray — Perforated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-4.jpg', 'Instrument Tray — Perforated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-004', 'Standard Variant', '200mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 26: Sponge Holding Forceps — Rampley
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-005', 'sponge-holding-forceps-rampley', 'Sponge Holding Forceps — Rampley', 'active', 'Sponge Holding Forceps — Rampley. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-5.jpg', 'Sponge Holding Forceps — Rampley - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-005', 'Standard Variant', '240mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 27: Towel Clip — Cross-Action (Peers)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-006', 'towel-clip-cross-action-peers', 'Towel Clip — Cross-Action (Peers)', 'active', 'Towel Clip — Cross-Action (Peers). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-1.jpg', 'Towel Clip — Cross-Action (Peers) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-006', 'Standard Variant', '95mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 28: Blade Remover — Safety Scalpel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-007', 'blade-remover-safety-scalpel', 'Blade Remover — Safety Scalpel', 'active', 'Blade Remover — Safety Scalpel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-2.jpg', 'Blade Remover — Safety Scalpel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-007', 'Standard Variant', '85mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 29: Needle Counter — Magnetic Tray
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-008', 'needle-counter-magnetic-tray', 'Needle Counter — Magnetic Tray', 'active', 'Needle Counter — Magnetic Tray. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-3.jpg', 'Needle Counter — Magnetic Tray - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-008', 'Standard Variant', '100mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Needle Holders (needle-holders)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Needle Holders', 'needle-holders', '', 'Precision handcrafted needle holders manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 30: Mayo-Hegar Needle Holder — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-001', 'mayo-hegar-needle-holder-standard', 'Mayo-Hegar Needle Holder — Standard', 'active', 'Mayo-Hegar Needle Holder — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-1.jpg', 'Mayo-Hegar Needle Holder — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-001', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 31: Mayo-Hegar Needle Holder — TC
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-002', 'mayo-hegar-needle-holder-tc', 'Mayo-Hegar Needle Holder — TC', 'active', 'Mayo-Hegar Needle Holder — TC. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-2.jpg', 'Mayo-Hegar Needle Holder — TC - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-002', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 32: Crile-Wood Needle Holder — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-003', 'crile-wood-needle-holder-fine', 'Crile-Wood Needle Holder — Fine', 'active', 'Crile-Wood Needle Holder — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-3.jpg', 'Crile-Wood Needle Holder — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-003', 'Standard Variant', '150mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 33: Ryder Needle Holder — Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-004', 'ryder-needle-holder-long', 'Ryder Needle Holder — Long', 'active', 'Ryder Needle Holder — Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-4.jpg', 'Ryder Needle Holder — Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-004', 'Standard Variant', '185mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 34: Castroviejo Needle Holder — Spring
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-005', 'castroviejo-needle-holder-spring', 'Castroviejo Needle Holder — Spring', 'active', 'Castroviejo Needle Holder — Spring. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-5.jpg', 'Castroviejo Needle Holder — Spring - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-005', 'Standard Variant', '140mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 35: Mathieu Needle Holder — Side-Locking
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-006', 'mathieu-needle-holder-side-locking', 'Mathieu Needle Holder — Side-Locking', 'active', 'Mathieu Needle Holder — Side-Locking. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-1.jpg', 'Mathieu Needle Holder — Side-Locking - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-006', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 36: Olsen-Hegar Needle Holder + Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-007', 'olsen-hegar-needle-holder-scissors', 'Olsen-Hegar Needle Holder + Scissors', 'active', 'Olsen-Hegar Needle Holder + Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-2.jpg', 'Olsen-Hegar Needle Holder + Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-007', 'Standard Variant', '140mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Retractors (retractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Retractors', 'retractors', '', 'Precision handcrafted retractors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 37: Weitlaner Self-Retaining Retractor — Small
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-001', 'weitlaner-self-retaining-retractor-small', 'Weitlaner Self-Retaining Retractor — Small', 'active', 'Weitlaner Self-Retaining Retractor — Small. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-1.jpg', 'Weitlaner Self-Retaining Retractor — Small - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-001', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 38: Weitlaner Self-Retaining Retractor — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-002', 'weitlaner-self-retaining-retractor-large', 'Weitlaner Self-Retaining Retractor — Large', 'active', 'Weitlaner Self-Retaining Retractor — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-2.jpg', 'Weitlaner Self-Retaining Retractor — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-002', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 39: Gelpi Self-Retaining Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-003', 'gelpi-self-retaining-retractor', 'Gelpi Self-Retaining Retractor', 'active', 'Gelpi Self-Retaining Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-3.jpg', 'Gelpi Self-Retaining Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-003', 'Standard Variant', '145mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 40: Balfour Abdominal Retractor — Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-004', 'balfour-abdominal-retractor-blade', 'Balfour Abdominal Retractor — Blade', 'active', 'Balfour Abdominal Retractor — Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-4.jpg', 'Balfour Abdominal Retractor — Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-004', 'Standard Variant', '300mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 41: Langenbeck Hand Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-005', 'langenbeck-hand-retractor', 'Langenbeck Hand Retractor', 'active', 'Langenbeck Hand Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-5.jpg', 'Langenbeck Hand Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-005', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 42: US Army Retractor — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-006', 'us-army-retractor-double-ended', 'US Army Retractor — Double-Ended', 'active', 'US Army Retractor — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-1.jpg', 'US Army Retractor — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-006', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 43: Volkmann Rake Retractor — 4-Prong Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-007', 'volkmann-rake-retractor-4-prong-sharp', 'Volkmann Rake Retractor — 4-Prong Sharp', 'active', 'Volkmann Rake Retractor — 4-Prong Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-2.jpg', 'Volkmann Rake Retractor — 4-Prong Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-007', 'Standard Variant', '210mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 44: Volkmann Rake Retractor — 6-Prong Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-008', 'volkmann-rake-retractor-6-prong-blunt', 'Volkmann Rake Retractor — 6-Prong Blunt', 'active', 'Volkmann Rake Retractor — 6-Prong Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-3.jpg', 'Volkmann Rake Retractor — 6-Prong Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-008', 'Standard Variant', '210mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Sounds (sounds)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Sounds', 'sounds', '', 'Precision handcrafted sounds manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 45: Sims Uterine Sound — Graduated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-001', 'sims-uterine-sound-graduated', 'Sims Uterine Sound — Graduated', 'active', 'Sims Uterine Sound — Graduated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-1.jpg', 'Sims Uterine Sound — Graduated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-001', 'Standard Variant', '310mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 46: Malleable Uterine Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-002', 'malleable-uterine-sound', 'Malleable Uterine Sound', 'active', 'Malleable Uterine Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-2.jpg', 'Malleable Uterine Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-002', 'Standard Variant', '310mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 47: Olive-Tipped Uterine Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-003', 'olive-tipped-uterine-sound', 'Olive-Tipped Uterine Sound', 'active', 'Olive-Tipped Uterine Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-3.jpg', 'Olive-Tipped Uterine Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-003', 'Standard Variant', '305mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 48: Bozeman Uterine Dressing Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-004', 'bozeman-uterine-dressing-forceps', 'Bozeman Uterine Dressing Forceps', 'active', 'Bozeman Uterine Dressing Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-4.jpg', 'Bozeman Uterine Dressing Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-004', 'Standard Variant', '270mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 49: Simon Uterine Curettage Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-005', 'simon-uterine-curettage-sound', 'Simon Uterine Curettage Sound', 'active', 'Simon Uterine Curettage Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-5.jpg', 'Simon Uterine Curettage Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-005', 'Standard Variant', '295mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Calipers (calipers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Calipers', 'calipers', '', 'Precision handcrafted calipers manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 50: Vernier Caliper — Surgical, 150 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-001', 'vernier-caliper-surgical-150-mm', 'Vernier Caliper — Surgical, 150 mm', 'active', 'Vernier Caliper — Surgical, 150 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-1.jpg', 'Vernier Caliper — Surgical, 150 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-001', 'Standard Variant', '150mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 51: Castroviejo Caliper — Ophthalmic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-002', 'castroviejo-caliper-ophthalmic', 'Castroviejo Caliper — Ophthalmic', 'active', 'Castroviejo Caliper — Ophthalmic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-2.jpg', 'Castroviejo Caliper — Ophthalmic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-002', 'Standard Variant', '90mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 52: Jameson Caliper — Ophthalmic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-003', 'jameson-caliper-ophthalmic', 'Jameson Caliper — Ophthalmic', 'active', 'Jameson Caliper — Ophthalmic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-3.jpg', 'Jameson Caliper — Ophthalmic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-003', 'Standard Variant', '90mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 53: Martin Bone Graft Caliper
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-004', 'martin-bone-graft-caliper', 'Martin Bone Graft Caliper', 'active', 'Martin Bone Graft Caliper. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-4.jpg', 'Martin Bone Graft Caliper - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-004', 'Standard Variant', '130mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 54: Weitlaner Depth Gauge
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-005', 'weitlaner-depth-gauge', 'Weitlaner Depth Gauge', 'active', 'Weitlaner Depth Gauge. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-5.jpg', 'Weitlaner Depth Gauge - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-005', 'Standard Variant', '120mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Cutters & Pliers (cutters-pliers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Cutters & Pliers', 'cutters-pliers', '', 'Precision handcrafted cutters & pliers manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 55: Liston Bone Cutting Forceps — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-001', 'liston-bone-cutting-forceps-straight', 'Liston Bone Cutting Forceps — Straight', 'active', 'Liston Bone Cutting Forceps — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-1.jpg', 'Liston Bone Cutting Forceps — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-001', 'Standard Variant', '170mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 56: Liston Bone Cutting Forceps — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-002', 'liston-bone-cutting-forceps-curved', 'Liston Bone Cutting Forceps — Curved', 'active', 'Liston Bone Cutting Forceps — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-2.jpg', 'Liston Bone Cutting Forceps — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-002', 'Standard Variant', '170mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 57: Wire Cutter — Heavy Orthopaedic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-003', 'wire-cutter-heavy-orthopaedic', 'Wire Cutter — Heavy Orthopaedic', 'active', 'Wire Cutter — Heavy Orthopaedic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-3.jpg', 'Wire Cutter — Heavy Orthopaedic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-003', 'Standard Variant', '155mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 58: Rib Shears — Stille Horgan
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-004', 'rib-shears-stille-horgan', 'Rib Shears — Stille Horgan', 'active', 'Rib Shears — Stille Horgan. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-4.jpg', 'Rib Shears — Stille Horgan - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-004', 'Standard Variant', '230mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 59: Nail Nipper — Double-Spring
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-005', 'nail-nipper-double-spring', 'Nail Nipper — Double-Spring', 'active', 'Nail Nipper — Double-Spring. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-5.jpg', 'Nail Nipper — Double-Spring - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-005', 'Standard Variant', '130mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 60: Plaster Shears — Wolff
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-006', 'plaster-shears-wolff', 'Plaster Shears — Wolff', 'active', 'Plaster Shears — Wolff. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-1.jpg', 'Plaster Shears — Wolff - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-006', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Forceps (forceps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Forceps', 'forceps', '', 'Precision handcrafted forceps manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 61: Adson Tissue Forceps — 1×2 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-001', 'adson-tissue-forceps-1-2-teeth', 'Adson Tissue Forceps — 1×2 Teeth', 'active', 'Adson Tissue Forceps — 1×2 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-1.jpg', 'Adson Tissue Forceps — 1×2 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-001', 'Standard Variant', '120mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 62: Adson Tissue Forceps — Plain (No Teeth)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-002', 'adson-tissue-forceps-plain-no-teeth', 'Adson Tissue Forceps — Plain (No Teeth)', 'active', 'Adson Tissue Forceps — Plain (No Teeth). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-2.jpg', 'Adson Tissue Forceps — Plain (No Teeth) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-002', 'Standard Variant', '120mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 63: DeBakey Atraumatic Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-003', 'debakey-atraumatic-forceps', 'DeBakey Atraumatic Forceps', 'active', 'DeBakey Atraumatic Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-3.jpg', 'DeBakey Atraumatic Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-003', 'Standard Variant', '180mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 64: Russian Tissue Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-004', 'russian-tissue-forceps', 'Russian Tissue Forceps', 'active', 'Russian Tissue Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-4.jpg', 'Russian Tissue Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-004', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 65: Bonney Tissue Forceps — 1×2 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-005', 'bonney-tissue-forceps-1-2-teeth', 'Bonney Tissue Forceps — 1×2 Teeth', 'active', 'Bonney Tissue Forceps — 1×2 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-5.jpg', 'Bonney Tissue Forceps — 1×2 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-005', 'Standard Variant', '185mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 66: Brown-Adson Forceps — 7×7 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-006', 'brown-adson-forceps-7-7-teeth', 'Brown-Adson Forceps — 7×7 Teeth', 'active', 'Brown-Adson Forceps — 7×7 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-1.jpg', 'Brown-Adson Forceps — 7×7 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-006', 'Standard Variant', '120mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 67: Ferris-Smith Tissue Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-007', 'ferris-smith-tissue-forceps', 'Ferris-Smith Tissue Forceps', 'active', 'Ferris-Smith Tissue Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-2.jpg', 'Ferris-Smith Tissue Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-007', 'Standard Variant', '190mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 68: Kelly Hemostatic Forceps — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-008', 'kelly-hemostatic-forceps-straight', 'Kelly Hemostatic Forceps — Straight', 'active', 'Kelly Hemostatic Forceps — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-3.jpg', 'Kelly Hemostatic Forceps — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-008', 'Standard Variant', '140mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 69: Kelly Hemostatic Forceps — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-009', 'kelly-hemostatic-forceps-curved', 'Kelly Hemostatic Forceps — Curved', 'active', 'Kelly Hemostatic Forceps — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-4.jpg', 'Kelly Hemostatic Forceps — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-009', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 70: Mosquito Forceps — Straight, Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-010', 'mosquito-forceps-straight-fine', 'Mosquito Forceps — Straight, Fine', 'active', 'Mosquito Forceps — Straight, Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-5.jpg', 'Mosquito Forceps — Straight, Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-010', 'Standard Variant', '125mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Scalpel (knives-scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Scalpel', 'knives-scalpel', '', 'Precision handcrafted knives & scalpel manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 71: Bard-Parker Handle No. 3
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-001', 'bard-parker-handle-no-3', 'Bard-Parker Handle No. 3', 'active', 'Bard-Parker Handle No. 3. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-1.jpg', 'Bard-Parker Handle No. 3 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-001', 'Standard Variant', '125mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 72: Bard-Parker Handle No. 4
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-002', 'bard-parker-handle-no-4', 'Bard-Parker Handle No. 4', 'active', 'Bard-Parker Handle No. 4. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-2.jpg', 'Bard-Parker Handle No. 4 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-002', 'Standard Variant', '135mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 73: Bard-Parker Handle No. 7
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-003', 'bard-parker-handle-no-7', 'Bard-Parker Handle No. 7', 'active', 'Bard-Parker Handle No. 7. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-3.jpg', 'Bard-Parker Handle No. 7 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-003', 'Standard Variant', '155mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 74: Bard-Parker Handle No. 4L — Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-004', 'bard-parker-handle-no-4l-long', 'Bard-Parker Handle No. 4L — Long', 'active', 'Bard-Parker Handle No. 4L — Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-4.jpg', 'Bard-Parker Handle No. 4L — Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-004', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 75: Beaver Knife Handle — Round Grip
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-005', 'beaver-knife-handle-round-grip', 'Beaver Knife Handle — Round Grip', 'active', 'Beaver Knife Handle — Round Grip. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-5.jpg', 'Beaver Knife Handle — Round Grip - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-005', 'Standard Variant', '115mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 76: Amputation Knife Handle — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-006', 'amputation-knife-handle-large', 'Amputation Knife Handle — Large', 'active', 'Amputation Knife Handle — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-1.jpg', 'Amputation Knife Handle — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-006', 'Standard Variant', '175mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Blades (knives-blades)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Blades', 'knives-blades', '', 'Precision handcrafted knives & blades manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 77: Surgical Blade No. 10
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-001', 'surgical-blade-no-10', 'Surgical Blade No. 10', 'active', 'Surgical Blade No. 10. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-1.jpg', 'Surgical Blade No. 10 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-001', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 78: Surgical Blade No. 11
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-002', 'surgical-blade-no-11', 'Surgical Blade No. 11', 'active', 'Surgical Blade No. 11. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-2.jpg', 'Surgical Blade No. 11 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-002', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 79: Surgical Blade No. 12
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-003', 'surgical-blade-no-12', 'Surgical Blade No. 12', 'active', 'Surgical Blade No. 12. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-3.jpg', 'Surgical Blade No. 12 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-003', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 80: Surgical Blade No. 15
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-004', 'surgical-blade-no-15', 'Surgical Blade No. 15', 'active', 'Surgical Blade No. 15. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-4.jpg', 'Surgical Blade No. 15 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-004', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 81: Surgical Blade No. 20
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-005', 'surgical-blade-no-20', 'Surgical Blade No. 20', 'active', 'Surgical Blade No. 20. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-5.jpg', 'Surgical Blade No. 20 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-005', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 82: Surgical Blade No. 22
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-006', 'surgical-blade-no-22', 'Surgical Blade No. 22', 'active', 'Surgical Blade No. 22. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-1.jpg', 'Surgical Blade No. 22 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-006', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 83: Surgical Blade No. 23
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-007', 'surgical-blade-no-23', 'Surgical Blade No. 23', 'active', 'Surgical Blade No. 23. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-2.jpg', 'Surgical Blade No. 23 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-007', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Probes (probes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Probes', 'probes', '', 'Precision handcrafted probes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 84: Bowman Lacrimal Probe — Size 1/2
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-001', 'bowman-lacrimal-probe-size-1-2', 'Bowman Lacrimal Probe — Size 1/2', 'active', 'Bowman Lacrimal Probe — Size 1/2. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-1.jpg', 'Bowman Lacrimal Probe — Size 1/2 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-001', 'Standard Variant', '145mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 85: Bowman Lacrimal Probe — Size 5/6
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-002', 'bowman-lacrimal-probe-size-5-6', 'Bowman Lacrimal Probe — Size 5/6', 'active', 'Bowman Lacrimal Probe — Size 5/6. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-2.jpg', 'Bowman Lacrimal Probe — Size 5/6 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-002', 'Standard Variant', '145mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 86: Grooved Director & Tongue Tie
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-003', 'grooved-director-tongue-tie', 'Grooved Director & Tongue Tie', 'active', 'Grooved Director & Tongue Tie. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-3.jpg', 'Grooved Director & Tongue Tie - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-003', 'Standard Variant', '170mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 87: Sinus Probe — Straight, Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-004', 'sinus-probe-straight-blunt', 'Sinus Probe — Straight, Blunt', 'active', 'Sinus Probe — Straight, Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-4.jpg', 'Sinus Probe — Straight, Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-004', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 88: Sinus Probe — Malleable, Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-005', 'sinus-probe-malleable-blunt', 'Sinus Probe — Malleable, Blunt', 'active', 'Sinus Probe — Malleable, Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-5.jpg', 'Sinus Probe — Malleable, Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-005', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 89: Eye Probe — Ziegler
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-006', 'eye-probe-ziegler', 'Eye Probe — Ziegler', 'active', 'Eye Probe — Ziegler. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-1.jpg', 'Eye Probe — Ziegler - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-006', 'Standard Variant', '130mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Rongeurs (rongeurs)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Rongeurs', 'rongeurs', '', 'Precision handcrafted rongeurs manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 90: Luer Bone Rongeur — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-001', 'luer-bone-rongeur-straight', 'Luer Bone Rongeur — Straight', 'active', 'Luer Bone Rongeur — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-1.jpg', 'Luer Bone Rongeur — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-001', 'Standard Variant', '190mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 91: Luer Bone Rongeur — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-002', 'luer-bone-rongeur-curved', 'Luer Bone Rongeur — Curved', 'active', 'Luer Bone Rongeur — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-2.jpg', 'Luer Bone Rongeur — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-002', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 92: Böhler Rongeur — Double Action
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-003', 'b-hler-rongeur-double-action', 'Böhler Rongeur — Double Action', 'active', 'Böhler Rongeur — Double Action. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-3.jpg', 'Böhler Rongeur — Double Action - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-003', 'Standard Variant', '150mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 93: Kerrison Rongeur — 2 mm Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-004', 'kerrison-rongeur-2-mm-punch', 'Kerrison Rongeur — 2 mm Punch', 'active', 'Kerrison Rongeur — 2 mm Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-4.jpg', 'Kerrison Rongeur — 2 mm Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-004', 'Standard Variant', '180mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 94: Kerrison Rongeur — 4 mm Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-005', 'kerrison-rongeur-4-mm-punch', 'Kerrison Rongeur — 4 mm Punch', 'active', 'Kerrison Rongeur — 4 mm Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-5.jpg', 'Kerrison Rongeur — 4 mm Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-005', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 95: Stille Bone Rongeur — Heavy
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-006', 'stille-bone-rongeur-heavy', 'Stille Bone Rongeur — Heavy', 'active', 'Stille Bone Rongeur — Heavy. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-1.jpg', 'Stille Bone Rongeur — Heavy - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-006', 'Standard Variant', '220mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 96: Duckbill Rongeur
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-007', 'duckbill-rongeur', 'Duckbill Rongeur', 'active', 'Duckbill Rongeur. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-2.jpg', 'Duckbill Rongeur - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-007', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Chisel & Osteotome (chisel-osteotome)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Chisel & Osteotome', 'chisel-osteotome', '', 'Precision handcrafted chisel & osteotome manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 97: Stille Bone Chisel — 6 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-001', 'stille-bone-chisel-6-mm', 'Stille Bone Chisel — 6 mm', 'active', 'Stille Bone Chisel — 6 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-1.jpg', 'Stille Bone Chisel — 6 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-001', 'Standard Variant', '200mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 98: Stille Bone Chisel — 12 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-002', 'stille-bone-chisel-12-mm', 'Stille Bone Chisel — 12 mm', 'active', 'Stille Bone Chisel — 12 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-2.jpg', 'Stille Bone Chisel — 12 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-002', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 99: Stille Bone Chisel — 20 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-003', 'stille-bone-chisel-20-mm', 'Stille Bone Chisel — 20 mm', 'active', 'Stille Bone Chisel — 20 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-3.jpg', 'Stille Bone Chisel — 20 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-003', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 100: Lambotte Osteotome — 8 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-004', 'lambotte-osteotome-8-mm', 'Lambotte Osteotome — 8 mm', 'active', 'Lambotte Osteotome — 8 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-4.jpg', 'Lambotte Osteotome — 8 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-004', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 101: Lambotte Osteotome — 15 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-005', 'lambotte-osteotome-15-mm', 'Lambotte Osteotome — 15 mm', 'active', 'Lambotte Osteotome — 15 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-5.jpg', 'Lambotte Osteotome — 15 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-005', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 102: Lambotte Osteotome — 20 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-006', 'lambotte-osteotome-20-mm', 'Lambotte Osteotome — 20 mm', 'active', 'Lambotte Osteotome — 20 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-1.jpg', 'Lambotte Osteotome — 20 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-006', 'Standard Variant', '250mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 103: Curved Osteotome — Gouge Type
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-007', 'curved-osteotome-gouge-type', 'Curved Osteotome — Gouge Type', 'active', 'Curved Osteotome — Gouge Type. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-2.jpg', 'Curved Osteotome — Gouge Type - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-007', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 104: Alexander Mastoid Chisel — 7 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-008', 'alexander-mastoid-chisel-7-mm', 'Alexander Mastoid Chisel — 7 mm', 'active', 'Alexander Mastoid Chisel — 7 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-3.jpg', 'Alexander Mastoid Chisel — 7 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-008', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Dilators (dilators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Dilators', 'dilators', '', 'Precision handcrafted dilators manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 105: Hegar Uterine Dilator — Size 3/4
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-001', 'hegar-uterine-dilator-size-3-4', 'Hegar Uterine Dilator — Size 3/4', 'active', 'Hegar Uterine Dilator — Size 3/4. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-1.jpg', 'Hegar Uterine Dilator — Size 3/4 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-001', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 106: Hegar Uterine Dilator — Size 7/8
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-002', 'hegar-uterine-dilator-size-7-8', 'Hegar Uterine Dilator — Size 7/8', 'active', 'Hegar Uterine Dilator — Size 7/8. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-2.jpg', 'Hegar Uterine Dilator — Size 7/8 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-002', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 107: Hegar Uterine Dilator — Size 13/14
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-003', 'hegar-uterine-dilator-size-13-14', 'Hegar Uterine Dilator — Size 13/14', 'active', 'Hegar Uterine Dilator — Size 13/14. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-3.jpg', 'Hegar Uterine Dilator — Size 13/14 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-003', 'Standard Variant', '200mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 108: Pratt Uterine Dilator — Size 13 French
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-004', 'pratt-uterine-dilator-size-13-french', 'Pratt Uterine Dilator — Size 13 French', 'active', 'Pratt Uterine Dilator — Size 13 French. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-4.jpg', 'Pratt Uterine Dilator — Size 13 French - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-004', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 109: Goodell Uterine Dilator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-005', 'goodell-uterine-dilator', 'Goodell Uterine Dilator', 'active', 'Goodell Uterine Dilator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-5.jpg', 'Goodell Uterine Dilator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-005', 'Standard Variant', '255mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 110: Hanks Uterine Dilator — Set of 3
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-006', 'hanks-uterine-dilator-set-of-3', 'Hanks Uterine Dilator — Set of 3', 'active', 'Hanks Uterine Dilator — Set of 3. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-1.jpg', 'Hanks Uterine Dilator — Set of 3 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-006', 'Standard Variant', '255mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hammers & Mallets (hammers-mallets)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hammers & Mallets', 'hammers-mallets', '', 'Precision handcrafted hammers & mallets manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 111: Surgical Mallet — 225g, Solid Steel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-001', 'surgical-mallet-225g-solid-steel', 'Surgical Mallet — 225g, Solid Steel', 'active', 'Surgical Mallet — 225g, Solid Steel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-1.jpg', 'Surgical Mallet — 225g, Solid Steel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-001', 'Standard Variant', '250mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 112: Surgical Mallet — Nylon Face Insert
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-002', 'surgical-mallet-nylon-face-insert', 'Surgical Mallet — Nylon Face Insert', 'active', 'Surgical Mallet — Nylon Face Insert. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-2.jpg', 'Surgical Mallet — Nylon Face Insert - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-002', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 113: Bone Hammer — Lead-Filled
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-003', 'bone-hammer-lead-filled', 'Bone Hammer — Lead-Filled', 'active', 'Bone Hammer — Lead-Filled. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-3.jpg', 'Bone Hammer — Lead-Filled - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-003', 'Standard Variant', '265mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 114: Reflex Hammer — Taylor Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-004', 'reflex-hammer-taylor-pattern', 'Reflex Hammer — Taylor Pattern', 'active', 'Reflex Hammer — Taylor Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-4.jpg', 'Reflex Hammer — Taylor Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-004', 'Standard Variant', '285mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 115: Reflex Hammer — Babinski Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-005', 'reflex-hammer-babinski-pattern', 'Reflex Hammer — Babinski Pattern', 'active', 'Reflex Hammer — Babinski Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-5.jpg', 'Reflex Hammer — Babinski Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-005', 'Standard Variant', '320mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 116: Bone Impactor — T-Bar Handle
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-006', 'bone-impactor-t-bar-handle', 'Bone Impactor — T-Bar Handle', 'active', 'Bone Impactor — T-Bar Handle. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-1.jpg', 'Bone Impactor — T-Bar Handle - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-006', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Lid Plate (lid-plate)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Lid Plate', 'lid-plate', '', 'Precision handcrafted lid plate manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 117: Jaeger Lid Plate — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-001', 'jaeger-lid-plate-standard', 'Jaeger Lid Plate — Standard', 'active', 'Jaeger Lid Plate — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-1.jpg', 'Jaeger Lid Plate — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-001', 'Standard Variant', '65mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 118: Desmarres Lid Retractor — Small
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-002', 'desmarres-lid-retractor-small', 'Desmarres Lid Retractor — Small', 'active', 'Desmarres Lid Retractor — Small. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-2.jpg', 'Desmarres Lid Retractor — Small - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-002', 'Standard Variant', '130mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 119: Desmarres Lid Retractor — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-003', 'desmarres-lid-retractor-large', 'Desmarres Lid Retractor — Large', 'active', 'Desmarres Lid Retractor — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-3.jpg', 'Desmarres Lid Retractor — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-003', 'Standard Variant', '135mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 120: Castroviejo Lid Speculum
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-004', 'castroviejo-lid-speculum', 'Castroviejo Lid Speculum', 'active', 'Castroviejo Lid Speculum. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-4.jpg', 'Castroviejo Lid Speculum - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-004', 'Standard Variant', '55mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 121: Jaeger Lid Plate — Perforated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-005', 'jaeger-lid-plate-perforated', 'Jaeger Lid Plate — Perforated', 'active', 'Jaeger Lid Plate — Perforated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-5.jpg', 'Jaeger Lid Plate — Perforated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-005', 'Standard Variant', '65mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Punches & Snare (punches-snare)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Punches & Snare', 'punches-snare', '', 'Precision handcrafted punches & snare manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 122: Punch Biopsy Forceps — Oval Jaw
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-001', 'punch-biopsy-forceps-oval-jaw', 'Punch Biopsy Forceps — Oval Jaw', 'active', 'Punch Biopsy Forceps — Oval Jaw. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-1.jpg', 'Punch Biopsy Forceps — Oval Jaw - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-001', 'Standard Variant', '230mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 123: Tischler Cervical Biopsy Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-002', 'tischler-cervical-biopsy-punch', 'Tischler Cervical Biopsy Punch', 'active', 'Tischler Cervical Biopsy Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-2.jpg', 'Tischler Cervical Biopsy Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-002', 'Standard Variant', '280mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 124: Gellhorn Uterine Biopsy Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-003', 'gellhorn-uterine-biopsy-punch', 'Gellhorn Uterine Biopsy Punch', 'active', 'Gellhorn Uterine Biopsy Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-3.jpg', 'Gellhorn Uterine Biopsy Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-003', 'Standard Variant', '310mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 125: Nasal Polyp Snare — Wire Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-004', 'nasal-polyp-snare-wire-loop', 'Nasal Polyp Snare — Wire Loop', 'active', 'Nasal Polyp Snare — Wire Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-4.jpg', 'Nasal Polyp Snare — Wire Loop - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-004', 'Standard Variant', '200mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 126: Ear Polyp Snare — Small Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-005', 'ear-polyp-snare-small-loop', 'Ear Polyp Snare — Small Loop', 'active', 'Ear Polyp Snare — Small Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-5.jpg', 'Ear Polyp Snare — Small Loop - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-005', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 127: Ferris-Smith-Kerrison Punch — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-006', 'ferris-smith-kerrison-punch-3-mm', 'Ferris-Smith-Kerrison Punch — 3 mm', 'active', 'Ferris-Smith-Kerrison Punch — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-1.jpg', 'Ferris-Smith-Kerrison Punch — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-006', 'Standard Variant', '190mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scalpel (scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scalpel', 'scalpel', '', 'Precision handcrafted scalpel manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 128: Liston Amputating Scalpel — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-001', 'liston-amputating-scalpel-straight', 'Liston Amputating Scalpel — Straight', 'active', 'Liston Amputating Scalpel — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-1.jpg', 'Liston Amputating Scalpel — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-001', 'Standard Variant', '220mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 129: Tenotomy Knife — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-002', 'tenotomy-knife-straight', 'Tenotomy Knife — Straight', 'active', 'Tenotomy Knife — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-2.jpg', 'Tenotomy Knife — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-002', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 130: Myringotomy Knife — Lancet Tip
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-003', 'myringotomy-knife-lancet-tip', 'Myringotomy Knife — Lancet Tip', 'active', 'Myringotomy Knife — Lancet Tip. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-3.jpg', 'Myringotomy Knife — Lancet Tip - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-003', 'Standard Variant', '140mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 131: Beer Cataract Knife
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-004', 'beer-cataract-knife', 'Beer Cataract Knife', 'active', 'Beer Cataract Knife. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-4.jpg', 'Beer Cataract Knife - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-004', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 132: Paracentesis Trocar Knife
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-005', 'paracentesis-trocar-knife', 'Paracentesis Trocar Knife', 'active', 'Paracentesis Trocar Knife. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-5.jpg', 'Paracentesis Trocar Knife - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-005', 'Standard Variant', '150mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Suction Tubes (suction-tubes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Suction Tubes', 'suction-tubes', '', 'Precision handcrafted suction tubes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 133: Yankauer Suction Tube — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-001', 'yankauer-suction-tube-standard', 'Yankauer Suction Tube — Standard', 'active', 'Yankauer Suction Tube — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-1.jpg', 'Yankauer Suction Tube — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-001', 'Standard Variant', '280mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 134: Poole Abdominal Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-002', 'poole-abdominal-suction-tube', 'Poole Abdominal Suction Tube', 'active', 'Poole Abdominal Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-2.jpg', 'Poole Abdominal Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-002', 'Standard Variant', '240mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 135: Frazier Suction Tube — 8 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-003', 'frazier-suction-tube-8-fr', 'Frazier Suction Tube — 8 Fr', 'active', 'Frazier Suction Tube — 8 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-3.jpg', 'Frazier Suction Tube — 8 Fr - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-003', 'Standard Variant', '170mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 136: Frazier Suction Tube — 12 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-004', 'frazier-suction-tube-12-fr', 'Frazier Suction Tube — 12 Fr', 'active', 'Frazier Suction Tube — 12 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-4.jpg', 'Frazier Suction Tube — 12 Fr - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-004', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 137: Andrews-Pynchon Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-005', 'andrews-pynchon-suction-tube', 'Andrews-Pynchon Suction Tube', 'active', 'Andrews-Pynchon Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-5.jpg', 'Andrews-Pynchon Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-005', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 138: Baron Ear Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-006', 'baron-ear-suction-tube', 'Baron Ear Suction Tube', 'active', 'Baron Ear Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-1.jpg', 'Baron Ear Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-006', 'Standard Variant', '90mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Clamps (clamps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Clamps', 'clamps', '', 'Precision handcrafted clamps manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 139: Bulldog Clamp — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-001', 'bulldog-clamp-straight', 'Bulldog Clamp — Straight', 'active', 'Bulldog Clamp — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-1.jpg', 'Bulldog Clamp — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-001', 'Standard Variant', '45mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 140: Bulldog Clamp — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-002', 'bulldog-clamp-curved', 'Bulldog Clamp — Curved', 'active', 'Bulldog Clamp — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-2.jpg', 'Bulldog Clamp — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-002', 'Standard Variant', '45mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 141: Satinsky Partial-Occlusion Clamp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-003', 'satinsky-partial-occlusion-clamp', 'Satinsky Partial-Occlusion Clamp', 'active', 'Satinsky Partial-Occlusion Clamp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-3.jpg', 'Satinsky Partial-Occlusion Clamp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-003', 'Standard Variant', '185mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 142: Potts-Smith Clamp — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-004', 'potts-smith-clamp-fine', 'Potts-Smith Clamp — Fine', 'active', 'Potts-Smith Clamp — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-4.jpg', 'Potts-Smith Clamp — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-004', 'Standard Variant', '190mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 143: Kocher Intestinal Clamp — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-005', 'kocher-intestinal-clamp-straight', 'Kocher Intestinal Clamp — Straight', 'active', 'Kocher Intestinal Clamp — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-5.jpg', 'Kocher Intestinal Clamp — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-005', 'Standard Variant', '220mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 144: Doyen Bowel Clamp — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-006', 'doyen-bowel-clamp-curved', 'Doyen Bowel Clamp — Curved', 'active', 'Doyen Bowel Clamp — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-1.jpg', 'Doyen Bowel Clamp — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-006', 'Standard Variant', '240mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 145: Towel Clip — Backhaus Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-007', 'towel-clip-backhaus-pattern', 'Towel Clip — Backhaus Pattern', 'active', 'Towel Clip — Backhaus Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-2.jpg', 'Towel Clip — Backhaus Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-007', 'Standard Variant', '100mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Elevators (elevators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Elevators', 'elevators', '', 'Precision handcrafted elevators manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 146: Molt Periosteal Elevator — No. 9
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-001', 'molt-periosteal-elevator-no-9', 'Molt Periosteal Elevator — No. 9', 'active', 'Molt Periosteal Elevator — No. 9. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-1.jpg', 'Molt Periosteal Elevator — No. 9 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-001', 'Standard Variant', '170mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 147: Williger Periosteal Elevator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-002', 'williger-periosteal-elevator', 'Williger Periosteal Elevator', 'active', 'Williger Periosteal Elevator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-2.jpg', 'Williger Periosteal Elevator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-002', 'Standard Variant', '165mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 148: Howarth Periosteal Raspatory
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-003', 'howarth-periosteal-raspatory', 'Howarth Periosteal Raspatory', 'active', 'Howarth Periosteal Raspatory. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-3.jpg', 'Howarth Periosteal Raspatory - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-003', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 149: Goldman Fox Periosteal Elevator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-004', 'goldman-fox-periosteal-elevator', 'Goldman Fox Periosteal Elevator', 'active', 'Goldman Fox Periosteal Elevator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-4.jpg', 'Goldman Fox Periosteal Elevator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-004', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 150: Freer Septum Elevator — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-005', 'freer-septum-elevator-double-ended', 'Freer Septum Elevator — Double-Ended', 'active', 'Freer Septum Elevator — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-5.jpg', 'Freer Septum Elevator — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-005', 'Standard Variant', '185mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 151: Langenbeck Bone Elevator — Wide
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-006', 'langenbeck-bone-elevator-wide', 'Langenbeck Bone Elevator — Wide', 'active', 'Langenbeck Bone Elevator — Wide. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-1.jpg', 'Langenbeck Bone Elevator — Wide - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-006', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hooks (hooks)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hooks', 'hooks', '', 'Precision handcrafted hooks manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 152: Skin Hook — Single, Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-001', 'skin-hook-single-sharp', 'Skin Hook — Single, Sharp', 'active', 'Skin Hook — Single, Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-1.jpg', 'Skin Hook — Single, Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-001', 'Standard Variant', '155mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 153: Skin Hook — Double, Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-002', 'skin-hook-double-sharp', 'Skin Hook — Double, Sharp', 'active', 'Skin Hook — Double, Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-2.jpg', 'Skin Hook — Double, Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-002', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 154: Bone Hook — Single
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-003', 'bone-hook-single', 'Bone Hook — Single', 'active', 'Bone Hook — Single. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-3.jpg', 'Bone Hook — Single - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-003', 'Standard Variant', '200mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 155: Nerve Hook — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-004', 'nerve-hook-fine', 'Nerve Hook — Fine', 'active', 'Nerve Hook — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-4.jpg', 'Nerve Hook — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-004', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 156: Tracheal Hook — Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-005', 'tracheal-hook-sharp', 'Tracheal Hook — Sharp', 'active', 'Tracheal Hook — Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-5.jpg', 'Tracheal Hook — Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-005', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 157: Tendon Hook — Double
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-006', 'tendon-hook-double', 'Tendon Hook — Double', 'active', 'Tendon Hook — Double. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-1.jpg', 'Tendon Hook — Double - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-006', 'Standard Variant', '160mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Mirrors (mirrors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Mirrors', 'mirrors', '', 'Precision handcrafted mirrors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 158: Laryngeal Mirror — Size 2 (14 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-001', 'laryngeal-mirror-size-2-14-mm', 'Laryngeal Mirror — Size 2 (14 mm)', 'active', 'Laryngeal Mirror — Size 2 (14 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-1.jpg', 'Laryngeal Mirror — Size 2 (14 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-001', 'Standard Variant', '230mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 159: Laryngeal Mirror — Size 4 (20 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-002', 'laryngeal-mirror-size-4-20-mm', 'Laryngeal Mirror — Size 4 (20 mm)', 'active', 'Laryngeal Mirror — Size 4 (20 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-2.jpg', 'Laryngeal Mirror — Size 4 (20 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-002', 'Standard Variant', '230mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 160: Laryngeal Mirror — Size 6 (26 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-003', 'laryngeal-mirror-size-6-26-mm', 'Laryngeal Mirror — Size 6 (26 mm)', 'active', 'Laryngeal Mirror — Size 6 (26 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-3.jpg', 'Laryngeal Mirror — Size 6 (26 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-003', 'Standard Variant', '230mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 161: Nasal Mirror — Thudichum Speculum
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-004', 'nasal-mirror-thudichum-speculum', 'Nasal Mirror — Thudichum Speculum', 'active', 'Nasal Mirror — Thudichum Speculum. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-4.jpg', 'Nasal Mirror — Thudichum Speculum - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-004', 'Standard Variant', '75mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 162: Aural Speculum — Small (4 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-005', 'aural-speculum-small-4-mm', 'Aural Speculum — Small (4 mm)', 'active', 'Aural Speculum — Small (4 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-5.jpg', 'Aural Speculum — Small (4 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-005', 'Standard Variant', '50mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 163: Aural Speculum — Large (8 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-006', 'aural-speculum-large-8-mm', 'Aural Speculum — Large (8 mm)', 'active', 'Aural Speculum — Large (8 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-1.jpg', 'Aural Speculum — Large (8 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-006', 'Standard Variant', '55mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 164: Posterior Pharyngeal Mirror
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-007', 'posterior-pharyngeal-mirror', 'Posterior Pharyngeal Mirror', 'active', 'Posterior Pharyngeal Mirror. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-2.jpg', 'Posterior Pharyngeal Mirror - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-007', 'Standard Variant', '240mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Raspatory (raspatory)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Raspatory', 'raspatory', '', 'Precision handcrafted raspatory manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 165: Farabeuf Raspatory — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-001', 'farabeuf-raspatory-double-ended', 'Farabeuf Raspatory — Double-Ended', 'active', 'Farabeuf Raspatory — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-1.jpg', 'Farabeuf Raspatory — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-001', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 166: Langenbeck Raspatory — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-002', 'langenbeck-raspatory-straight', 'Langenbeck Raspatory — Straight', 'active', 'Langenbeck Raspatory — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-2.jpg', 'Langenbeck Raspatory — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-002', 'Standard Variant', '175mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 167: Cobb Spinal Raspatory — ¾ inch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-003', 'cobb-spinal-raspatory-inch', 'Cobb Spinal Raspatory — ¾ inch', 'active', 'Cobb Spinal Raspatory — ¾ inch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-3.jpg', 'Cobb Spinal Raspatory — ¾ inch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-003', 'Standard Variant', '175mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 168: Key Periosteal Elevator — Thin
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-004', 'key-periosteal-elevator-thin', 'Key Periosteal Elevator — Thin', 'active', 'Key Periosteal Elevator — Thin. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-4.jpg', 'Key Periosteal Elevator — Thin - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-004', 'Standard Variant', '160mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 169: Freer Elevator — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-005', 'freer-elevator-double-ended', 'Freer Elevator — Double-Ended', 'active', 'Freer Elevator — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-5.jpg', 'Freer Elevator — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-005', 'Standard Variant', '185mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 170: Bristow Elevator — Angled Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-006', 'bristow-elevator-angled-blade', 'Bristow Elevator — Angled Blade', 'active', 'Bristow Elevator — Angled Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-1.jpg', 'Bristow Elevator — Angled Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-006', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scissors & Shears (scissors-shears)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scissors & Shears', 'scissors-shears', '', 'Precision handcrafted scissors & shears manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 171: Mayo Dissecting Scissors — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-001', 'mayo-dissecting-scissors-straight', 'Mayo Dissecting Scissors — Straight', 'active', 'Mayo Dissecting Scissors — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-1.jpg', 'Mayo Dissecting Scissors — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-001', 'Standard Variant', '140mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 172: Mayo Dissecting Scissors — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-002', 'mayo-dissecting-scissors-curved', 'Mayo Dissecting Scissors — Curved', 'active', 'Mayo Dissecting Scissors — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-2.jpg', 'Mayo Dissecting Scissors — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-002', 'Standard Variant', '140mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 173: Metzenbaum Scissors — Straight, Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-003', 'metzenbaum-scissors-straight-fine', 'Metzenbaum Scissors — Straight, Fine', 'active', 'Metzenbaum Scissors — Straight, Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-3.jpg', 'Metzenbaum Scissors — Straight, Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-003', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 174: Metzenbaum Scissors — Curved, Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-004', 'metzenbaum-scissors-curved-long', 'Metzenbaum Scissors — Curved, Long', 'active', 'Metzenbaum Scissors — Curved, Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-4.jpg', 'Metzenbaum Scissors — Curved, Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-004', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 175: Iris Scissors — Straight, Sharp-Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-005', 'iris-scissors-straight-sharp-sharp', 'Iris Scissors — Straight, Sharp-Sharp', 'active', 'Iris Scissors — Straight, Sharp-Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-5.jpg', 'Iris Scissors — Straight, Sharp-Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-005', 'Standard Variant', '115mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 176: Iris Scissors — Curved, Sharp-Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-006', 'iris-scissors-curved-sharp-sharp', 'Iris Scissors — Curved, Sharp-Sharp', 'active', 'Iris Scissors — Curved, Sharp-Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-1.jpg', 'Iris Scissors — Curved, Sharp-Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-006', 'Standard Variant', '115mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 177: Potts-Smith Cardiovascular Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-007', 'potts-smith-cardiovascular-scissors', 'Potts-Smith Cardiovascular Scissors', 'active', 'Potts-Smith Cardiovascular Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-2.jpg', 'Potts-Smith Cardiovascular Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-007', 'Standard Variant', '185mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 178: Lister Bandage Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-008', 'lister-bandage-scissors', 'Lister Bandage Scissors', 'active', 'Lister Bandage Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-3.jpg', 'Lister Bandage Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-008', 'Standard Variant', '180mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Tongue Depressor (tongue-depressor)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Tongue Depressor', 'tongue-depressor', '', 'Precision handcrafted tongue depressor manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 179: Tongue Depressor — Adult, Wide
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-001', 'tongue-depressor-adult-wide', 'Tongue Depressor — Adult, Wide', 'active', 'Tongue Depressor — Adult, Wide. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-1.jpg', 'Tongue Depressor — Adult, Wide - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-001', 'Standard Variant', '155mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 180: Tongue Depressor — Paediatric, Narrow
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-002', 'tongue-depressor-paediatric-narrow', 'Tongue Depressor — Paediatric, Narrow', 'active', 'Tongue Depressor — Paediatric, Narrow. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-2.jpg', 'Tongue Depressor — Paediatric, Narrow - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-002', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 181: Tongue Depressor with Light Channel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-003', 'tongue-depressor-with-light-channel', 'Tongue Depressor with Light Channel', 'active', 'Tongue Depressor with Light Channel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-3.jpg', 'Tongue Depressor with Light Channel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-003', 'Standard Variant', '155mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 182: Weider Tongue Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-004', 'weider-tongue-retractor', 'Weider Tongue Retractor', 'active', 'Weider Tongue Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-4.jpg', 'Weider Tongue Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-004', 'Standard Variant', '165mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 183: Davis Mouth Gag — Tongue Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-005', 'davis-mouth-gag-tongue-blade', 'Davis Mouth Gag — Tongue Blade', 'active', 'Davis Mouth Gag — Tongue Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-5.jpg', 'Davis Mouth Gag — Tongue Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-005', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

END $$;
