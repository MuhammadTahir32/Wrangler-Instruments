const fs = require("node:fs");
const path = require("node:path");

const rawCatalog = require("../data/sample-catalog.json");
const taxonomy = require("../data/taxonomy.json");

let sql = `-- ====================================================================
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
`;

let productCount = 0;

for (const cat of taxonomy.categories) {
  const catDesc = `Precision handcrafted ${cat.name.toLowerCase()} manufactured in Sialkot.`;
  sql += `
  -- Category: ${cat.name} (${cat.slug})
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('${cat.name.replace(/'/g, "''")}', '${cat.slug}', '${cat.specialty || ''}', '${catDesc}', true, ${cat.sort_order || 1})
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;
`;

  const productsInCat = rawCatalog.filter((p) => p.category_slug === cat.slug);

  for (const prod of productsInCat) {
    productCount++;
    const prodDesc = `${prod.name.replace(/'/g, "''")}. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from ${prod.material || 'Stainless Steel'} with satin anti-glare finish.`;
    const imagePath = prod.images && prod.images[0] ? prod.images[0] : '/images/products/placeholder.webp';
    const grade = (prod.grade || '').toLowerCase().includes('triple') ? 'operating_room' : 'ward_clinic';
    const mdr = 'class_i';
    
    let pricePkr = prod.price_pkr || 1500;
    let priceUsd = Math.round(pricePkr / 278) || 10;
    const cod = prod.cod_eligible ? 'true' : 'false';

    sql += `
  -- Product ${productCount}: ${prod.name.replace(/'/g, "''")}
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, '${prod.sku}', '${prod.slug}', '${prod.name.replace(/'/g, "''")}', 'active', '${prodDesc}',
    '${grade}', 'reusable', '${mdr}', '${prod.material || 'AISI 420'}', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '${imagePath}', '${prod.name.replace(/'/g, "''")} - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, '${prod.sku}', 'Standard Variant', '${prod.length_mm ? prod.length_mm + 'mm' : 'Standard'}',
    ${pricePkr}, ${priceUsd}, ${Math.round(priceUsd * 0.9)}, ${Math.round(priceUsd * 0.8)},
    1, 50, 1,
    ${cod}, true, true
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
`;
  }
}

sql += `
END $$;
`;

fs.writeFileSync(path.join(__dirname, "../supabase/seed.sql"), sql, "utf-8");
fs.writeFileSync(path.join(__dirname, "../supabase/migrations/20261007000010_seed_data.sql"), sql, "utf-8");
console.log("Supabase seed.sql and migration updated successfully with " + productCount + " products.");
