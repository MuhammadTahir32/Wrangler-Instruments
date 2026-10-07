-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 10: COMPREHENSIVE SEED DATA
-- Task: P3-11 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- 28 Categories × 5 Distinct SKUs (140 Unique Products) · Variants · Stock · Zones · Certificates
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

-- 4. SEED 28 CATEGORIES & 140 DISTINCT PRODUCTS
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
  VALUES ('Biopsy Instruments', 'biopsy-instruments', 'Gynecology & Oncology', 'Precision handcrafted biopsy instruments manufactured in Sialkot from certified surgical alloys for clinical excellence in Gynecology & Oncology.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 1: Tischler Cervical Biopsy Punch 220mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BIO-0101', 'tischler-cervical-biopsy-punch-220mm', 'Tischler Cervical Biopsy Punch 220mm', 'active', 'Tischler Cervical Biopsy Punch 220mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/tischler-cervical-biopsy-punch-220mm/specimen-primary.webp', 'Tischler Cervical Biopsy Punch 220mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BIO-0101-STD', 'Standard Standard Specimen', 'Standard',
    5200, 24.5, 22.54, 19.36,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 2: Kevorkian-Younge Endocervical Biopsy Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BIO-0102', 'kevorkian-younge-endocervical-biopsy-forceps', 'Kevorkian-Younge Endocervical Biopsy Forceps', 'active', 'Kevorkian-Younge Endocervical Biopsy Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/kevorkian-younge-endocervical-biopsy-forceps/specimen-primary.webp', 'Kevorkian-Younge Endocervical Biopsy Forceps - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BIO-0102-STD', 'Standard Standard Specimen', 'Standard',
    5600, 26, 23.92, 20.54,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 3: Schumacher Biopsy Forceps (Curved Jaws)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BIO-0103', 'schumacher-biopsy-forceps-curved-jaws', 'Schumacher Biopsy Forceps (Curved Jaws)', 'active', 'Schumacher Biopsy Forceps (Curved Jaws). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/schumacher-biopsy-forceps-curved-jaws/specimen-primary.webp', 'Schumacher Biopsy Forceps (Curved Jaws) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BIO-0103-STD', 'Standard Standard Specimen', 'Standard',
    6400, 29.5, 27.14, 23.30,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 4: Yeoman Proctologic Biopsy Forceps 350mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BIO-0104', 'yeoman-proctologic-biopsy-forceps-350mm', 'Yeoman Proctologic Biopsy Forceps 350mm', 'active', 'Yeoman Proctologic Biopsy Forceps 350mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/yeoman-proctologic-biopsy-forceps-350mm/specimen-primary.webp', 'Yeoman Proctologic Biopsy Forceps 350mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BIO-0104-STD', 'Standard Standard Specimen', 'Standard',
    7200, 34, 31.28, 26.86,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 5: Dyste Dermal Punch Biopsy Forceps 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BIO-0105', 'dyste-dermal-punch-biopsy-forceps-140mm', 'Dyste Dermal Punch Biopsy Forceps 140mm', 'active', 'Dyste Dermal Punch Biopsy Forceps 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/dyste-dermal-punch-biopsy-forceps-140mm/specimen-primary.webp', 'Dyste Dermal Punch Biopsy Forceps 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BIO-0105-STD', 'Standard Standard Specimen', 'Standard',
    3800, 17.5, 16.10, 13.83,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Curettes (curettes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Curettes', 'curettes', 'Dermatology & Orthopedics', 'Precision handcrafted curettes manufactured in Sialkot from certified surgical alloys for clinical excellence in Dermatology & Orthopedics.', true, 2)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 6: Fox Dermal Curette Round 3mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUR-0201', 'fox-dermal-curette-round-3mm', 'Fox Dermal Curette Round 3mm', 'active', 'Fox Dermal Curette Round 3mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/fox-dermal-curette-round-3mm/specimen-primary.webp', 'Fox Dermal Curette Round 3mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUR-0201-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 7: Billeau Ear Curette Flexible Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUR-0202', 'billeau-ear-curette-flexible-loop', 'Billeau Ear Curette Flexible Loop', 'active', 'Billeau Ear Curette Flexible Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/billeau-ear-curette-flexible-loop/specimen-primary.webp', 'Billeau Ear Curette Flexible Loop - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUR-0202-STD', 'Standard Standard Specimen', 'Standard',
    950, 4.5, 4.14, 3.56,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 8: Brun Bone Curette Oval Size #0
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUR-0203', 'brun-bone-curette-oval-size-0', 'Brun Bone Curette Oval Size #0', 'active', 'Brun Bone Curette Oval Size #0. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/brun-bone-curette-oval-size-0/specimen-primary.webp', 'Brun Bone Curette Oval Size #0 - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUR-0203-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10.5, 9.66, 8.29,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 9: Sims Uterine Curette Sharp 7mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUR-0204', 'sims-uterine-curette-sharp-7mm', 'Sims Uterine Curette Sharp 7mm', 'active', 'Sims Uterine Curette Sharp 7mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/sims-uterine-curette-sharp-7mm/specimen-primary.webp', 'Sims Uterine Curette Sharp 7mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUR-0204-STD', 'Standard Standard Specimen', 'Standard',
    2800, 13, 11.96, 10.27,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 10: Kevorkian Endocervical Curette with Basket
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUR-0205', 'kevorkian-endocervical-curette-with-basket', 'Kevorkian Endocervical Curette with Basket', 'active', 'Kevorkian Endocervical Curette with Basket. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'operating_room', 'reusable', 'class_iia', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/kevorkian-endocervical-curette-with-basket/specimen-primary.webp', 'Kevorkian Endocervical Curette with Basket - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUR-0205-STD', 'Standard Standard Specimen', 'Standard',
    3100, 14.5, 13.34, 11.46,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Extractors (extractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Extractors', 'extractors', 'Dermatology & ENT', 'Precision handcrafted extractors manufactured in Sialkot from certified surgical alloys for clinical excellence in Dermatology & ENT.', true, 3)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 11: Schamberg Comedone Extractor 100mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-EXT-0301', 'schamberg-comedone-extractor-100mm', 'Schamberg Comedone Extractor 100mm', 'active', 'Schamberg Comedone Extractor 100mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/schamberg-comedone-extractor-100mm/specimen-primary.webp', 'Schamberg Comedone Extractor 100mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-EXT-0301-STD', 'Standard Standard Specimen', 'Standard',
    750, 3.5, 3.22, 2.77,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 12: Unna Comedone Extractor Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-EXT-0302', 'unna-comedone-extractor-double-ended', 'Unna Comedone Extractor Double-Ended', 'active', 'Unna Comedone Extractor Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Standard Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Standard Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/unna-comedone-extractor-double-ended/specimen-primary.webp', 'Unna Comedone Extractor Double-Ended - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-EXT-0302-STD', 'Standard Standard Specimen', 'Standard',
    850, 4, 3.68, 3.16,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 13: Saalfeld Comedone Extractor with Lancet
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-EXT-0303', 'saalfeld-comedone-extractor-with-lancet', 'Saalfeld Comedone Extractor with Lancet', 'active', 'Saalfeld Comedone Extractor with Lancet. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/saalfeld-comedone-extractor-with-lancet/specimen-primary.webp', 'Saalfeld Comedone Extractor with Lancet - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-EXT-0303-STD', 'Standard Standard Specimen', 'Standard',
    1100, 5.2, 4.78, 4.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 14: Billeau Foreign Body Extractor Loop 165mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-EXT-0304', 'billeau-foreign-body-extractor-loop-165mm', 'Billeau Foreign Body Extractor Loop 165mm', 'active', 'Billeau Foreign Body Extractor Loop 165mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'emergency', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/billeau-foreign-body-extractor-loop-165mm/specimen-primary.webp', 'Billeau Foreign Body Extractor Loop 165mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-EXT-0304-STD', 'Standard Standard Specimen', 'Standard',
    1350, 6.2, 5.70, 4.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 15: Buck Foreign Body Ear Extractor Angled
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-EXT-0305', 'buck-foreign-body-ear-extractor-angled', 'Buck Foreign Body Ear Extractor Angled', 'active', 'Buck Foreign Body Ear Extractor Angled. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'emergency', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/buck-foreign-body-ear-extractor-angled/specimen-primary.webp', 'Buck Foreign Body Ear Extractor Angled - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-EXT-0305-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Instrument Accessories (instrument-accessories)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Instrument Accessories', 'instrument-accessories', 'Sterilization & Central Supply', 'Precision handcrafted instrument accessories manufactured in Sialkot from certified surgical alloys for clinical excellence in Sterilization & Central Supply.', true, 4)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 16: Silicone Pin Mat Autoclave Tray Liner 250x150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ACC-0401', 'silicone-pin-mat-autoclave-tray-liner-250x150mm', 'Silicone Pin Mat Autoclave Tray Liner 250x150mm', 'active', 'Silicone Pin Mat Autoclave Tray Liner 250x150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Medical Grade Silicone with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'Medical Grade Silicone', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/silicone-pin-mat-autoclave-tray-liner-250x150mm/specimen-primary.webp', 'Silicone Pin Mat Autoclave Tray Liner 250x150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ACC-0401-STD', 'Standard Standard Specimen', 'Standard',
    1800, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 17: Stainless Steel Sterilization Cassette 10-Tool
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ACC-0402', 'stainless-steel-sterilization-cassette-10-tool', 'Stainless Steel Sterilization Cassette 10-Tool', 'active', 'Stainless Steel Sterilization Cassette 10-Tool. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 Austenitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 304 Austenitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/stainless-steel-sterilization-cassette-10-tool/specimen-primary.webp', 'Stainless Steel Sterilization Cassette 10-Tool - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ACC-0402-STD', 'Standard Standard Specimen', 'Standard',
    4200, 19.5, 17.94, 15.41,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 18: Silicone Instrument Tip Protector Sleeves (Pack of 50)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ACC-0403', 'silicone-instrument-tip-protector-sleeves-pack-of-50', 'Silicone Instrument Tip Protector Sleeves (Pack of 50)', 'active', 'Silicone Instrument Tip Protector Sleeves (Pack of 50). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Medical Grade Silicone with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Medical Grade Silicone', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/silicone-instrument-tip-protector-sleeves-pack-of-50/specimen-primary.webp', 'Silicone Instrument Tip Protector Sleeves (Pack of 50) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ACC-0403-STD', 'Standard Standard Specimen', 'Standard',
    1200, 5.5, 5.06, 4.35,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 19: Medical Lubricant & Rust Inhibitor Spray 500ml
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ACC-0404', 'medical-lubricant-rust-inhibitor-spray-500ml', 'Medical Lubricant & Rust Inhibitor Spray 500ml', 'active', 'Medical Lubricant & Rust Inhibitor Spray 500ml. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Surgical Mineral Emulsion with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'Surgical Mineral Emulsion', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/medical-lubricant-rust-inhibitor-spray-500ml/specimen-primary.webp', 'Medical Lubricant & Rust Inhibitor Spray 500ml - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ACC-0404-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.8, 7.18, 6.16,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 20: Silicone Identification Rings Assorted (Pack of 100)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ACC-0405', 'silicone-identification-rings-assorted-pack-of-100', 'Silicone Identification Rings Assorted (Pack of 100)', 'active', 'Silicone Identification Rings Assorted (Pack of 100). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Medical Grade Silicone with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Medical Grade Silicone', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/silicone-identification-rings-assorted-pack-of-100/specimen-primary.webp', 'Silicone Identification Rings Assorted (Pack of 100) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ACC-0405-STD', 'Standard Standard Specimen', 'Standard',
    950, 4.2, 3.86, 3.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Needle Holders (needle-holders)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Needle Holders', 'needle-holders', 'General & Cardiovascular', 'Precision handcrafted needle holders manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Cardiovascular.', true, 5)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 21: Mayo-Hegar Needle Holder 180mm TC Gold
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-NH-0501', 'mayo-hegar-needle-holder-180mm-tc-gold', 'Mayo-Hegar Needle Holder 180mm TC Gold', 'active', 'Mayo-Hegar Needle Holder 180mm TC Gold. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Tungsten Carbide / AISI 420 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Tungsten Carbide / AISI 420', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/mayo-hegar-needle-holder-180mm-tc-gold/specimen-primary.webp', 'Mayo-Hegar Needle Holder 180mm TC Gold - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-NH-0501-STD', 'Standard Standard Specimen', 'Standard',
    3200, 14.8, 13.62, 11.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 22: Castroviejo Micro Needle Holder 140mm Straight TC
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-NH-0502', 'castroviejo-micro-needle-holder-140mm-straight-tc', 'Castroviejo Micro Needle Holder 140mm Straight TC', 'active', 'Castroviejo Micro Needle Holder 140mm Straight TC. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Tungsten Carbide / AISI 420 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Tungsten Carbide / AISI 420', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/castroviejo-micro-needle-holder-140mm-straight-tc/specimen-primary.webp', 'Castroviejo Micro Needle Holder 140mm Straight TC - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-NH-0502-STD', 'Standard Standard Specimen', 'Standard',
    6800, 31.5, 28.98, 24.89,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 23: Olsen-Hegar Needle Holder with Scissors 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-NH-0503', 'olsen-hegar-needle-holder-with-scissors-140mm', 'Olsen-Hegar Needle Holder with Scissors 140mm', 'active', 'Olsen-Hegar Needle Holder with Scissors 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/olsen-hegar-needle-holder-with-scissors-140mm/specimen-primary.webp', 'Olsen-Hegar Needle Holder with Scissors 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-NH-0503-STD', 'Standard Standard Specimen', 'Standard',
    2650, 12.2, 11.22, 9.64,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 24: Crile-Wood Needle Holder Delicate Serrated 150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-NH-0504', 'crile-wood-needle-holder-delicate-serrated-150mm', 'Crile-Wood Needle Holder Delicate Serrated 150mm', 'active', 'Crile-Wood Needle Holder Delicate Serrated 150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/crile-wood-needle-holder-delicate-serrated-150mm/specimen-primary.webp', 'Crile-Wood Needle Holder Delicate Serrated 150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-NH-0504-STD', 'Standard Standard Specimen', 'Standard',
    2450, 11.5, 10.58, 9.09,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 25: Mathieu Standard Needle Holder Spring Handle 170mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-NH-0505', 'mathieu-standard-needle-holder-spring-handle-170mm', 'Mathieu Standard Needle Holder Spring Handle 170mm', 'active', 'Mathieu Standard Needle Holder Spring Handle 170mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/mathieu-standard-needle-holder-spring-handle-170mm/specimen-primary.webp', 'Mathieu Standard Needle Holder Spring Handle 170mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-NH-0505-STD', 'Standard Standard Specimen', 'Standard',
    2850, 13, 11.96, 10.27,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Retractors (retractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Retractors', 'retractors', 'General & Orthopedics', 'Precision handcrafted retractors manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Orthopedics.', true, 6)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 26: Weitlaner Self-Retaining Retractor 3x4 Sharp 130mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RET-0601', 'weitlaner-self-retaining-retractor-3x4-sharp-130mm', 'Weitlaner Self-Retaining Retractor 3x4 Sharp 130mm', 'active', 'Weitlaner Self-Retaining Retractor 3x4 Sharp 130mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/weitlaner-self-retaining-retractor-3x4-sharp-130mm/specimen-primary.webp', 'Weitlaner Self-Retaining Retractor 3x4 Sharp 130mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RET-0601-STD', 'Standard Standard Specimen', 'Standard',
    4600, 21, 19.32, 16.59,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 27: Senn-Miller Baby Retractor Double-Ended 160mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RET-0602', 'senn-miller-baby-retractor-double-ended-160mm', 'Senn-Miller Baby Retractor Double-Ended 160mm', 'active', 'Senn-Miller Baby Retractor Double-Ended 160mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/senn-miller-baby-retractor-double-ended-160mm/specimen-primary.webp', 'Senn-Miller Baby Retractor Double-Ended 160mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RET-0602-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 28: Army-Navy (US Army) Retractor Set of 2
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RET-0603', 'army-navy-us-army-retractor-set-of-2', 'Army-Navy (US Army) Retractor Set of 2', 'active', 'Army-Navy (US Army) Retractor Set of 2. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/army-navy-us-army-retractor-set-of-2/specimen-primary.webp', 'Army-Navy (US Army) Retractor Set of 2 - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RET-0603-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10.5, 9.66, 8.29,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 29: Gelpi Perineal Self-Retaining Retractor 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RET-0604', 'gelpi-perineal-self-retaining-retractor-180mm', 'Gelpi Perineal Self-Retaining Retractor 180mm', 'active', 'Gelpi Perineal Self-Retaining Retractor 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/gelpi-perineal-self-retaining-retractor-180mm/specimen-primary.webp', 'Gelpi Perineal Self-Retaining Retractor 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RET-0604-STD', 'Standard Standard Specimen', 'Standard',
    4800, 22.5, 20.70, 17.78,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 30: Langenbeck Retractor Blade 30x10mm 210mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RET-0605', 'langenbeck-retractor-blade-30x10mm-210mm', 'Langenbeck Retractor Blade 30x10mm 210mm', 'active', 'Langenbeck Retractor Blade 30x10mm 210mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/langenbeck-retractor-blade-30x10mm-210mm/specimen-primary.webp', 'Langenbeck Retractor Blade 30x10mm 210mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RET-0605-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Sounds (sounds)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Sounds', 'sounds', 'Gynecology & Urology', 'Precision handcrafted sounds manufactured in Sialkot from certified surgical alloys for clinical excellence in Gynecology & Urology.', true, 7)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 31: Simpson Uterine Sound Graduated cm 320mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SND-0701', 'simpson-uterine-sound-graduated-cm-320mm', 'Simpson Uterine Sound Graduated cm 320mm', 'active', 'Simpson Uterine Sound Graduated cm 320mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/simpson-uterine-sound-graduated-cm-320mm/specimen-primary.webp', 'Simpson Uterine Sound Graduated cm 320mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SND-0701-STD', 'Standard Standard Specimen', 'Standard',
    1950, 9, 8.28, 7.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 32: Van Buren Urethral Sound Curve 18 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SND-0702', 'van-buren-urethral-sound-curve-18-fr', 'Van Buren Urethral Sound Curve 18 Fr', 'active', 'Van Buren Urethral Sound Curve 18 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/van-buren-urethral-sound-curve-18-fr/specimen-primary.webp', 'Van Buren Urethral Sound Curve 18 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SND-0702-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 33: Leech Urethral Sound Dilator 22 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SND-0703', 'leech-urethral-sound-dilator-22-fr', 'Leech Urethral Sound Dilator 22 Fr', 'active', 'Leech Urethral Sound Dilator 22 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/leech-urethral-sound-dilator-22-fr/specimen-primary.webp', 'Leech Urethral Sound Dilator 22 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SND-0703-STD', 'Standard Standard Specimen', 'Standard',
    2500, 11.5, 10.58, 9.09,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 34: Valleix Uterine Sound with Malleable Calibrated Shaft
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SND-0704', 'valleix-uterine-sound-with-malleable-calibrated-shaft', 'Valleix Uterine Sound with Malleable Calibrated Shaft', 'active', 'Valleix Uterine Sound with Malleable Calibrated Shaft. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/valleix-uterine-sound-with-malleable-calibrated-shaft/specimen-primary.webp', 'Valleix Uterine Sound with Malleable Calibrated Shaft - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SND-0704-STD', 'Standard Standard Specimen', 'Standard',
    2150, 9.8, 9.02, 7.74,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 35: Martin Uterine Sound 320mm Silver Finish
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SND-0705', 'martin-uterine-sound-320mm-silver-finish', 'Martin Uterine Sound 320mm Silver Finish', 'active', 'Martin Uterine Sound 320mm Silver Finish. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/martin-uterine-sound-320mm-silver-finish/specimen-primary.webp', 'Martin Uterine Sound 320mm Silver Finish - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SND-0705-STD', 'Standard Standard Specimen', 'Standard',
    2300, 10.5, 9.66, 8.29,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Calipers (calipers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Calipers', 'calipers', 'Ophthalmic & Orthopedics', 'Precision handcrafted calipers manufactured in Sialkot from certified surgical alloys for clinical excellence in Ophthalmic & Orthopedics.', true, 8)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 36: Castroviejo Ophthalmic Caliper 0-20mm Ruler Edge
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CAL-0801', 'castroviejo-ophthalmic-caliper-0-20mm-ruler-edge', 'Castroviejo Ophthalmic Caliper 0-20mm Ruler Edge', 'active', 'Castroviejo Ophthalmic Caliper 0-20mm Ruler Edge. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/castroviejo-ophthalmic-caliper-0-20mm-ruler-edge/specimen-primary.webp', 'Castroviejo Ophthalmic Caliper 0-20mm Ruler Edge - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CAL-0801-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 37: Townley Femoral Caliper Vernier 0-100mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CAL-0802', 'townley-femoral-caliper-vernier-0-100mm', 'Townley Femoral Caliper Vernier 0-100mm', 'active', 'Townley Femoral Caliper Vernier 0-100mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/townley-femoral-caliper-vernier-0-100mm/specimen-primary.webp', 'Townley Femoral Caliper Vernier 0-100mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CAL-0802-STD', 'Standard Standard Specimen', 'Standard',
    5800, 26.5, 24.38, 20.94,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 38: Thorpe Ophthalmic Caliper Curved 0-20mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CAL-0803', 'thorpe-ophthalmic-caliper-curved-0-20mm', 'Thorpe Ophthalmic Caliper Curved 0-20mm', 'active', 'Thorpe Ophthalmic Caliper Curved 0-20mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/thorpe-ophthalmic-caliper-curved-0-20mm/specimen-primary.webp', 'Thorpe Ophthalmic Caliper Curved 0-20mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CAL-0803-STD', 'Standard Standard Specimen', 'Standard',
    3600, 16.5, 15.18, 13.04,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 39: Jameson Muscle Caliper Fine 0-20mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CAL-0804', 'jameson-muscle-caliper-fine-0-20mm', 'Jameson Muscle Caliper Fine 0-20mm', 'active', 'Jameson Muscle Caliper Fine 0-20mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/jameson-muscle-caliper-fine-0-20mm/specimen-primary.webp', 'Jameson Muscle Caliper Fine 0-20mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CAL-0804-STD', 'Standard Standard Specimen', 'Standard',
    3500, 16, 14.72, 12.64,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 40: Orthopedic External Bone Caliper 0-150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CAL-0805', 'orthopedic-external-bone-caliper-0-150mm', 'Orthopedic External Bone Caliper 0-150mm', 'active', 'Orthopedic External Bone Caliper 0-150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/orthopedic-external-bone-caliper-0-150mm/specimen-primary.webp', 'Orthopedic External Bone Caliper 0-150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CAL-0805-STD', 'Standard Standard Specimen', 'Standard',
    4900, 22.5, 20.70, 17.78,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Cutters & Pliers (cutters-pliers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Cutters & Pliers', 'cutters-pliers', 'Orthopedics & Maxillofacial', 'Precision handcrafted cutters & pliers manufactured in Sialkot from certified surgical alloys for clinical excellence in Orthopedics & Maxillofacial.', true, 9)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 41: Liston Bone Cutting Forceps Straight 190mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUT-0901', 'liston-bone-cutting-forceps-straight-190mm', 'Liston Bone Cutting Forceps Straight 190mm', 'active', 'Liston Bone Cutting Forceps Straight 190mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/liston-bone-cutting-forceps-straight-190mm/specimen-primary.webp', 'Liston Bone Cutting Forceps Straight 190mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUT-0901-STD', 'Standard Standard Specimen', 'Standard',
    5200, 24, 22.08, 18.96,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 42: Ruskin-Liston Bone Cutter Angled Double Action 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUT-0902', 'ruskin-liston-bone-cutter-angled-double-action-180mm', 'Ruskin-Liston Bone Cutter Angled Double Action 180mm', 'active', 'Ruskin-Liston Bone Cutter Angled Double Action 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/ruskin-liston-bone-cutter-angled-double-action-180mm/specimen-primary.webp', 'Ruskin-Liston Bone Cutter Angled Double Action 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUT-0902-STD', 'Standard Standard Specimen', 'Standard',
    6800, 31, 28.52, 24.49,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 43: Orthopedic Wire Cutting Pliers Tungsten Carbide Jaws
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUT-0903', 'orthopedic-wire-cutting-pliers-tungsten-carbide-jaws', 'Orthopedic Wire Cutting Pliers Tungsten Carbide Jaws', 'active', 'Orthopedic Wire Cutting Pliers Tungsten Carbide Jaws. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Tungsten Carbide / AISI 420 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Tungsten Carbide / AISI 420', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/orthopedic-wire-cutting-pliers-tungsten-carbide-jaws/specimen-primary.webp', 'Orthopedic Wire Cutting Pliers Tungsten Carbide Jaws - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUT-0903-STD', 'Standard Standard Specimen', 'Standard',
    7400, 34, 31.28, 26.86,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 44: End-Cutting Pin & Wire Cutter TC 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUT-0904', 'end-cutting-pin-wire-cutter-tc-180mm', 'End-Cutting Pin & Wire Cutter TC 180mm', 'active', 'End-Cutting Pin & Wire Cutter TC 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Tungsten Carbide / AISI 420 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Tungsten Carbide / AISI 420', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/end-cutting-pin-wire-cutter-tc-180mm/specimen-primary.webp', 'End-Cutting Pin & Wire Cutter TC 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUT-0904-STD', 'Standard Standard Specimen', 'Standard',
    8200, 38, 34.96, 30.02,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 45: Flat Nose Surgical Pliers Serrated Jaws 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CUT-0905', 'flat-nose-surgical-pliers-serrated-jaws-140mm', 'Flat Nose Surgical Pliers Serrated Jaws 140mm', 'active', 'Flat Nose Surgical Pliers Serrated Jaws 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/flat-nose-surgical-pliers-serrated-jaws-140mm/specimen-primary.webp', 'Flat Nose Surgical Pliers Serrated Jaws 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CUT-0905-STD', 'Standard Standard Specimen', 'Standard',
    3200, 14.5, 13.34, 11.46,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Forceps (forceps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Forceps', 'forceps', 'General & Vascular Surgery', 'Precision handcrafted forceps manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Vascular Surgery.', true, 10)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 46: Adson Tissue Forceps 120mm (1x2 Teeth)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-FOR-1001', 'adson-tissue-forceps-120mm-1x2-teeth', 'Adson Tissue Forceps 120mm (1x2 Teeth)', 'active', 'Adson Tissue Forceps 120mm (1x2 Teeth). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/adson-tissue-forceps-120mm-1x2-teeth/specimen-primary.webp', 'Adson Tissue Forceps 120mm (1x2 Teeth) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-FOR-1001-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 47: Adson-Brown Tissue Forceps 7x7 Teeth 120mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-FOR-1002', 'adson-brown-tissue-forceps-7x7-teeth-120mm', 'Adson-Brown Tissue Forceps 7x7 Teeth 120mm', 'active', 'Adson-Brown Tissue Forceps 7x7 Teeth 120mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/adson-brown-tissue-forceps-7x7-teeth-120mm/specimen-primary.webp', 'Adson-Brown Tissue Forceps 7x7 Teeth 120mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-FOR-1002-STD', 'Standard Standard Specimen', 'Standard',
    1750, 8, 7.36, 6.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 48: DeBakey Atraumatic Vascular Forceps 2.0mm 200mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-FOR-1003', 'debakey-atraumatic-vascular-forceps-2-0mm-200mm', 'DeBakey Atraumatic Vascular Forceps 2.0mm 200mm', 'active', 'DeBakey Atraumatic Vascular Forceps 2.0mm 200mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/debakey-atraumatic-vascular-forceps-2-0mm-200mm/specimen-primary.webp', 'DeBakey Atraumatic Vascular Forceps 2.0mm 200mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-FOR-1003-STD', 'Standard Standard Specimen', 'Standard',
    3800, 17.5, 16.10, 13.83,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 49: Gerald Micro Tissue Forceps Straight 1x2 Teeth 175mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-FOR-1004', 'gerald-micro-tissue-forceps-straight-1x2-teeth-175mm', 'Gerald Micro Tissue Forceps Straight 1x2 Teeth 175mm', 'active', 'Gerald Micro Tissue Forceps Straight 1x2 Teeth 175mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/gerald-micro-tissue-forceps-straight-1x2-teeth-175mm/specimen-primary.webp', 'Gerald Micro Tissue Forceps Straight 1x2 Teeth 175mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-FOR-1004-STD', 'Standard Standard Specimen', 'Standard',
    2950, 13.5, 12.42, 10.67,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 50: Gillies Skin Hook Dissecting Forceps 1x2 150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-FOR-1005', 'gillies-skin-hook-dissecting-forceps-1x2-150mm', 'Gillies Skin Hook Dissecting Forceps 1x2 150mm', 'active', 'Gillies Skin Hook Dissecting Forceps 1x2 150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/gillies-skin-hook-dissecting-forceps-1x2-150mm/specimen-primary.webp', 'Gillies Skin Hook Dissecting Forceps 1x2 150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-FOR-1005-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Scalpel (knives-scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Scalpel', 'knives-scalpel', 'General & Orthopedic Surgery', 'Precision handcrafted knives & scalpel manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Orthopedic Surgery.', true, 11)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 51: Catlin Amputation Knife Double-Edged 160mm Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-KNV-1101', 'catlin-amputation-knife-double-edged-160mm-blade', 'Catlin Amputation Knife Double-Edged 160mm Blade', 'active', 'Catlin Amputation Knife Double-Edged 160mm Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/catlin-amputation-knife-double-edged-160mm-blade/specimen-primary.webp', 'Catlin Amputation Knife Double-Edged 160mm Blade - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-KNV-1101-STD', 'Standard Standard Specimen', 'Standard',
    4200, 19.5, 17.94, 15.41,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 52: Liston Amputation Knife Single-Edged 200mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-KNV-1102', 'liston-amputation-knife-single-edged-200mm', 'Liston Amputation Knife Single-Edged 200mm', 'active', 'Liston Amputation Knife Single-Edged 200mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/liston-amputation-knife-single-edged-200mm/specimen-primary.webp', 'Liston Amputation Knife Single-Edged 200mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-KNV-1102-STD', 'Standard Standard Specimen', 'Standard',
    4600, 21, 19.32, 16.59,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 53: Langenbeck Resection Cartilage Knife 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-KNV-1103', 'langenbeck-resection-cartilage-knife-180mm', 'Langenbeck Resection Cartilage Knife 180mm', 'active', 'Langenbeck Resection Cartilage Knife 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/langenbeck-resection-cartilage-knife-180mm/specimen-primary.webp', 'Langenbeck Resection Cartilage Knife 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-KNV-1103-STD', 'Standard Standard Specimen', 'Standard',
    2800, 12.8, 11.78, 10.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 54: Graefe Cataract Knife Fine Pointed Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-KNV-1104', 'graefe-cataract-knife-fine-pointed-blade', 'Graefe Cataract Knife Fine Pointed Blade', 'active', 'Graefe Cataract Knife Fine Pointed Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/graefe-cataract-knife-fine-pointed-blade/specimen-primary.webp', 'Graefe Cataract Knife Fine Pointed Blade - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-KNV-1104-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10, 9.20, 7.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 55: Buck Neuroma Knife Angled 150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-KNV-1105', 'buck-neuroma-knife-angled-150mm', 'Buck Neuroma Knife Angled 150mm', 'active', 'Buck Neuroma Knife Angled 150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/buck-neuroma-knife-angled-150mm/specimen-primary.webp', 'Buck Neuroma Knife Angled 150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-KNV-1105-STD', 'Standard Standard Specimen', 'Standard',
    3100, 14.2, 13.06, 11.22,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Blades (knives-blades)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Blades', 'knives-blades', 'Consumables & Surgery', 'Precision handcrafted knives & blades manufactured in Sialkot from certified surgical alloys for clinical excellence in Consumables & Surgery.', true, 12)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 56: Sterile Carbon Steel Scalpel Blades #10 (Box of 100)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BLD-1201', 'sterile-carbon-steel-scalpel-blades-10-box-of-100', 'Sterile Carbon Steel Scalpel Blades #10 (Box of 100)', 'active', 'Sterile Carbon Steel Scalpel Blades #10 (Box of 100). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from High Carbon Surgical Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'disposable', 'reusable', 'class_iia', 'High Carbon Surgical Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/sterile-carbon-steel-scalpel-blades-10-box-of-100/specimen-primary.webp', 'Sterile Carbon Steel Scalpel Blades #10 (Box of 100) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BLD-1201-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 57: Sterile Surgical Scalpel Blades #11 Stab Blade (Box of 100)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BLD-1202', 'sterile-surgical-scalpel-blades-11-stab-blade-box-of-100', 'Sterile Surgical Scalpel Blades #11 Stab Blade (Box of 100)', 'active', 'Sterile Surgical Scalpel Blades #11 Stab Blade (Box of 100). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from High Carbon Surgical Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'disposable', 'reusable', 'class_iia', 'High Carbon Surgical Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/sterile-surgical-scalpel-blades-11-stab-blade-box-of-100/specimen-primary.webp', 'Sterile Surgical Scalpel Blades #11 Stab Blade (Box of 100) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BLD-1202-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 58: Sterile Surgical Scalpel Blades #15 Curved (Box of 100)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BLD-1203', 'sterile-surgical-scalpel-blades-15-curved-box-of-100', 'Sterile Surgical Scalpel Blades #15 Curved (Box of 100)', 'active', 'Sterile Surgical Scalpel Blades #15 Curved (Box of 100). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from High Carbon Surgical Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'disposable', 'reusable', 'class_iia', 'High Carbon Surgical Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/sterile-surgical-scalpel-blades-15-curved-box-of-100/specimen-primary.webp', 'Sterile Surgical Scalpel Blades #15 Curved (Box of 100) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BLD-1203-STD', 'Standard Standard Specimen', 'Standard',
    1750, 8, 7.36, 6.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 59: Micro Blades Miniature Surgical Blade Pack (Box of 24)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BLD-1204', 'micro-blades-miniature-surgical-blade-pack-box-of-24', 'Micro Blades Miniature Surgical Blade Pack (Box of 24)', 'active', 'Micro Blades Miniature Surgical Blade Pack (Box of 24). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Swedish Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'disposable', 'reusable', 'class_iia', 'Swedish Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/micro-blades-miniature-surgical-blade-pack-box-of-24/specimen-primary.webp', 'Micro Blades Miniature Surgical Blade Pack (Box of 24) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BLD-1204-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 60: Myringotomy Lance Blade Angular Shaft
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-BLD-1205', 'myringotomy-lance-blade-angular-shaft', 'Myringotomy Lance Blade Angular Shaft', 'active', 'Myringotomy Lance Blade Angular Shaft. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/myringotomy-lance-blade-angular-shaft/specimen-primary.webp', 'Myringotomy Lance Blade Angular Shaft - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-BLD-1205-STD', 'Standard Standard Specimen', 'Standard',
    1950, 9, 8.28, 7.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Probes (probes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Probes', 'probes', 'ENT & General Surgery', 'Precision handcrafted probes manufactured in Sialkot from certified surgical alloys for clinical excellence in ENT & General Surgery.', true, 13)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 61: Bowman Lacrimal Probe Double-Ended Size 00/0
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PRB-1301', 'bowman-lacrimal-probe-double-ended-size-00-0', 'Bowman Lacrimal Probe Double-Ended Size 00/0', 'active', 'Bowman Lacrimal Probe Double-Ended Size 00/0. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Sterling Silver / AISI 304 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'Sterling Silver / AISI 304', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/bowman-lacrimal-probe-double-ended-size-00-0/specimen-primary.webp', 'Bowman Lacrimal Probe Double-Ended Size 00/0 - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PRB-1301-STD', 'Standard Standard Specimen', 'Standard',
    1250, 5.8, 5.34, 4.58,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 62: Williams Lacrimal Probe Malleable Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PRB-1302', 'williams-lacrimal-probe-malleable-double-ended', 'Williams Lacrimal Probe Malleable Double-Ended', 'active', 'Williams Lacrimal Probe Malleable Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/williams-lacrimal-probe-malleable-double-ended/specimen-primary.webp', 'Williams Lacrimal Probe Malleable Double-Ended - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PRB-1302-STD', 'Standard Standard Specimen', 'Standard',
    1350, 6.2, 5.70, 4.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 63: Director and Tongue Tie Probe with Grooved Collar 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PRB-1303', 'director-and-tongue-tie-probe-with-grooved-collar-140mm', 'Director and Tongue Tie Probe with Grooved Collar 140mm', 'active', 'Director and Tongue Tie Probe with Grooved Collar 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/director-and-tongue-tie-probe-with-grooved-collar-140mm/specimen-primary.webp', 'Director and Tongue Tie Probe with Grooved Collar 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PRB-1303-STD', 'Standard Standard Specimen', 'Standard',
    950, 4.4, 4.05, 3.48,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 64: Fistula Probe with Eye 130mm Sterling Finish
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PRB-1304', 'fistula-probe-with-eye-130mm-sterling-finish', 'Fistula Probe with Eye 130mm Sterling Finish', 'active', 'Fistula Probe with Eye 130mm Sterling Finish. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/fistula-probe-with-eye-130mm-sterling-finish/specimen-primary.webp', 'Fistula Probe with Eye 130mm Sterling Finish - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PRB-1304-STD', 'Standard Standard Specimen', 'Standard',
    1100, 5, 4.60, 3.95,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 65: Jobson-Horne Ear Probe & Curette 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PRB-1305', 'jobson-horne-ear-probe-curette-140mm', 'Jobson-Horne Ear Probe & Curette 140mm', 'active', 'Jobson-Horne Ear Probe & Curette 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/jobson-horne-ear-probe-curette-140mm/specimen-primary.webp', 'Jobson-Horne Ear Probe & Curette 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PRB-1305-STD', 'Standard Standard Specimen', 'Standard',
    850, 3.9, 3.59, 3.08,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Rongeurs (rongeurs)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Rongeurs', 'rongeurs', 'Neurosurgery & Spine', 'Precision handcrafted rongeurs manufactured in Sialkot from certified surgical alloys for clinical excellence in Neurosurgery & Spine.', true, 14)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 66: Kerrison Cervical Laminectomy Punch 3mm 200mm Shaft
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RNG-1401', 'kerrison-cervical-laminectomy-punch-3mm-200mm-shaft', 'Kerrison Cervical Laminectomy Punch 3mm 200mm Shaft', 'active', 'Kerrison Cervical Laminectomy Punch 3mm 200mm Shaft. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/kerrison-cervical-laminectomy-punch-3mm-200mm-shaft/specimen-primary.webp', 'Kerrison Cervical Laminectomy Punch 3mm 200mm Shaft - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RNG-1401-STD', 'Standard Standard Specimen', 'Standard',
    9800, 45, 41.40, 35.55,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 67: Ruskin Bone Rongeur Double Action Curved 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RNG-1402', 'ruskin-bone-rongeur-double-action-curved-180mm', 'Ruskin Bone Rongeur Double Action Curved 180mm', 'active', 'Ruskin Bone Rongeur Double Action Curved 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/ruskin-bone-rongeur-double-action-curved-180mm/specimen-primary.webp', 'Ruskin Bone Rongeur Double Action Curved 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RNG-1402-STD', 'Standard Standard Specimen', 'Standard',
    7200, 33, 30.36, 26.07,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 68: Beyer Bone Rongeur Slightly Curved 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RNG-1403', 'beyer-bone-rongeur-slightly-curved-180mm', 'Beyer Bone Rongeur Slightly Curved 180mm', 'active', 'Beyer Bone Rongeur Slightly Curved 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/beyer-bone-rongeur-slightly-curved-180mm/specimen-primary.webp', 'Beyer Bone Rongeur Slightly Curved 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RNG-1403-STD', 'Standard Standard Specimen', 'Standard',
    6400, 29.5, 27.14, 23.30,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 69: Luer Bone Rongeur Single Action Curved 170mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RNG-1404', 'luer-bone-rongeur-single-action-curved-170mm', 'Luer Bone Rongeur Single Action Curved 170mm', 'active', 'Luer Bone Rongeur Single Action Curved 170mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/luer-bone-rongeur-single-action-curved-170mm/specimen-primary.webp', 'Luer Bone Rongeur Single Action Curved 170mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RNG-1404-STD', 'Standard Standard Specimen', 'Standard',
    4600, 21, 19.32, 16.59,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 70: Friedman Delicate Micro Bone Rongeur 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RNG-1405', 'friedman-delicate-micro-bone-rongeur-140mm', 'Friedman Delicate Micro Bone Rongeur 140mm', 'active', 'Friedman Delicate Micro Bone Rongeur 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/friedman-delicate-micro-bone-rongeur-140mm/specimen-primary.webp', 'Friedman Delicate Micro Bone Rongeur 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RNG-1405-STD', 'Standard Standard Specimen', 'Standard',
    5200, 24, 22.08, 18.96,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Chisel & Osteotome (chisel-osteotome)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Chisel & Osteotome', 'chisel-osteotome', 'Orthopedic Surgery', 'Precision handcrafted chisel & osteotome manufactured in Sialkot from certified surgical alloys for clinical excellence in Orthopedic Surgery.', true, 15)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 71: Lambotte Osteotome Flat Thin Straight 15mm Width
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CHI-1501', 'lambotte-osteotome-flat-thin-straight-15mm-width', 'Lambotte Osteotome Flat Thin Straight 15mm Width', 'active', 'Lambotte Osteotome Flat Thin Straight 15mm Width. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/lambotte-osteotome-flat-thin-straight-15mm-width/specimen-primary.webp', 'Lambotte Osteotome Flat Thin Straight 15mm Width - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CHI-1501-STD', 'Standard Standard Specimen', 'Standard',
    2800, 12.8, 11.78, 10.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 72: Stille Bone Chisel Hexagonal Handle 10mm Width
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CHI-1502', 'stille-bone-chisel-hexagonal-handle-10mm-width', 'Stille Bone Chisel Hexagonal Handle 10mm Width', 'active', 'Stille Bone Chisel Hexagonal Handle 10mm Width. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/stille-bone-chisel-hexagonal-handle-10mm-width/specimen-primary.webp', 'Stille Bone Chisel Hexagonal Handle 10mm Width - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CHI-1502-STD', 'Standard Standard Specimen', 'Standard',
    3200, 14.5, 13.34, 11.46,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 73: Alexander Mastoid Chisel 180mm (6mm Width)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CHI-1503', 'alexander-mastoid-chisel-180mm-6mm-width', 'Alexander Mastoid Chisel 180mm (6mm Width)', 'active', 'Alexander Mastoid Chisel 180mm (6mm Width). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/alexander-mastoid-chisel-180mm-6mm-width/specimen-primary.webp', 'Alexander Mastoid Chisel 180mm (6mm Width) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CHI-1503-STD', 'Standard Standard Specimen', 'Standard',
    2900, 13.2, 12.14, 10.43,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 74: Cottle Nasal Osteotome Straight with Depth Marks 4mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CHI-1504', 'cottle-nasal-osteotome-straight-with-depth-marks-4mm', 'Cottle Nasal Osteotome Straight with Depth Marks 4mm', 'active', 'Cottle Nasal Osteotome Straight with Depth Marks 4mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/cottle-nasal-osteotome-straight-with-depth-marks-4mm/specimen-primary.webp', 'Cottle Nasal Osteotome Straight with Depth Marks 4mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CHI-1504-STD', 'Standard Standard Specimen', 'Standard',
    3100, 14, 12.88, 11.06,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 75: Sheehan Rhinoplasty Osteotome Hexagonal Handle 6mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CHI-1505', 'sheehan-rhinoplasty-osteotome-hexagonal-handle-6mm', 'Sheehan Rhinoplasty Osteotome Hexagonal Handle 6mm', 'active', 'Sheehan Rhinoplasty Osteotome Hexagonal Handle 6mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/sheehan-rhinoplasty-osteotome-hexagonal-handle-6mm/specimen-primary.webp', 'Sheehan Rhinoplasty Osteotome Hexagonal Handle 6mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CHI-1505-STD', 'Standard Standard Specimen', 'Standard',
    3300, 15, 13.80, 11.85,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Dilators (dilators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Dilators', 'dilators', 'Gynecology & Urology', 'Precision handcrafted dilators manufactured in Sialkot from certified surgical alloys for clinical excellence in Gynecology & Urology.', true, 16)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 76: Hegar Uterine Dilator Double-Ended 3/4mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-DIL-1601', 'hegar-uterine-dilator-double-ended-3-4mm', 'Hegar Uterine Dilator Double-Ended 3/4mm', 'active', 'Hegar Uterine Dilator Double-Ended 3/4mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/hegar-uterine-dilator-double-ended-3-4mm/specimen-primary.webp', 'Hegar Uterine Dilator Double-Ended 3/4mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-DIL-1601-STD', 'Standard Standard Specimen', 'Standard',
    1250, 5.8, 5.34, 4.58,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 77: Pratt Uterine Dilator Double-Ended Oval Tip 13/15 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-DIL-1602', 'pratt-uterine-dilator-double-ended-oval-tip-13-15-fr', 'Pratt Uterine Dilator Double-Ended Oval Tip 13/15 Fr', 'active', 'Pratt Uterine Dilator Double-Ended Oval Tip 13/15 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/pratt-uterine-dilator-double-ended-oval-tip-13-15-fr/specimen-primary.webp', 'Pratt Uterine Dilator Double-Ended Oval Tip 13/15 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-DIL-1602-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.6, 6.07, 5.21,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 78: Hank Uterine Dilator Double-Ended Ribbed Stop 11/12 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-DIL-1603', 'hank-uterine-dilator-double-ended-ribbed-stop-11-12-fr', 'Hank Uterine Dilator Double-Ended Ribbed Stop 11/12 Fr', 'active', 'Hank Uterine Dilator Double-Ended Ribbed Stop 11/12 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/hank-uterine-dilator-double-ended-ribbed-stop-11-12-fr/specimen-primary.webp', 'Hank Uterine Dilator Double-Ended Ribbed Stop 11/12 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-DIL-1603-STD', 'Standard Standard Specimen', 'Standard',
    1550, 7, 6.44, 5.53,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 79: Bakes Common Bile Duct Dilator Malleable 3mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-DIL-1604', 'bakes-common-bile-duct-dilator-malleable-3mm', 'Bakes Common Bile Duct Dilator Malleable 3mm', 'active', 'Bakes Common Bile Duct Dilator Malleable 3mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/bakes-common-bile-duct-dilator-malleable-3mm/specimen-primary.webp', 'Bakes Common Bile Duct Dilator Malleable 3mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-DIL-1604-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10, 9.20, 7.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 80: Trousseau Tracheal Dilator Three-Blade 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-DIL-1605', 'trousseau-tracheal-dilator-three-blade-140mm', 'Trousseau Tracheal Dilator Three-Blade 140mm', 'active', 'Trousseau Tracheal Dilator Three-Blade 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IIA standards.',
    'emergency', 'reusable', 'class_iia', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/trousseau-tracheal-dilator-three-blade-140mm/specimen-primary.webp', 'Trousseau Tracheal Dilator Three-Blade 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-DIL-1605-STD', 'Standard Standard Specimen', 'Standard',
    3800, 17.5, 16.10, 13.83,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hammers & Mallets (hammers-mallets)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hammers & Mallets', 'hammers-mallets', 'Orthopedics & Plastic Surgery', 'Precision handcrafted hammers & mallets manufactured in Sialkot from certified surgical alloys for clinical excellence in Orthopedics & Plastic Surgery.', true, 17)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 81: Cottle Surgical Mallet Stainless Dual Flat Head 240g
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HAM-1701', 'cottle-surgical-mallet-stainless-dual-flat-head-240g', 'Cottle Surgical Mallet Stainless Dual Flat Head 240g', 'active', 'Cottle Surgical Mallet Stainless Dual Flat Head 240g. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 Austenitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 304 Austenitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/cottle-surgical-mallet-stainless-dual-flat-head-240g/specimen-primary.webp', 'Cottle Surgical Mallet Stainless Dual Flat Head 240g - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HAM-1701-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 82: Mead Bone Mallet Replaceable Nylon Facings 300g
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HAM-1702', 'mead-bone-mallet-replaceable-nylon-facings-300g', 'Mead Bone Mallet Replaceable Nylon Facings 300g', 'active', 'Mead Bone Mallet Replaceable Nylon Facings 300g. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 with Medical Delrin with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 304 with Medical Delrin', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/mead-bone-mallet-replaceable-nylon-facings-300g/specimen-primary.webp', 'Mead Bone Mallet Replaceable Nylon Facings 300g - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HAM-1702-STD', 'Standard Standard Specimen', 'Standard',
    4200, 19, 17.48, 15.01,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 83: Lucae Compact Orthopedic Bone Mallet 200g
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HAM-1703', 'lucae-compact-orthopedic-bone-mallet-200g', 'Lucae Compact Orthopedic Bone Mallet 200g', 'active', 'Lucae Compact Orthopedic Bone Mallet 200g. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 Austenitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 304 Austenitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/lucae-compact-orthopedic-bone-mallet-200g/specimen-primary.webp', 'Lucae Compact Orthopedic Bone Mallet 200g - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HAM-1703-STD', 'Standard Standard Specimen', 'Standard',
    3100, 14, 12.88, 11.06,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 84: Gerzog Weighted Lead Core Surgical Mallet 250g
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HAM-1704', 'gerzog-weighted-lead-core-surgical-mallet-250g', 'Gerzog Weighted Lead Core Surgical Mallet 250g', 'active', 'Gerzog Weighted Lead Core Surgical Mallet 250g. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Solid Stainless with Lead Core with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'Solid Stainless with Lead Core', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/gerzog-weighted-lead-core-surgical-mallet-250g/specimen-primary.webp', 'Gerzog Weighted Lead Core Surgical Mallet 250g - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HAM-1704-STD', 'Standard Standard Specimen', 'Standard',
    4800, 22, 20.24, 17.38,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 85: Bergmann Solid Heavy Orthopedic Mallet 350g
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HAM-1705', 'bergmann-solid-heavy-orthopedic-mallet-350g', 'Bergmann Solid Heavy Orthopedic Mallet 350g', 'active', 'Bergmann Solid Heavy Orthopedic Mallet 350g. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 Austenitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 304 Austenitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/bergmann-solid-heavy-orthopedic-mallet-350g/specimen-primary.webp', 'Bergmann Solid Heavy Orthopedic Mallet 350g - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HAM-1705-STD', 'Standard Standard Specimen', 'Standard',
    4500, 20.5, 18.86, 16.20,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Lid Plate (lid-plate)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Lid Plate', 'lid-plate', 'Ophthalmic & Plastic Surgery', 'Precision handcrafted lid plate manufactured in Sialkot from certified surgical alloys for clinical excellence in Ophthalmic & Plastic Surgery.', true, 18)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 86: Jaeger Lid Plate Stainless Double-Ended Concave/Convex
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-LID-1801', 'jaeger-lid-plate-stainless-double-ended-concave-convex', 'Jaeger Lid Plate Stainless Double-Ended Concave/Convex', 'active', 'Jaeger Lid Plate Stainless Double-Ended Concave/Convex. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/jaeger-lid-plate-stainless-double-ended-concave-convex/specimen-primary.webp', 'Jaeger Lid Plate Stainless Double-Ended Concave/Convex - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-LID-1801-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 87: Desmarres Lid Retractor & Guard Plate Size 2 14mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-LID-1802', 'desmarres-lid-retractor-guard-plate-size-2-14mm', 'Desmarres Lid Retractor & Guard Plate Size 2 14mm', 'active', 'Desmarres Lid Retractor & Guard Plate Size 2 14mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/desmarres-lid-retractor-guard-plate-size-2-14mm/specimen-primary.webp', 'Desmarres Lid Retractor & Guard Plate Size 2 14mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-LID-1802-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 88: Wright Fascia Needle & Eyelid Plate Guide Set
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-LID-1803', 'wright-fascia-needle-eyelid-plate-guide-set', 'Wright Fascia Needle & Eyelid Plate Guide Set', 'active', 'Wright Fascia Needle & Eyelid Plate Guide Set. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/wright-fascia-needle-eyelid-plate-guide-set/specimen-primary.webp', 'Wright Fascia Needle & Eyelid Plate Guide Set - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-LID-1803-STD', 'Standard Standard Specimen', 'Standard',
    2900, 13, 11.96, 10.27,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 89: Castroviejo Eye Speculum and Scleral Guard Plate
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-LID-1804', 'castroviejo-eye-speculum-and-scleral-guard-plate', 'Castroviejo Eye Speculum and Scleral Guard Plate', 'active', 'Castroviejo Eye Speculum and Scleral Guard Plate. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/castroviejo-eye-speculum-and-scleral-guard-plate/specimen-primary.webp', 'Castroviejo Eye Speculum and Scleral Guard Plate - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-LID-1804-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 90: Berke Ptosis Lid Plate with Micro Serrations
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-LID-1805', 'berke-ptosis-lid-plate-with-micro-serrations', 'Berke Ptosis Lid Plate with Micro Serrations', 'active', 'Berke Ptosis Lid Plate with Micro Serrations. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/berke-ptosis-lid-plate-with-micro-serrations/specimen-primary.webp', 'Berke Ptosis Lid Plate with Micro Serrations - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-LID-1805-STD', 'Standard Standard Specimen', 'Standard',
    2150, 9.8, 9.02, 7.74,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Punches & Snare (punches-snare)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Punches & Snare', 'punches-snare', 'ENT & Otolaryngology', 'Precision handcrafted punches & snare manufactured in Sialkot from certified surgical alloys for clinical excellence in ENT & Otolaryngology.', true, 19)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 91: Citelli Antrum Bone Punch 3mm Up-Biting 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PUN-1901', 'citelli-antrum-bone-punch-3mm-up-biting-180mm', 'Citelli Antrum Bone Punch 3mm Up-Biting 180mm', 'active', 'Citelli Antrum Bone Punch 3mm Up-Biting 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/citelli-antrum-bone-punch-3mm-up-biting-180mm/specimen-primary.webp', 'Citelli Antrum Bone Punch 3mm Up-Biting 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PUN-1901-STD', 'Standard Standard Specimen', 'Standard',
    6800, 31, 28.52, 24.49,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 92: Hajek-Kofler 360-Degree Rotating Sphenoid Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PUN-1902', 'hajek-kofler-360-degree-rotating-sphenoid-punch', 'Hajek-Kofler 360-Degree Rotating Sphenoid Punch', 'active', 'Hajek-Kofler 360-Degree Rotating Sphenoid Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/hajek-kofler-360-degree-rotating-sphenoid-punch/specimen-primary.webp', 'Hajek-Kofler 360-Degree Rotating Sphenoid Punch - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PUN-1902-STD', 'Standard Standard Specimen', 'Standard',
    8900, 41, 37.72, 32.39,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 93: Krause Ear Polyp Snare Bayonet Shaft with Wire Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PUN-1903', 'krause-ear-polyp-snare-bayonet-shaft-with-wire-loop', 'Krause Ear Polyp Snare Bayonet Shaft with Wire Loop', 'active', 'Krause Ear Polyp Snare Bayonet Shaft with Wire Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/krause-ear-polyp-snare-bayonet-shaft-with-wire-loop/specimen-primary.webp', 'Krause Ear Polyp Snare Bayonet Shaft with Wire Loop - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PUN-1903-STD', 'Standard Standard Specimen', 'Standard',
    3800, 17.5, 16.10, 13.83,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 94: Wilde Nasal Snare Angled Shaft with Finger Rings
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PUN-1904', 'wilde-nasal-snare-angled-shaft-with-finger-rings', 'Wilde Nasal Snare Angled Shaft with Finger Rings', 'active', 'Wilde Nasal Snare Angled Shaft with Finger Rings. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/wilde-nasal-snare-angled-shaft-with-finger-rings/specimen-primary.webp', 'Wilde Nasal Snare Angled Shaft with Finger Rings - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PUN-1904-STD', 'Standard Standard Specimen', 'Standard',
    4100, 18.8, 17.30, 14.85,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 95: Eve Tonsil Snare Ratchet Mechanism with Wire Cannula
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-PUN-1905', 'eve-tonsil-snare-ratchet-mechanism-with-wire-cannula', 'Eve Tonsil Snare Ratchet Mechanism with Wire Cannula', 'active', 'Eve Tonsil Snare Ratchet Mechanism with Wire Cannula. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/eve-tonsil-snare-ratchet-mechanism-with-wire-cannula/specimen-primary.webp', 'Eve Tonsil Snare Ratchet Mechanism with Wire Cannula - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-PUN-1905-STD', 'Standard Standard Specimen', 'Standard',
    4600, 21, 19.32, 16.59,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scalpel (scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scalpel', 'scalpel', 'General & Micro Surgery', 'Precision handcrafted scalpel manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Micro Surgery.', true, 20)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 96: Scalpel Handle #3 Standard Fit for Blades 10-15
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCL-2001', 'scalpel-handle-3-standard-fit-for-blades-10-15', 'Scalpel Handle #3 Standard Fit for Blades 10-15', 'active', 'Scalpel Handle #3 Standard Fit for Blades 10-15. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 316 Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 316 Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/scalpel-handle-3-standard-fit-for-blades-10-15/specimen-primary.webp', 'Scalpel Handle #3 Standard Fit for Blades 10-15 - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCL-2001-STD', 'Standard Standard Specimen', 'Standard',
    650, 3, 2.76, 2.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 97: Scalpel Handle #4 Heavy Fit for Blades 20-25
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCL-2002', 'scalpel-handle-4-heavy-fit-for-blades-20-25', 'Scalpel Handle #4 Heavy Fit for Blades 20-25', 'active', 'Scalpel Handle #4 Heavy Fit for Blades 20-25. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 316 Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 316 Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/scalpel-handle-4-heavy-fit-for-blades-20-25/specimen-primary.webp', 'Scalpel Handle #4 Heavy Fit for Blades 20-25 - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCL-2002-STD', 'Standard Standard Specimen', 'Standard',
    680, 3.1, 2.85, 2.45,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 98: Scalpel Handle #7 Slender Long Reach 160mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCL-2003', 'scalpel-handle-7-slender-long-reach-160mm', 'Scalpel Handle #7 Slender Long Reach 160mm', 'active', 'Scalpel Handle #7 Slender Long Reach 160mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 316 Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 316 Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/scalpel-handle-7-slender-long-reach-160mm/specimen-primary.webp', 'Scalpel Handle #7 Slender Long Reach 160mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCL-2003-STD', 'Standard Standard Specimen', 'Standard',
    850, 3.9, 3.59, 3.08,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 99: Beaver Micro Scalpel Handle Knurled Round Collet 100mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCL-2004', 'beaver-micro-scalpel-handle-knurled-round-collet-100mm', 'Beaver Micro Scalpel Handle Knurled Round Collet 100mm', 'active', 'Beaver Micro Scalpel Handle Knurled Round Collet 100mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Titanium Alloy Ti-6Al-4V with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'Titanium Alloy Ti-6Al-4V', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/beaver-micro-scalpel-handle-knurled-round-collet-100mm/specimen-primary.webp', 'Beaver Micro Scalpel Handle Knurled Round Collet 100mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCL-2004-STD', 'Standard Standard Specimen', 'Standard',
    3200, 14.8, 13.62, 11.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 100: Scalpel Handle #3 Graduated with Metric Ruler 125mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCL-2005', 'scalpel-handle-3-graduated-with-metric-ruler-125mm', 'Scalpel Handle #3 Graduated with Metric Ruler 125mm', 'active', 'Scalpel Handle #3 Graduated with Metric Ruler 125mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 316 Surgical Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'AISI 316 Surgical Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/scalpel-handle-3-graduated-with-metric-ruler-125mm/specimen-primary.webp', 'Scalpel Handle #3 Graduated with Metric Ruler 125mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCL-2005-STD', 'Standard Standard Specimen', 'Standard',
    920, 4.2, 3.86, 3.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Suction Tubes (suction-tubes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Suction Tubes', 'suction-tubes', 'General & ENT Surgery', 'Precision handcrafted suction tubes manufactured in Sialkot from certified surgical alloys for clinical excellence in General & ENT Surgery.', true, 21)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 101: Frazier Suction Tube Angled with Cut-Off Hole 8 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SUC-2101', 'frazier-suction-tube-angled-with-cut-off-hole-8-fr', 'Frazier Suction Tube Angled with Cut-Off Hole 8 Fr', 'active', 'Frazier Suction Tube Angled with Cut-Off Hole 8 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/frazier-suction-tube-angled-with-cut-off-hole-8-fr/specimen-primary.webp', 'Frazier Suction Tube Angled with Cut-Off Hole 8 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SUC-2101-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 102: Yankauer Rigid Suction Tube with Removable Tip 270mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SUC-2102', 'yankauer-rigid-suction-tube-with-removable-tip-270mm', 'Yankauer Rigid Suction Tube with Removable Tip 270mm', 'active', 'Yankauer Rigid Suction Tube with Removable Tip 270mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/yankauer-rigid-suction-tube-with-removable-tip-270mm/specimen-primary.webp', 'Yankauer Rigid Suction Tube with Removable Tip 270mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SUC-2102-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10, 9.20, 7.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 103: Poole Abdominal Suction Tube Perforated Outer Sheath 30 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SUC-2103', 'poole-abdominal-suction-tube-perforated-outer-sheath-30-fr', 'Poole Abdominal Suction Tube Perforated Outer Sheath 30 Fr', 'active', 'Poole Abdominal Suction Tube Perforated Outer Sheath 30 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/poole-abdominal-suction-tube-perforated-outer-sheath-30-fr/specimen-primary.webp', 'Poole Abdominal Suction Tube Perforated Outer Sheath 30 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SUC-2103-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 104: Baron Neuro Micro Suction Tube Fine Tip 5 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SUC-2104', 'baron-neuro-micro-suction-tube-fine-tip-5-fr', 'Baron Neuro Micro Suction Tube Fine Tip 5 Fr', 'active', 'Baron Neuro Micro Suction Tube Fine Tip 5 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/baron-neuro-micro-suction-tube-fine-tip-5-fr/specimen-primary.webp', 'Baron Neuro Micro Suction Tube Fine Tip 5 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SUC-2104-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 105: Ferguson Otologic Suction Tube Curved 7 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SUC-2105', 'ferguson-otologic-suction-tube-curved-7-fr', 'Ferguson Otologic Suction Tube Curved 7 Fr', 'active', 'Ferguson Otologic Suction Tube Curved 7 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/ferguson-otologic-suction-tube-curved-7-fr/specimen-primary.webp', 'Ferguson Otologic Suction Tube Curved 7 Fr - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SUC-2105-STD', 'Standard Standard Specimen', 'Standard',
    1750, 8, 7.36, 6.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Clamps (clamps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Clamps', 'clamps', 'General & Cardiovascular', 'Precision handcrafted clamps manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Cardiovascular.', true, 22)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 106: Kelly Hemostatic Forceps Clamp Curved 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CLP-2201', 'kelly-hemostatic-forceps-clamp-curved-140mm', 'Kelly Hemostatic Forceps Clamp Curved 140mm', 'active', 'Kelly Hemostatic Forceps Clamp Curved 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/kelly-hemostatic-forceps-clamp-curved-140mm/specimen-primary.webp', 'Kelly Hemostatic Forceps Clamp Curved 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CLP-2201-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 107: Crile Hemostat Clamp Straight Cross-Serrated 140mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CLP-2202', 'crile-hemostat-clamp-straight-cross-serrated-140mm', 'Crile Hemostat Clamp Straight Cross-Serrated 140mm', 'active', 'Crile Hemostat Clamp Straight Cross-Serrated 140mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/crile-hemostat-clamp-straight-cross-serrated-140mm/specimen-primary.webp', 'Crile Hemostat Clamp Straight Cross-Serrated 140mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CLP-2202-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.8, 6.26, 5.37,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 108: Halsted Mosquito Clamp Curved Ultra-Fine 125mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CLP-2203', 'halsted-mosquito-clamp-curved-ultra-fine-125mm', 'Halsted Mosquito Clamp Curved Ultra-Fine 125mm', 'active', 'Halsted Mosquito Clamp Curved Ultra-Fine 125mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/halsted-mosquito-clamp-curved-ultra-fine-125mm/specimen-primary.webp', 'Halsted Mosquito Clamp Curved Ultra-Fine 125mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CLP-2203-STD', 'Standard Standard Specimen', 'Standard',
    1350, 6.2, 5.70, 4.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 109: Rochester-Pean Hemostatic Clamp Straight 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CLP-2204', 'rochester-pean-hemostatic-clamp-straight-180mm', 'Rochester-Pean Hemostatic Clamp Straight 180mm', 'active', 'Rochester-Pean Hemostatic Clamp Straight 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/rochester-pean-hemostatic-clamp-straight-180mm/specimen-primary.webp', 'Rochester-Pean Hemostatic Clamp Straight 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CLP-2204-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 110: Kocher Hemostatic Clamp Straight 1x2 Teeth 160mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-CLP-2205', 'kocher-hemostatic-clamp-straight-1x2-teeth-160mm', 'Kocher Hemostatic Clamp Straight 1x2 Teeth 160mm', 'active', 'Kocher Hemostatic Clamp Straight 1x2 Teeth 160mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/kocher-hemostatic-clamp-straight-1x2-teeth-160mm/specimen-primary.webp', 'Kocher Hemostatic Clamp Straight 1x2 Teeth 160mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-CLP-2205-STD', 'Standard Standard Specimen', 'Standard',
    1750, 8, 7.36, 6.32,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Elevators (elevators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Elevators', 'elevators', 'Orthopedics & Spine', 'Precision handcrafted elevators manufactured in Sialkot from certified surgical alloys for clinical excellence in Orthopedics & Spine.', true, 23)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 111: Freer Periosteal Elevator Sharp/Blunt 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ELV-2301', 'freer-periosteal-elevator-sharp-blunt-180mm', 'Freer Periosteal Elevator Sharp/Blunt 180mm', 'active', 'Freer Periosteal Elevator Sharp/Blunt 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/freer-periosteal-elevator-sharp-blunt-180mm/specimen-primary.webp', 'Freer Periosteal Elevator Sharp/Blunt 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ELV-2301-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 112: Cobb Spinal Bone Elevator Round Knurled Handle 10mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ELV-2302', 'cobb-spinal-bone-elevator-round-knurled-handle-10mm', 'Cobb Spinal Bone Elevator Round Knurled Handle 10mm', 'active', 'Cobb Spinal Bone Elevator Round Knurled Handle 10mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/cobb-spinal-bone-elevator-round-knurled-handle-10mm/specimen-primary.webp', 'Cobb Spinal Bone Elevator Round Knurled Handle 10mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ELV-2302-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 113: Langenbeck Periosteal Elevator Narrow Curved Blade 190mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ELV-2303', 'langenbeck-periosteal-elevator-narrow-curved-blade-190mm', 'Langenbeck Periosteal Elevator Narrow Curved Blade 190mm', 'active', 'Langenbeck Periosteal Elevator Narrow Curved Blade 190mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/langenbeck-periosteal-elevator-narrow-curved-blade-190mm/specimen-primary.webp', 'Langenbeck Periosteal Elevator Narrow Curved Blade 190mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ELV-2303-STD', 'Standard Standard Specimen', 'Standard',
    2200, 10, 9.20, 7.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 114: Key Periosteal Elevator Wide Curved Edge 12mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ELV-2304', 'key-periosteal-elevator-wide-curved-edge-12mm', 'Key Periosteal Elevator Wide Curved Edge 12mm', 'active', 'Key Periosteal Elevator Wide Curved Edge 12mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/key-periosteal-elevator-wide-curved-edge-12mm/specimen-primary.webp', 'Key Periosteal Elevator Wide Curved Edge 12mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ELV-2304-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 115: Joseph Periosteal Elevator Rhinoplasty Curved 4mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-ELV-2305', 'joseph-periosteal-elevator-rhinoplasty-curved-4mm', 'Joseph Periosteal Elevator Rhinoplasty Curved 4mm', 'active', 'Joseph Periosteal Elevator Rhinoplasty Curved 4mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/joseph-periosteal-elevator-rhinoplasty-curved-4mm/specimen-primary.webp', 'Joseph Periosteal Elevator Rhinoplasty Curved 4mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-ELV-2305-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hooks (hooks)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hooks', 'hooks', 'Plastic & ENT Surgery', 'Precision handcrafted hooks manufactured in Sialkot from certified surgical alloys for clinical excellence in Plastic & ENT Surgery.', true, 24)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 116: Joseph Skin Hook Single Sharp Prong 160mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HOK-2401', 'joseph-skin-hook-single-sharp-prong-160mm', 'Joseph Skin Hook Single Sharp Prong 160mm', 'active', 'Joseph Skin Hook Single Sharp Prong 160mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/joseph-skin-hook-single-sharp-prong-160mm/specimen-primary.webp', 'Joseph Skin Hook Single Sharp Prong 160mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HOK-2401-STD', 'Standard Standard Specimen', 'Standard',
    950, 4.4, 4.05, 3.48,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 117: Guthrie Double Skin Hook 2 Sharp Prongs 130mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HOK-2402', 'guthrie-double-skin-hook-2-sharp-prongs-130mm', 'Guthrie Double Skin Hook 2 Sharp Prongs 130mm', 'active', 'Guthrie Double Skin Hook 2 Sharp Prongs 130mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/guthrie-double-skin-hook-2-sharp-prongs-130mm/specimen-primary.webp', 'Guthrie Double Skin Hook 2 Sharp Prongs 130mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HOK-2402-STD', 'Standard Standard Specimen', 'Standard',
    1150, 5.2, 4.78, 4.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 118: Gillies Delicate Skin Hook Fine Curve 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HOK-2403', 'gillies-delicate-skin-hook-fine-curve-180mm', 'Gillies Delicate Skin Hook Fine Curve 180mm', 'active', 'Gillies Delicate Skin Hook Fine Curve 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/gillies-delicate-skin-hook-fine-curve-180mm/specimen-primary.webp', 'Gillies Delicate Skin Hook Fine Curve 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HOK-2403-STD', 'Standard Standard Specimen', 'Standard',
    1200, 5.5, 5.06, 4.35,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 119: Graefe Strabismus Hook Medium Curve 130mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HOK-2404', 'graefe-strabismus-hook-medium-curve-130mm', 'Graefe Strabismus Hook Medium Curve 130mm', 'active', 'Graefe Strabismus Hook Medium Curve 130mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/graefe-strabismus-hook-medium-curve-130mm/specimen-primary.webp', 'Graefe Strabismus Hook Medium Curve 130mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HOK-2404-STD', 'Standard Standard Specimen', 'Standard',
    1100, 5, 4.60, 3.95,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 120: Volkmann Bone Retractor Hook 4 Sharp Prongs 220mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-HOK-2405', 'volkmann-bone-retractor-hook-4-sharp-prongs-220mm', 'Volkmann Bone Retractor Hook 4 Sharp Prongs 220mm', 'active', 'Volkmann Bone Retractor Hook 4 Sharp Prongs 220mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/volkmann-bone-retractor-hook-4-sharp-prongs-220mm/specimen-primary.webp', 'Volkmann Bone Retractor Hook 4 Sharp Prongs 220mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-HOK-2405-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Mirrors (mirrors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Mirrors', 'mirrors', 'ENT & Dental', 'Precision handcrafted mirrors manufactured in Sialkot from certified surgical alloys for clinical excellence in ENT & Dental.', true, 25)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 121: Rhinolaryngeal Mirror #4 Diameter 20mm with Octagonal Stem
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-MIR-2501', 'rhinolaryngeal-mirror-4-diameter-20mm-with-octagonal-stem', 'Rhinolaryngeal Mirror #4 Diameter 20mm with Octagonal Stem', 'active', 'Rhinolaryngeal Mirror #4 Diameter 20mm with Octagonal Stem. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Rhodium Surface / Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Rhodium Surface / Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/rhinolaryngeal-mirror-4-diameter-20mm-with-octagonal-stem/specimen-primary.webp', 'Rhinolaryngeal Mirror #4 Diameter 20mm with Octagonal Stem - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-MIR-2501-STD', 'Standard Standard Specimen', 'Standard',
    1250, 5.8, 5.34, 4.58,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 122: Dental Examination Mirror #5 Front Surface Plane Anti-Fog
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-MIR-2502', 'dental-examination-mirror-5-front-surface-plane-anti-fog', 'Dental Examination Mirror #5 Front Surface Plane Anti-Fog', 'active', 'Dental Examination Mirror #5 Front Surface Plane Anti-Fog. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Rhodium Surface / Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Rhodium Surface / Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/dental-examination-mirror-5-front-surface-plane-anti-fog/specimen-primary.webp', 'Dental Examination Mirror #5 Front Surface Plane Anti-Fog - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-MIR-2502-STD', 'Standard Standard Specimen', 'Standard',
    850, 3.9, 3.59, 3.08,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 123: Michel Laryngeal Mirror with Ball Socket Swivel Joint
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-MIR-2503', 'michel-laryngeal-mirror-with-ball-socket-swivel-joint', 'Michel Laryngeal Mirror with Ball Socket Swivel Joint', 'active', 'Michel Laryngeal Mirror with Ball Socket Swivel Joint. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Rhodium Surface / Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Rhodium Surface / Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/michel-laryngeal-mirror-with-ball-socket-swivel-joint/specimen-primary.webp', 'Michel Laryngeal Mirror with Ball Socket Swivel Joint - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-MIR-2503-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 124: Rhinoscopic Post-Nasal Mirror #0 Diameter 10mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-MIR-2504', 'rhinoscopic-post-nasal-mirror-0-diameter-10mm', 'Rhinoscopic Post-Nasal Mirror #0 Diameter 10mm', 'active', 'Rhinoscopic Post-Nasal Mirror #0 Diameter 10mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Rhodium Surface / Stainless with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'Rhodium Surface / Stainless', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/rhinoscopic-post-nasal-mirror-0-diameter-10mm/specimen-primary.webp', 'Rhinoscopic Post-Nasal Mirror #0 Diameter 10mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-MIR-2504-STD', 'Standard Standard Specimen', 'Standard',
    1150, 5.2, 4.78, 4.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 125: Surgical Mirror Handle Knurled Standard Thread 110mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-MIR-2505', 'surgical-mirror-handle-knurled-standard-thread-110mm', 'Surgical Mirror Handle Knurled Standard Thread 110mm', 'active', 'Surgical Mirror Handle Knurled Standard Thread 110mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 304 Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'AISI 304 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/surgical-mirror-handle-knurled-standard-thread-110mm/specimen-primary.webp', 'Surgical Mirror Handle Knurled Standard Thread 110mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-MIR-2505-STD', 'Standard Standard Specimen', 'Standard',
    550, 2.5, 2.30, 1.98,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Raspatory (raspatory)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Raspatory', 'raspatory', 'Orthopedics & Rhinoplasty', 'Precision handcrafted raspatory manufactured in Sialkot from certified surgical alloys for clinical excellence in Orthopedics & Rhinoplasty.', true, 26)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 126: Cottle Nasal Raspatory Double-Ended Fine/Coarse Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RSP-2601', 'cottle-nasal-raspatory-double-ended-fine-coarse-teeth', 'Cottle Nasal Raspatory Double-Ended Fine/Coarse Teeth', 'active', 'Cottle Nasal Raspatory Double-Ended Fine/Coarse Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/cottle-nasal-raspatory-double-ended-fine-coarse-teeth/specimen-primary.webp', 'Cottle Nasal Raspatory Double-Ended Fine/Coarse Teeth - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RSP-2601-STD', 'Standard Standard Specimen', 'Standard',
    2800, 12.8, 11.78, 10.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 127: Joseph Nasal Bone Rasp Cross-Cut Fine Teeth 160mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RSP-2602', 'joseph-nasal-bone-rasp-cross-cut-fine-teeth-160mm', 'Joseph Nasal Bone Rasp Cross-Cut Fine Teeth 160mm', 'active', 'Joseph Nasal Bone Rasp Cross-Cut Fine Teeth 160mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/joseph-nasal-bone-rasp-cross-cut-fine-teeth-160mm/specimen-primary.webp', 'Joseph Nasal Bone Rasp Cross-Cut Fine Teeth 160mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RSP-2602-STD', 'Standard Standard Specimen', 'Standard',
    2600, 11.9, 10.95, 9.40,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 128: Fomon Dorsal Nasal Rasp Double-Ended 4-Sided Grit
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RSP-2603', 'fomon-dorsal-nasal-rasp-double-ended-4-sided-grit', 'Fomon Dorsal Nasal Rasp Double-Ended 4-Sided Grit', 'active', 'Fomon Dorsal Nasal Rasp Double-Ended 4-Sided Grit. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/fomon-dorsal-nasal-rasp-double-ended-4-sided-grit/specimen-primary.webp', 'Fomon Dorsal Nasal Rasp Double-Ended 4-Sided Grit - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RSP-2603-STD', 'Standard Standard Specimen', 'Standard',
    3400, 15.5, 14.26, 12.25,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 129: Farabeuf Periosteal Raspatory Straight 150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RSP-2604', 'farabeuf-periosteal-raspatory-straight-150mm', 'Farabeuf Periosteal Raspatory Straight 150mm', 'active', 'Farabeuf Periosteal Raspatory Straight 150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/farabeuf-periosteal-raspatory-straight-150mm/specimen-primary.webp', 'Farabeuf Periosteal Raspatory Straight 150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RSP-2604-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 130: Doyen Rib Raspatory Contour Anatomical Pair (Left & Right)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-RSP-2605', 'doyen-rib-raspatory-contour-anatomical-pair-left-right', 'Doyen Rib Raspatory Contour Anatomical Pair (Left & Right)', 'active', 'Doyen Rib Raspatory Contour Anatomical Pair (Left & Right). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/doyen-rib-raspatory-contour-anatomical-pair-left-right/specimen-primary.webp', 'Doyen Rib Raspatory Contour Anatomical Pair (Left & Right) - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-RSP-2605-STD', 'Standard Standard Specimen', 'Standard',
    4800, 22, 20.24, 17.38,
    1, 25, 1,
    false, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scissors & Shears (scissors-shears)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scissors & Shears', 'scissors-shears', 'General & Microsurgery', 'Precision handcrafted scissors & shears manufactured in Sialkot from certified surgical alloys for clinical excellence in General & Microsurgery.', true, 27)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 131: Metzenbaum Dissecting Scissors 145mm Curved Satin
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCI-2701', 'metzenbaum-dissecting-scissors-145mm-curved-satin', 'Metzenbaum Dissecting Scissors 145mm Curved Satin', 'active', 'Metzenbaum Dissecting Scissors 145mm Curved Satin. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/metzenbaum-dissecting-scissors-145mm-curved-satin/specimen-primary.webp', 'Metzenbaum Dissecting Scissors 145mm Curved Satin - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCI-2701-STD', 'Standard Standard Specimen', 'Standard',
    2100, 9.5, 8.74, 7.51,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 132: Mayo Dissecting Scissors Straight Heavy Beveled 170mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCI-2702', 'mayo-dissecting-scissors-straight-heavy-beveled-170mm', 'Mayo Dissecting Scissors Straight Heavy Beveled 170mm', 'active', 'Mayo Dissecting Scissors Straight Heavy Beveled 170mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/mayo-dissecting-scissors-straight-heavy-beveled-170mm/specimen-primary.webp', 'Mayo Dissecting Scissors Straight Heavy Beveled 170mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCI-2702-STD', 'Standard Standard Specimen', 'Standard',
    2250, 10.2, 9.38, 8.06,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 133: Iris Micro Scissors Straight Delicate 115mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCI-2703', 'iris-micro-scissors-straight-delicate-115mm', 'Iris Micro Scissors Straight Delicate 115mm', 'active', 'Iris Micro Scissors Straight Delicate 115mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/iris-micro-scissors-straight-delicate-115mm/specimen-primary.webp', 'Iris Micro Scissors Straight Delicate 115mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCI-2703-STD', 'Standard Standard Specimen', 'Standard',
    1350, 6.2, 5.70, 4.90,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 134: Stevens Tenotomy Scissors Curved Blunt Tips 110mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCI-2704', 'stevens-tenotomy-scissors-curved-blunt-tips-110mm', 'Stevens Tenotomy Scissors Curved Blunt Tips 110mm', 'active', 'Stevens Tenotomy Scissors Curved Blunt Tips 110mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/stevens-tenotomy-scissors-curved-blunt-tips-110mm/specimen-primary.webp', 'Stevens Tenotomy Scissors Curved Blunt Tips 110mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCI-2704-STD', 'Standard Standard Specimen', 'Standard',
    1850, 8.5, 7.82, 6.71,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 135: Lister Bandage Shears Angled Probe Safety Tip 180mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-SCI-2705', 'lister-bandage-shears-angled-probe-safety-tip-180mm', 'Lister Bandage Shears Angled Probe Safety Tip 180mm', 'active', 'Lister Bandage Shears Angled Probe Safety Tip 180mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Japanese Stainless Steel 410 with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'emergency', 'reusable', 'class_i', 'Japanese Stainless Steel 410', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/lister-bandage-shears-angled-probe-safety-tip-180mm/specimen-primary.webp', 'Lister Bandage Shears Angled Probe Safety Tip 180mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-SCI-2705-STD', 'Standard Standard Specimen', 'Standard',
    1450, 6.6, 6.07, 5.21,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Tongue Depressor (tongue-depressor)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Tongue Depressor', 'tongue-depressor', 'ENT & Oral Surgery', 'Precision handcrafted tongue depressor manufactured in Sialkot from certified surgical alloys for clinical excellence in ENT & Oral Surgery.', true, 28)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 136: Wieder Tongue Depressor Heart-Shaped Serrated Blade Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-TNG-2801', 'wieder-tongue-depressor-heart-shaped-serrated-blade-large', 'Wieder Tongue Depressor Heart-Shaped Serrated Blade Large', 'active', 'Wieder Tongue Depressor Heart-Shaped Serrated Blade Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/wieder-tongue-depressor-heart-shaped-serrated-blade-large/specimen-primary.webp', 'Wieder Tongue Depressor Heart-Shaped Serrated Blade Large - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-TNG-2801-STD', 'Standard Standard Specimen', 'Standard',
    2400, 11, 10.12, 8.69,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 137: Andrews Tongue Depressor with Integrated Suction Channel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-TNG-2802', 'andrews-tongue-depressor-with-integrated-suction-channel', 'Andrews Tongue Depressor with Integrated Suction Channel', 'active', 'Andrews Tongue Depressor with Integrated Suction Channel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 304) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 304)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/andrews-tongue-depressor-with-integrated-suction-channel/specimen-primary.webp', 'Andrews Tongue Depressor with Integrated Suction Channel - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-TNG-2802-STD', 'Standard Standard Specimen', 'Standard',
    3200, 14.5, 13.34, 11.46,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 138: Hartmann Double-Ended Smooth Tongue Blade 150mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-TNG-2803', 'hartmann-double-ended-smooth-tongue-blade-150mm', 'Hartmann Double-Ended Smooth Tongue Blade 150mm', 'active', 'Hartmann Double-Ended Smooth Tongue Blade 150mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Martensitic Stainless Steel with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'ward', 'reusable', 'class_i', 'AISI 420 Martensitic Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/hartmann-double-ended-smooth-tongue-blade-150mm/specimen-primary.webp', 'Hartmann Double-Ended Smooth Tongue Blade 150mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-TNG-2803-STD', 'Standard Standard Specimen', 'Standard',
    1150, 5.2, 4.78, 4.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 139: Mayo Slotted Fenestrated Tongue Depressor 170mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-TNG-2804', 'mayo-slotted-fenestrated-tongue-depressor-170mm', 'Mayo Slotted Fenestrated Tongue Depressor 170mm', 'active', 'Mayo Slotted Fenestrated Tongue Depressor 170mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_I standards.',
    'operating_room', 'reusable', 'class_i', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/mayo-slotted-fenestrated-tongue-depressor-170mm/specimen-primary.webp', 'Mayo Slotted Fenestrated Tongue Depressor 170mm - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-TNG-2804-STD', 'Standard Standard Specimen', 'Standard',
    1650, 7.5, 6.90, 5.93,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Product 140: Davis-Boyle Mouth Gag Tongue Blade Size 3 Ribbed
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WS-TNG-2805', 'davis-boyle-mouth-gag-tongue-blade-size-3-ribbed', 'Davis-Boyle Mouth Gag Tongue Blade Size 3 Ribbed', 'active', 'Davis-Boyle Mouth Gag Tongue Blade Size 3 Ribbed. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from German Stainless Steel (AISI 420) with satin anti-glare finish. Fully autoclavable and compliant with CLASS_IR standards.',
    'operating_room', 'reusable', 'class_ir', 'German Stainless Steel (AISI 420)', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/media/products/davis-boyle-mouth-gag-tongue-blade-size-3-ribbed/specimen-primary.webp', 'Davis-Boyle Mouth Gag Tongue Blade Size 3 Ribbed - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WS-TNG-2805-STD', 'Standard Standard Specimen', 'Standard',
    2800, 12.8, 11.78, 10.11,
    1, 25, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;

END $$;
