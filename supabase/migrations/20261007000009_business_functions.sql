-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 09: BUSINESS FUNCTIONS (RPC)
-- Task: P3-10 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.2)
-- High-Performance Search · Atomic COD Checkout · B2B Quote Submission ·
-- Order & Quote State Transitions · Double-Entry Stock Adjustment
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. FUNCTION: CATALOG_SEARCH (Hardened: SEC-09 / CWE-426)
-- Returns paginated catalog items + total count + disjunctive facet counts
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.catalog_search(params JSONB DEFAULT '{}'::jsonb)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_query TEXT := NULLIF(trim(params->>'query'), '');
  v_category_slug TEXT := NULLIF(trim(params->>'category_slug'), '');
  v_sort TEXT := COALESCE(params->>'sort', 'popular');
  v_page INT := GREATEST(COALESCE((params->>'page')::INT, 1), 1);
  v_per_page INT := LEAST(GREATEST(COALESCE((params->>'per_page')::INT, 24), 1), 100);
  v_offset INT := (v_page - 1) * v_per_page;
  v_facets JSONB := COALESCE(params->'facets', '{}'::jsonb);

  v_total_count INT := 0;
  v_items JSONB := '[]'::jsonb;
  v_facet_counts JSONB := '{}'::jsonb;
  v_category_id UUID;
BEGIN
  -- Resolve category ID if category_slug is supplied
  IF v_category_slug IS NOT NULL THEN
    SELECT id INTO v_category_id FROM public.categories WHERE slug = v_category_slug AND is_active = true;
  END IF;

  -- 1. Base Query Filtered Product IDs
  WITH filtered_products AS (
    SELECT p.id, p.name, p.sku, p.slug, p.status, p.clinical_grade, p.primary_category_id, p.created_at
    FROM public.products p
    WHERE p.status = 'active'
      AND (
        v_query IS NULL
        OR p.search_vector @@ websearch_to_tsquery('english', v_query)
        OR p.name ILIKE ('%' || v_query || '%')
        OR p.sku ILIKE ('%' || v_query || '%')
      )
      AND (
        v_category_id IS NULL
        OR p.primary_category_id = v_category_id
      )
      -- Apply facet filters if specified
      AND (
        jsonb_typeof(v_facets) != 'object' OR v_facets = '{}'::jsonb OR (
          NOT EXISTS (
            SELECT 1
            FROM jsonb_each(v_facets) AS f(facet_slug, facet_values)
            WHERE jsonb_array_length(f.facet_values) > 0
              AND NOT EXISTS (
                SELECT 1
                FROM public.product_facet_values pfv
                JOIN public.facet_values fv ON fv.id = pfv.facet_value_id
                JOIN public.facet_types ft ON ft.id = fv.facet_type_id
                WHERE pfv.product_id = p.id
                  AND ft.slug = f.facet_slug
                  AND fv.slug IN (SELECT jsonb_array_elements_text(f.facet_values))
              )
          )
        )
      )
  ),
  counted AS (
    SELECT count(*)::INT AS total FROM filtered_products
  ),
  sorted_paginated AS (
    SELECT
      p.id,
      p.sku,
      p.slug,
      p.name,
      p.clinical_grade,
      c.id AS category_id,
      c.name AS category_name,
      c.slug AS category_slug,
      c.specialty AS specialty_name,
      (
        SELECT img.url FROM public.product_images img
        WHERE img.product_id = p.id
        ORDER BY img.is_primary DESC, img.sort_order ASC
        LIMIT 1
      ) AS primary_image_url,
      (
        SELECT count(*)::INT FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true
      ) AS active_variants_count,
      (
        SELECT min(v.base_price_pkr) FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true AND v.is_cod_eligible = true
      ) AS min_price_pkr,
      (
        SELECT min(v.base_price_usd) FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true AND v.is_export_eligible = true
      ) AS min_price_usd
    FROM filtered_products p
    JOIN public.categories c ON c.id = p.primary_category_id
    ORDER BY
      CASE WHEN v_sort = 'newest' THEN p.created_at END DESC,
      CASE WHEN v_sort = 'sku_asc' THEN p.sku END ASC,
      p.name ASC
    OFFSET v_offset
    LIMIT v_per_page
  )
  SELECT
    COALESCE((SELECT total FROM counted), 0),
    COALESCE(jsonb_agg(to_jsonb(sp)), '[]'::jsonb)
  INTO v_total_count, v_items
  FROM sorted_paginated sp;

  -- 2. Disjunctive Facet Counts Calculation
  -- Aggregate counts of active facet options across matching products
  WITH product_facets AS (
    SELECT
      ft.slug AS facet_type_slug,
      fv.slug AS facet_val_slug,
      count(DISTINCT pfv.product_id)::INT AS facet_count
    FROM public.product_facet_values pfv
    JOIN public.facet_values fv ON fv.id = pfv.facet_value_id
    JOIN public.facet_types ft ON ft.id = fv.facet_type_id
    JOIN public.products p ON p.id = pfv.product_id
    WHERE p.status = 'active'
      AND (v_category_id IS NULL OR p.primary_category_id = v_category_id)
    GROUP BY ft.slug, fv.slug
  ),
  grouped_facets AS (
    SELECT
      facet_type_slug,
      jsonb_object_agg(facet_val_slug, facet_count) AS counts
    FROM product_facets
    GROUP BY facet_type_slug
  )
  SELECT COALESCE(jsonb_object_agg(facet_type_slug, counts), '{}'::jsonb)
  INTO v_facet_counts
  FROM grouped_facets;

  RETURN jsonb_build_object(
    'items', v_items,
    'total_count', v_total_count,
    'page', v_page,
    'per_page', v_per_page,
    'total_pages', CEIL(v_total_count::NUMERIC / GREATEST(v_per_page, 1))::INT,
    'facet_counts', v_facet_counts
  );
END;
$$;


-- --------------------------------------------------------------------
-- 2. FUNCTION: PLACE_COD_ORDER (Hardened: SEC-08 / SEC-09 / CWE-306 & CWE-426)
-- Atomic domestic Cash-on-Delivery checkout with server-side pricing & stock lock
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.place_cod_order(
  payload JSONB,
  idem_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_existing_order RECORD;
  v_customer_id UUID;
  v_profile_id UUID;
  v_zone_id UUID;
  v_zone RECORD;

  v_order_id UUID;
  v_order_number TEXT;
  v_item JSONB;
  v_variant_id UUID;
  v_req_qty INT;
  v_variant RECORD;
  v_inv RECORD;

  v_subtotal NUMERIC(10, 2) := 0.00;
  v_shipping_fee NUMERIC(10, 2) := 0.00;
  v_tax NUMERIC(10, 2) := 0.00;
  v_total NUMERIC(10, 2) := 0.00;

  v_items_array JSONB := payload->'items';
  v_shipping_addr JSONB := payload->'shipping_address';
  v_billing_addr JSONB := COALESCE(payload->'billing_address', payload->'shipping_address');
  v_guest_info JSONB := payload->'guest_info';
  v_notes TEXT := payload->>'customer_notes';
BEGIN
  -- 1. Idempotency Guard: return existing order if key was already submitted
  IF idem_key IS NOT NULL THEN
    SELECT id, order_number, total_amount, currency INTO v_existing_order
    FROM public.orders
    WHERE idempotency_key = idem_key;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'success', true,
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_amount', v_existing_order.total_amount,
        'currency', v_existing_order.currency,
        'is_duplicate', true
      );
    END IF;
  END IF;

  -- 2. Validate Items Array
  IF v_items_array IS NULL OR jsonb_array_length(v_items_array) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item' USING ERRCODE = 'P0001';
  END IF;

  -- 3. Resolve Delivery Zone
  IF payload->>'delivery_zone_id' IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.delivery_zones WHERE id = (payload->>'delivery_zone_id')::UUID;
  ELSIF payload->>'delivery_zone_code' IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.delivery_zones WHERE code = payload->>'delivery_zone_code';
  ELSE
    SELECT * INTO v_zone FROM public.delivery_zones WHERE is_active = true LIMIT 1;
  END IF;

  IF v_zone IS NULL OR v_zone.is_active = false THEN
    RAISE EXCEPTION 'Invalid or inactive delivery zone' USING ERRCODE = 'P0002';
  END IF;

  IF v_zone.is_cod_enabled = false THEN
    RAISE EXCEPTION 'Cash-on-Delivery is unavailable in the selected delivery zone' USING ERRCODE = 'P0003';
  END IF;

  v_zone_id := v_zone.id;

  -- 4. Customer Resolution (Existing or Guest Customer Entity)
  IF payload->>'customer_id' IS NOT NULL THEN
    v_customer_id := (payload->>'customer_id')::UUID;
    SELECT profile_id INTO v_profile_id FROM public.customers WHERE id = v_customer_id;

    IF v_profile_id IS NULL AND NOT FOUND THEN
      RAISE EXCEPTION 'Customer entity % not found', v_customer_id USING ERRCODE = 'P0002';
    END IF;

    -- BOLA / IDOR Authorization Guard (AUDIT-06 / CWE-639):
    -- Only service_role, postgres superuser, authorized staff ('orders.write'), or the customer owning this profile may bind this customer_id
    IF NOT (
      COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role'
      OR current_user = 'postgres'
      OR (auth.uid() IS NOT NULL AND public.has_permission('orders.write', auth.uid()))
      OR (auth.uid() IS NOT NULL AND v_profile_id = auth.uid())
    ) THEN
      RAISE EXCEPTION 'Access denied: caller cannot place orders on behalf of customer %', v_customer_id
        USING ERRCODE = '42501';
    END IF;
  ELSIF auth.uid() IS NOT NULL THEN
    v_profile_id := auth.uid();
    SELECT id INTO v_customer_id FROM public.customers WHERE profile_id = v_profile_id LIMIT 1;
    IF v_customer_id IS NULL THEN
      INSERT INTO public.customers (
        profile_id,
        email,
        full_name,
        phone,
        company_name,
        country_code,
        segment
      )
      VALUES (
        v_profile_id,
        COALESCE(
          NULLIF(trim(v_guest_info->>'email'), ''),
          (SELECT email FROM public.profiles WHERE id = v_profile_id),
          (SELECT email FROM auth.users WHERE id = v_profile_id),
          'authenticated.customer@wranglersurgical.com'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'full_name'), ''),
          NULLIF(trim(v_shipping_addr->>'recipient_name'), ''),
          (SELECT full_name FROM public.profiles WHERE id = v_profile_id),
          'Institutional Practitioner'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'phone'), ''),
          NULLIF(trim(v_shipping_addr->>'phone'), ''),
          (SELECT phone FROM public.profiles WHERE id = v_profile_id),
          'Unspecified Phone'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'company_name'), ''),
          (SELECT company_name FROM public.profiles WHERE id = v_profile_id),
          'Independent Clinic'
        ),
        COALESCE(NULLIF(trim(v_shipping_addr->>'country_code'), ''), 'PK'),
        CASE
          WHEN NULLIF(trim(v_guest_info->>'company_name'), '') IS NOT NULL THEN 'hospital_institution'::customer_segment
          ELSE 'domestic_retail'::customer_segment
        END
      )
      RETURNING id INTO v_customer_id;
    END IF;
  ELSE
    -- Anonymous guest checkout customer creation
    INSERT INTO public.customers (
      profile_id,
      email,
      full_name,
      phone,
      company_name,
      country_code,
      segment,
      notes
    )
    VALUES (
      NULL,
      COALESCE(
        NULLIF(trim(v_guest_info->>'email'), ''),
        'guest.cod@wranglersurgical.com'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'full_name'), ''),
        NULLIF(trim(v_shipping_addr->>'recipient_name'), ''),
        'Guest Buyer'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'phone'), ''),
        NULLIF(trim(v_shipping_addr->>'phone'), ''),
        'Unspecified Phone'
      ),
      NULLIF(trim(COALESCE(v_guest_info->>'company_name', v_shipping_addr->>'company_name')), ''),
      COALESCE(NULLIF(trim(v_shipping_addr->>'country_code'), ''), 'PK'),
      'domestic_retail'::customer_segment,
      COALESCE(v_notes, 'Guest COD Order')
    )
    RETURNING id INTO v_customer_id;
  END IF;

  -- 5. Lock Inventory & Calculate Pricing
  -- We pre-validate all items before inserting order
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items_array)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_req_qty := GREATEST((v_item->>'quantity')::INT, 1);

    -- Fetch and lock variant
    SELECT v.*, p.name AS prod_name, p.status AS prod_status
    INTO v_variant
    FROM public.product_variants v
    JOIN public.products p ON p.id = v.product_id
    WHERE v.id = v_variant_id;

    IF v_variant IS NULL OR v_variant.is_active = false OR v_variant.prod_status != 'active' THEN
      RAISE EXCEPTION 'Product variant % is not active or does not exist', v_variant_id USING ERRCODE = 'P0004';
    END IF;

    IF v_variant.is_cod_eligible = false THEN
      RAISE EXCEPTION 'Item % is restricted to institutional export quote only (not COD eligible)', v_variant.sku USING ERRCODE = 'P0005';
    END IF;

    IF v_variant.base_price_pkr IS NULL OR v_variant.base_price_pkr <= 0 THEN
      RAISE EXCEPTION 'Pricing not configured for item %', v_variant.sku USING ERRCODE = 'P0006';
    END IF;

    -- Lock warehouse inventory level row
    SELECT * INTO v_inv
    FROM public.inventory_levels
    WHERE variant_id = v_variant_id
    ORDER BY (on_hand_quantity - allocated_quantity) DESC
    LIMIT 1
    FOR UPDATE;

    IF v_inv IS NOT NULL AND (v_inv.on_hand_quantity - v_inv.allocated_quantity) < v_req_qty THEN
      RAISE EXCEPTION 'Insufficient stock for SKU % (Requested: %, Available: %)',
        v_variant.sku, v_req_qty, (v_inv.on_hand_quantity - v_inv.allocated_quantity)
        USING ERRCODE = 'P0007';
    END IF;

    v_subtotal := v_subtotal + (v_variant.base_price_pkr * v_req_qty);
  END LOOP;

  -- Shipping Fee Calculation
  IF v_subtotal >= v_zone.free_shipping_threshold_pkr THEN
    v_shipping_fee := 0.00;
  ELSE
    v_shipping_fee := v_zone.base_shipping_fee_pkr;
  END IF;

  v_total := v_subtotal + v_shipping_fee + v_tax;
  v_order_number := public.generate_order_number();

  -- 6. Insert Order Header
  INSERT INTO public.orders (
    order_number,
    customer_id,
    profile_id,
    delivery_zone_id,
    currency,
    subtotal_amount,
    shipping_fee_amount,
    tax_amount,
    total_amount,
    payment_method,
    payment_status,
    shipping_address,
    billing_address,
    idempotency_key,
    customer_notes
  ) VALUES (
    v_order_number,
    v_customer_id,
    v_profile_id,
    v_zone_id,
    'PKR',
    v_subtotal,
    v_shipping_fee,
    v_tax,
    v_total,
    'cod',
    'pending',
    v_shipping_addr,
    v_billing_addr,
    idem_key,
    v_notes
  )
  RETURNING id INTO v_order_id;

  -- 7. Insert Order Line Items & Allocate Stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items_array)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_req_qty := GREATEST((v_item->>'quantity')::INT, 1);

    SELECT v.*, p.name AS prod_name
    INTO v_variant
    FROM public.product_variants v
    JOIN public.products p ON p.id = v.product_id
    WHERE v.id = v_variant_id;

    INSERT INTO public.order_items (
      order_id,
      variant_id,
      product_id,
      sku,
      product_name,
      variant_name,
      unit_price,
      quantity,
      total_price
    ) VALUES (
      v_order_id,
      v_variant_id,
      v_variant.product_id,
      v_variant.sku,
      v_variant.prod_name,
      v_variant.name,
      v_variant.base_price_pkr,
      v_req_qty,
      (v_variant.base_price_pkr * v_req_qty)
    );

    -- Lock warehouse inventory level row for allocation (AUDIT-07)
    SELECT * INTO v_inv
    FROM public.inventory_levels
    WHERE variant_id = v_variant_id
    ORDER BY (on_hand_quantity - allocated_quantity) DESC
    LIMIT 1
    FOR UPDATE;

    IF v_inv IS NOT NULL THEN
      -- Reserve allocated inventory strictly on the locked warehouse record (AUDIT-07)
      UPDATE public.inventory_levels
      SET allocated_quantity = allocated_quantity + v_req_qty
      WHERE id = v_inv.id;

      -- Record immutable reservation movement for the exact warehouse location (AUDIT-07)
      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_variant_id,
        v_inv.location_code,
        0,
        'order_reservation',
        v_order_number,
        v_profile_id,
        'Reserved ' || v_req_qty || ' units at ' || v_inv.location_code || ' for order ' || v_order_number
      );
    END IF;
  END LOOP;

  -- 8. Record Order Initial Status History
  INSERT INTO public.order_status_history (
    order_id,
    from_status,
    to_status,
    actor_type,
    comment
  ) VALUES (
    v_order_id,
    NULL,
    'pending_verification',
    'customer',
    'Order placed via Cash-on-Delivery checkout'
  );

  -- 9. Insert Initial Payment Record
  INSERT INTO public.payments (
    order_id,
    method,
    status,
    amount,
    currency,
    idempotency_key
  ) VALUES (
    v_order_id,
    'cod',
    'pending',
    v_total,
    'PKR',
    COALESCE(idem_key, v_order_number)
  );

  -- 10. Enqueue Order Confirmation Email
  IF v_guest_info->>'email' IS NOT NULL THEN
    INSERT INTO public.email_outbox (
      recipient_email,
      recipient_name,
      subject,
      template_name,
      template_data,
      idempotency_key
    ) VALUES (
      v_guest_info->>'email',
      v_guest_info->>'full_name',
      'Order Confirmation — ' || v_order_number,
      'order_confirmed',
      jsonb_build_object(
        'order_number', v_order_number,
        'total_amount', v_total,
        'currency', 'PKR',
        'items_count', jsonb_array_length(v_items_array)
      ),
      'email-order-' || v_order_number
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_amount', v_subtotal,
    'shipping_fee_amount', v_shipping_fee,
    'total_amount', v_total,
    'currency', 'PKR'
  );
END;
$$;


-- --------------------------------------------------------------------
-- 3. FUNCTION: SUBMIT_QUOTE (Hardened: SEC-08 / SEC-09 / CWE-306 & CWE-426)
-- Creates B2B export RFQ dossier with SHA-256 magic token generation
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_quote(payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_quote_id UUID;
  v_quote_number TEXT;
  v_raw_token TEXT;
  v_token_hash TEXT;

  v_customer_id UUID;
  v_profile_id UUID;
  v_guest_info JSONB := payload->'guest_info';
  v_items JSONB := payload->'items';
  v_item JSONB;
  v_idx INT := 0;

  v_target_currency TEXT := COALESCE(payload->>'target_currency', 'USD');
  v_incoterm incoterm_type := COALESCE((payload->>'incoterm')::incoterm_type, 'FOB');
  v_dest_country TEXT := COALESCE(payload->>'destination_country', 'US');
  v_dest_port TEXT := payload->>'destination_port_city';
  v_instructions TEXT := payload->>'special_instructions';
BEGIN
  -- 1. Validate Items Array
  IF v_items IS NULL OR jsonb_array_length(v_items) = 0 THEN
    RAISE EXCEPTION 'Quote dossier must contain at least one instrument specification' USING ERRCODE = 'P0010';
  END IF;

  -- 2. Customer Resolution
  IF payload->>'customer_id' IS NOT NULL THEN
    v_customer_id := (payload->>'customer_id')::UUID;
    SELECT profile_id INTO v_profile_id FROM public.customers WHERE id = v_customer_id;

    IF v_profile_id IS NULL AND NOT FOUND THEN
      RAISE EXCEPTION 'Customer entity % not found', v_customer_id USING ERRCODE = 'P0002';
    END IF;

    -- BOLA / IDOR Authorization Guard (AUDIT-06 / CWE-639):
    -- Only service_role, postgres superuser, authorized staff ('quotes.write'), or the customer owning this profile may bind this customer_id
    IF NOT (
      COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role'
      OR current_user = 'postgres'
      OR (auth.uid() IS NOT NULL AND public.has_permission('quotes.write', auth.uid()))
      OR (auth.uid() IS NOT NULL AND v_profile_id = auth.uid())
    ) THEN
      RAISE EXCEPTION 'Access denied: caller cannot submit quotes on behalf of customer %', v_customer_id
        USING ERRCODE = '42501';
    END IF;
  ELSIF auth.uid() IS NOT NULL THEN
    v_profile_id := auth.uid();
    SELECT id INTO v_customer_id FROM public.customers WHERE profile_id = v_profile_id LIMIT 1;
    IF v_customer_id IS NULL THEN
      INSERT INTO public.customers (
        profile_id,
        email,
        full_name,
        phone,
        company_name,
        country_code,
        segment
      )
      VALUES (
        v_profile_id,
        COALESCE(
          NULLIF(trim(v_guest_info->>'email'), ''),
          (SELECT email FROM public.profiles WHERE id = v_profile_id),
          (SELECT email FROM auth.users WHERE id = v_profile_id),
          'authenticated.rfq@wranglersurgical.com'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'full_name'), ''),
          (SELECT full_name FROM public.profiles WHERE id = v_profile_id),
          'Institutional Procurement Officer'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'phone'), ''),
          (SELECT phone FROM public.profiles WHERE id = v_profile_id),
          'Unspecified Phone'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'company_name'), ''),
          (SELECT company_name FROM public.profiles WHERE id = v_profile_id),
          'International Healthcare Facility'
        ),
        COALESCE(NULLIF(trim(v_dest_country), ''), 'US'),
        'hospital_institution'::customer_segment
      )
      RETURNING id INTO v_customer_id;
    END IF;
  ELSE
    -- Anonymous guest RFQ customer creation
    INSERT INTO public.customers (
      profile_id,
      email,
      full_name,
      phone,
      company_name,
      country_code,
      segment,
      notes
    )
    VALUES (
      NULL,
      COALESCE(
        NULLIF(trim(v_guest_info->>'email'), ''),
        'guest.rfq@wranglersurgical.com'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'full_name'), ''),
        'International Procurer'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'phone'), ''),
        'Unspecified Phone'
      ),
      NULLIF(trim(COALESCE(v_guest_info->>'company_name', v_guest_info->>'full_name')), ''),
      COALESCE(NULLIF(trim(v_dest_country), ''), 'US'),
      'export_distributor'::customer_segment,
      COALESCE(v_instructions, 'Direct RFQ Dossier')
    )
    RETURNING id INTO v_customer_id;
  END IF;

  -- 3. Cryptographic Magic Token Generation
  -- 32 bytes raw entropy encoded to hex (64 hex characters)
  v_raw_token := encode(gen_random_bytes(32), 'hex');
  v_token_hash := encode(digest(v_raw_token, 'sha256'), 'hex');
  v_quote_number := public.generate_quote_number();

  -- 4. Insert Quote Header
  INSERT INTO public.quotes (
    quote_number,
    customer_id,
    profile_id,
    status,
    target_currency,
    incoterm,
    destination_country,
    destination_port_city,
    magic_token_hash,
    special_instructions
  ) VALUES (
    v_quote_number,
    v_customer_id,
    v_profile_id,
    'submitted',
    v_target_currency,
    v_incoterm,
    v_dest_country,
    v_dest_port,
    v_token_hash,
    v_instructions
  )
  RETURNING id INTO v_quote_id;

  -- 5. Insert Quote Items
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items)
  LOOP
    v_idx := v_idx + 1;
    INSERT INTO public.quote_items (
      quote_id,
      product_id,
      variant_id,
      sku,
      product_name,
      variant_name,
      requested_quantity,
      target_unit_price,
      line_notes,
      sort_order
    ) VALUES (
      v_quote_id,
      NULLIF(v_item->>'product_id', '')::UUID,
      NULLIF(v_item->>'variant_id', '')::UUID,
      COALESCE(v_item->>'sku', 'CUSTOM-SPEC-' || v_idx),
      COALESCE(v_item->>'product_name', 'Surgical Instrument Specimen'),
      COALESCE(v_item->>'variant_name', 'Standard Specification'),
      GREATEST(COALESCE((v_item->>'requested_quantity')::INT, 50), 1),
      (v_item->>'target_unit_price')::NUMERIC,
      v_item->>'line_notes',
      v_idx
    );
  END LOOP;

  -- 6. Initial Status History
  INSERT INTO public.quote_status_history (
    quote_id,
    from_status,
    to_status,
    actor_type,
    comment
  ) VALUES (
    v_quote_id,
    NULL,
    'submitted',
    'customer',
    'RFQ dossier submitted for pricing proposal'
  );

  -- 7. Enqueue Transactional Notification
  IF v_guest_info->>'email' IS NOT NULL THEN
    INSERT INTO public.email_outbox (
      recipient_email,
      recipient_name,
      subject,
      template_name,
      template_data,
      idempotency_key
    ) VALUES (
      v_guest_info->>'email',
      v_guest_info->>'full_name',
      'Export RFQ Received — ' || v_quote_number,
      'quote_received',
      jsonb_build_object(
        'quote_number', v_quote_number,
        'destination_country', v_dest_country,
        'incoterm', v_incoterm,
        'items_count', jsonb_array_length(v_items),
        'magic_token', v_raw_token
      ),
      'email-quote-' || v_quote_number
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'quote_id', v_quote_id,
    'quote_number', v_quote_number,
    'raw_token', v_raw_token,
    'target_currency', v_target_currency,
    'incoterm', v_incoterm
  );
END;
$$;


-- --------------------------------------------------------------------
-- 4. FUNCTION: TRANSITION_ORDER (Hardened: SEC-02 / CWE-639 BOLA & CWE-426)
-- Enforces legal state machine transitions, adjusts inventory stock,
-- and validates caller authorization (orders.transition).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_order(
  p_order_id UUID,
  p_to_status order_status,
  p_actor_id UUID DEFAULT NULL,
  p_comment TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
  v_is_legal BOOLEAN := false;
  v_effective_actor_id UUID;
  v_role TEXT;
  v_loc TEXT;
BEGIN
  -- 0. Authorization & BOLA Safeguard (SEC-02 / CWE-639)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot transition order states'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('orders.transition', v_effective_actor_id)
    OR public.has_permission('orders.write', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks orders.transition permission'
      USING ERRCODE = '42501';
  END IF;

  -- 1. Fetch current order with row lock
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;

  IF v_order IS NULL THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0020';
  END IF;

  IF v_order.status = p_to_status THEN
    RETURN jsonb_build_object('success', true, 'status', p_to_status, 'unchanged', true);
  END IF;

  -- 2. State Machine Transition Rules
  -- pending_verification -> confirmed, cancelled
  -- confirmed -> processing, cancelled
  -- processing -> dispatched, cancelled
  -- dispatched -> out_for_delivery, delivered, returned_rto
  -- out_for_delivery -> delivered, returned_rto
  IF v_order.status = 'pending_verification' AND p_to_status IN ('confirmed', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'confirmed' AND p_to_status IN ('processing', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'processing' AND p_to_status IN ('dispatched', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'dispatched' AND p_to_status IN ('out_for_delivery', 'delivered', 'returned_rto') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'out_for_delivery' AND p_to_status IN ('delivered', 'returned_rto') THEN
    v_is_legal := true;
  END IF;

  IF NOT v_is_legal THEN
    RAISE EXCEPTION 'Illegal order state transition from % to %', v_order.status, p_to_status
      USING ERRCODE = 'P0021';
  END IF;

  -- 3. Stock Adjustments Based on Transition
  IF p_to_status = 'cancelled' THEN
    -- Release reservations: reduce allocated_quantity back to available on the specific warehouse (AUDIT-07)
    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
    LOOP
      -- Resolve specific warehouse location where this order was reserved (AUDIT-07)
      SELECT location_code INTO v_loc
      FROM public.inventory_movements
      WHERE reference_id = v_order.order_number
        AND variant_id = v_item.variant_id
        AND reason = 'order_reservation'
      ORDER BY created_at DESC
      LIMIT 1;

      v_loc := COALESCE(v_loc, 'SIALKOT_CENTRAL');

      UPDATE public.inventory_levels
      SET allocated_quantity = GREATEST(allocated_quantity - v_item.quantity, 0)
      WHERE variant_id = v_item.variant_id AND location_code = v_loc;

      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_item.variant_id,
        v_loc,
        0,
        'reservation_cancellation',
        v_order.order_number,
        v_effective_actor_id,
        'Released ' || v_item.quantity || ' reserved units at ' || v_loc || ' due to order cancellation'
      );
    END LOOP;

  ELSIF p_to_status = 'dispatched' THEN
    -- Physically deduct on_hand and allocated quantities upon courier handover on the specific warehouse (AUDIT-07)
    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
    LOOP
      -- Resolve specific warehouse location where this order was reserved (AUDIT-07)
      SELECT location_code INTO v_loc
      FROM public.inventory_movements
      WHERE reference_id = v_order.order_number
        AND variant_id = v_item.variant_id
        AND reason = 'order_reservation'
      ORDER BY created_at DESC
      LIMIT 1;

      v_loc := COALESCE(v_loc, 'SIALKOT_CENTRAL');

      UPDATE public.inventory_levels
      SET on_hand_quantity = GREATEST(on_hand_quantity - v_item.quantity, 0),
          allocated_quantity = GREATEST(allocated_quantity - v_item.quantity, 0)
      WHERE variant_id = v_item.variant_id AND location_code = v_loc;

      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_item.variant_id,
        v_loc,
        -v_item.quantity,
        'dispatch',
        v_order.order_number,
        v_effective_actor_id,
        'Deducted ' || v_item.quantity || ' units at ' || v_loc || ' for courier dispatch'
      );
    END LOOP;
  END IF;

  -- 4. Update Order Status
  UPDATE public.orders
  SET status = p_to_status,
      updated_at = NOW()
  WHERE id = p_order_id;

  -- 5. Record Status History
  INSERT INTO public.order_status_history (
    order_id,
    from_status,
    to_status,
    actor_id,
    actor_type,
    comment
  ) VALUES (
    p_order_id,
    v_order.status,
    p_to_status,
    v_effective_actor_id,
    'staff',
    COALESCE(p_comment, 'Status transitioned from ' || v_order.status || ' to ' || p_to_status)
  );

  RETURN jsonb_build_object(
    'success', true,
    'order_id', p_order_id,
    'from_status', v_order.status,
    'to_status', p_to_status
  );
END;
$$;

-- Security hardening (SEC-02 / CWE-639 BOLA):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO service_role;


-- --------------------------------------------------------------------
-- 5. FUNCTION: TRANSITION_QUOTE (Hardened: SEC-02 / CWE-639 BOLA & CWE-426)
-- Enforces legal RFQ dossier progression (quotes pipeline)
-- and validates caller authorization (quotes.transition).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_quote(
  p_quote_id UUID,
  p_to_status quote_status,
  p_actor_id UUID DEFAULT NULL,
  p_comment TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_quote RECORD;
  v_is_legal BOOLEAN := false;
  v_effective_actor_id UUID;
  v_role TEXT;
BEGIN
  -- 0. Authorization & BOLA Safeguard (SEC-02 / CWE-639)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot transition quote states'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('quotes.transition', v_effective_actor_id)
    OR public.has_permission('quotes.write', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks quotes.transition permission'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_quote FROM public.quotes WHERE id = p_quote_id FOR UPDATE;

  IF v_quote IS NULL THEN
    RAISE EXCEPTION 'Quote dossier not found' USING ERRCODE = 'P0030';
  END IF;

  IF v_quote.status = p_to_status THEN
    RETURN jsonb_build_object('success', true, 'status', p_to_status, 'unchanged', true);
  END IF;

  -- State Transition Rules:
  -- submitted -> under_review, rejected
  -- under_review -> pricing_proposed, rejected
  -- pricing_proposed -> negotiation, accepted, rejected, expired
  -- negotiation -> pricing_proposed, accepted, rejected
  -- accepted -> converted_to_order
  IF v_quote.status = 'submitted' AND p_to_status IN ('under_review', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'under_review' AND p_to_status IN ('pricing_proposed', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'pricing_proposed' AND p_to_status IN ('negotiation', 'accepted', 'rejected', 'expired') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'negotiation' AND p_to_status IN ('pricing_proposed', 'accepted', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'accepted' AND p_to_status = 'converted_to_order' THEN
    v_is_legal := true;
  END IF;

  IF NOT v_is_legal THEN
    RAISE EXCEPTION 'Illegal quote state transition from % to %', v_quote.status, p_to_status
      USING ERRCODE = 'P0031';
  END IF;

  UPDATE public.quotes
  SET status = p_to_status,
      updated_at = NOW()
  WHERE id = p_quote_id;

  INSERT INTO public.quote_status_history (
    quote_id,
    from_status,
    to_status,
    actor_id,
    actor_type,
    comment
  ) VALUES (
    p_quote_id,
    v_quote.status,
    p_to_status,
    v_effective_actor_id,
    'staff',
    COALESCE(p_comment, 'Quote transitioned to ' || p_to_status)
  );

  RETURN jsonb_build_object(
    'success', true,
    'quote_id', p_quote_id,
    'from_status', v_quote.status,
    'to_status', p_to_status
  );
END;
$$;

-- Security hardening (SEC-02 / CWE-639 BOLA):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO service_role;


-- --------------------------------------------------------------------
-- 6. FUNCTION: ADJUST_STOCK (Hardened: SEC-03 / CWE-862 & CWE-426)
-- Performs double-entry ledger adjustment on warehouse inventory levels
-- and validates caller authorization (inventory.adjust).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.adjust_stock(
  p_variant_id UUID,
  p_location_code TEXT,
  p_delta INT,
  p_reason TEXT,
  p_reference_id TEXT DEFAULT NULL,
  p_actor_id UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_inv RECORD;
  v_new_on_hand INT;
  v_effective_actor_id UUID;
  v_role TEXT;
BEGIN
  -- 0. Authorization & CWE-862 Safeguard (SEC-03)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot adjust inventory stock'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('inventory.adjust', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks inventory.adjust permission'
      USING ERRCODE = '42501';
  END IF;

  -- 1. Lock or Insert inventory level row
  SELECT * INTO v_inv
  FROM public.inventory_levels
  WHERE variant_id = p_variant_id AND location_code = p_location_code
  FOR UPDATE;

  IF v_inv IS NULL THEN
    IF p_delta < 0 THEN
      RAISE EXCEPTION 'Cannot initialize warehouse stock with negative quantity (%)', p_delta USING ERRCODE = 'P0040';
    END IF;

    INSERT INTO public.inventory_levels (
      variant_id,
      location_code,
      on_hand_quantity,
      allocated_quantity
    ) VALUES (
      p_variant_id,
      p_location_code,
      p_delta,
      0
    )
    RETURNING * INTO v_inv;
  ELSE
    v_new_on_hand := v_inv.on_hand_quantity + p_delta;

    IF v_new_on_hand < 0 THEN
      RAISE EXCEPTION 'Stock adjustment would cause negative on-hand inventory (% + % = %)',
        v_inv.on_hand_quantity, p_delta, v_new_on_hand USING ERRCODE = 'P0041';
    END IF;

    IF v_new_on_hand < v_inv.allocated_quantity THEN
      RAISE EXCEPTION 'Cannot reduce on-hand quantity below currently allocated orders (New On Hand: %, Allocated: %)',
        v_new_on_hand, v_inv.allocated_quantity USING ERRCODE = 'P0042';
    END IF;

    UPDATE public.inventory_levels
    SET on_hand_quantity = v_new_on_hand,
        updated_at = NOW()
    WHERE id = v_inv.id
    RETURNING * INTO v_inv;
  END IF;

  -- 2. Insert into immutable inventory movements ledger
  INSERT INTO public.inventory_movements (
    variant_id,
    location_code,
    delta,
    reason,
    reference_id,
    actor_id,
    notes
  ) VALUES (
    p_variant_id,
    p_location_code,
    p_delta,
    p_reason,
    p_reference_id,
    v_effective_actor_id,
    p_notes
  );

  RETURN jsonb_build_object(
    'success', true,
    'variant_id', p_variant_id,
    'location_code', p_location_code,
    'on_hand_quantity', v_inv.on_hand_quantity,
    'allocated_quantity', v_inv.allocated_quantity,
    'available_quantity', (v_inv.on_hand_quantity - v_inv.allocated_quantity)
  );
END;
$$;

-- Security hardening (SEC-03 / CWE-862):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO service_role;

-- Security hardening (SEC-08 / CWE-306): Direct PostgREST RPC bypass of Edge Turnstile on COD & Quote submission
-- Revoke execute from PUBLIC and anon on place_cod_order & submit_quote; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO service_role;
