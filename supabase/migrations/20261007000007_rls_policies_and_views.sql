-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 07: RLS POLICIES & VIEWS
-- Task: P3-07 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- Strict Default Deny · Zero Anon Direct Inserts · Staff Policies · Public Views
-- ====================================================================

-- 1. ENABLE ROW LEVEL SECURITY ON EVERY TABLE (DEFAULT DENY)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.facet_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facet_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_facet_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_certificates ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.inventory_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cod_collections ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_status_history ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

-- ====================================================================
-- 2. PUBLIC READ POLICIES (Active Catalog & Marketing)
-- Anyone (anon & authenticated) can browse published instruments
-- ====================================================================

-- Categories: Public read active categories, staff read all
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage categories" ON public.categories
  FOR ALL USING (public.has_permission('catalog.write'));

-- Products: Public read active products, staff read all
CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING (status = 'active' OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage products" ON public.products
  FOR ALL USING (public.has_permission('catalog.write'));

-- Product Variants: Public read active variants, staff read all
CREATE POLICY "Public read active variants" ON public.product_variants
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage variants" ON public.product_variants
  FOR ALL USING (public.has_permission('catalog.write'));

-- Images & Documents
CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (true);

CREATE POLICY "Staff manage product images" ON public.product_images
  FOR ALL USING (public.has_permission('catalog.write'));

CREATE POLICY "Public read product documents" ON public.product_documents
  FOR SELECT USING (true);

CREATE POLICY "Staff manage product documents" ON public.product_documents
  FOR ALL USING (public.has_permission('catalog.write'));

-- Facets & Values
CREATE POLICY "Public read facet types" ON public.facet_types
  FOR SELECT USING (true);

CREATE POLICY "Public read facet values" ON public.facet_values
  FOR SELECT USING (true);

CREATE POLICY "Public read product facet values" ON public.product_facet_values
  FOR SELECT USING (true);

CREATE POLICY "Staff manage facets" ON public.facet_types
  FOR ALL USING (public.has_permission('catalog.write'));

-- Certificates
CREATE POLICY "Public read active certificates" ON public.certificates
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Public read product certificates" ON public.product_certificates
  FOR SELECT USING (true);

CREATE POLICY "Staff manage certificates" ON public.certificates
  FOR ALL USING (public.has_permission('catalog.write'));

-- Delivery Zones & Locations
CREATE POLICY "Public read delivery zones" ON public.delivery_zones
  FOR SELECT USING (is_active = true OR public.has_permission('settings.read'));

CREATE POLICY "Public read locations" ON public.locations
  FOR SELECT USING (is_active = true OR public.has_permission('settings.read'));

-- Content: Articles, Pages, Site Blocks
CREATE POLICY "Public read published articles" ON public.articles
  FOR SELECT USING (is_published = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage articles" ON public.articles
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read published pages" ON public.pages
  FOR SELECT USING (is_published = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage pages" ON public.pages
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read active site blocks" ON public.site_blocks
  FOR SELECT USING (is_active = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage site blocks" ON public.site_blocks
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read active promotions" ON public.promotions
  FOR SELECT USING (is_active = true AND valid_until >= NOW());

CREATE POLICY "Staff manage promotions" ON public.promotions
  FOR ALL USING (public.has_permission('settings.write'));

-- ====================================================================
-- 3. INVENTORY SECURITY (ZERO ANON READ)
-- Only staff with inventory.read can view warehouse stock
-- ====================================================================

CREATE POLICY "Staff read inventory levels" ON public.inventory_levels
  FOR SELECT USING (public.has_permission('inventory.read'));

CREATE POLICY "Staff adjust inventory levels" ON public.inventory_levels
  FOR ALL USING (public.has_permission('inventory.adjust'));

CREATE POLICY "Staff read inventory movements" ON public.inventory_movements
  FOR SELECT USING (public.has_permission('inventory.read'));

-- ====================================================================
-- 4. PROFILES & CUSTOMERS (CUSTOMER-OWN ISOLATION)
-- Customers can only access their own user data
-- ====================================================================

CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.has_permission('staff.read'));

CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "Customers read own record" ON public.customers
  FOR SELECT USING (profile_id = auth.uid() OR public.has_permission('customers.read'));

CREATE POLICY "Customers insert own record" ON public.customers
  FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Customers update own record" ON public.customers
  FOR UPDATE USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Staff manage customers" ON public.customers
  FOR ALL USING (public.has_permission('customers.write'));

CREATE POLICY "Customers manage own addresses" ON public.addresses
  FOR ALL USING (
    customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('customers.write')
  );

-- ====================================================================
-- 5. ORDERS & COMMERCE (NO ANON DIRECT INSERTS)
-- Writes MUST go through server functions or authenticated checkout
-- ====================================================================

CREATE POLICY "Customers view own orders" ON public.orders
  FOR SELECT USING (
    profile_id = auth.uid()
    OR customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('orders.read')
  );

CREATE POLICY "Staff manage orders" ON public.orders
  FOR UPDATE USING (public.has_permission('orders.write'));

CREATE POLICY "Customers view own order items" ON public.order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders WHERE profile_id = auth.uid())
    OR public.has_permission('orders.read')
  );

CREATE POLICY "Staff read order history" ON public.order_status_history
  FOR SELECT USING (public.has_permission('orders.read'));

CREATE POLICY "Staff read payments" ON public.payments
  FOR SELECT USING (public.has_permission('orders.read'));

CREATE POLICY "Staff manage COD collections" ON public.cod_collections
  FOR ALL USING (public.has_permission('orders.write'));

-- ====================================================================
-- 6. QUOTES & RFQ DOSSIERS
-- Customers read their own quotes; Staff manage quotes
-- ====================================================================

CREATE POLICY "Customers view own quotes" ON public.quotes
  FOR SELECT USING (
    profile_id = auth.uid()
    OR customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff manage quotes" ON public.quotes
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Customers view own quote items" ON public.quote_items
  FOR SELECT USING (
    quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff manage quote items" ON public.quote_items
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Message thread read policy" ON public.quote_messages
  FOR SELECT USING (
    (quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid()) AND is_internal_note = false)
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff read internal notes" ON public.quote_messages
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Quote attachments read policy" ON public.quote_attachments
  FOR SELECT USING (
    quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

-- ====================================================================
-- 7. SYSTEM, AUDIT & STAFF ACCESS
-- Only authorized personnel can inspect settings or audit logs
-- ====================================================================

CREATE POLICY "Staff read settings" ON public.store_settings
  FOR SELECT USING (public.has_permission('settings.read'));

CREATE POLICY "Staff manage settings" ON public.store_settings
  FOR ALL USING (public.has_permission('settings.write'));

CREATE POLICY "Staff read inquiries" ON public.inquiries
  FOR SELECT USING (public.has_permission('customers.read'));

CREATE POLICY "Staff manage inquiries" ON public.inquiries
  FOR ALL USING (public.has_permission('customers.write'));

CREATE POLICY "Staff read email outbox" ON public.email_outbox
  FOR SELECT USING (public.has_permission('settings.read'));

CREATE POLICY "Staff read audit log" ON public.audit_log
  FOR SELECT USING (public.has_permission('audit.read'));

CREATE POLICY "Staff read roles" ON public.roles
  FOR SELECT USING (public.is_staff());

CREATE POLICY "Staff read permissions" ON public.role_permissions
  FOR SELECT USING (public.is_staff());

CREATE POLICY "Staff read staff members" ON public.staff_members
  FOR SELECT USING (public.has_permission('staff.read'));

CREATE POLICY "Super admin manage staff" ON public.staff_members
  FOR ALL USING (public.has_permission('staff.write'));

-- ====================================================================
-- 8. PUBLIC OPTIMIZED VIEWS
-- High-performance views for client catalog and magic-link lookup
-- ====================================================================

-- Master Catalog View with Joined Primary Category and Variant Count
CREATE OR REPLACE VIEW public.v_catalog_products AS
SELECT
  p.id,
  p.sku,
  p.slug,
  p.name,
  p.status,
  p.description,
  p.clinical_grade,
  p.reusable_or_single,
  p.mdr_class,
  p.material_grade,
  p.finish_type,
  c.id AS category_id,
  c.name AS category_name,
  c.slug AS category_slug,
  c.specialty AS specialty_name,
  (
    SELECT url FROM public.product_images img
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
FROM public.products p
JOIN public.categories c ON c.id = p.primary_category_id
WHERE p.status = 'active';

-- Magic Link Public Quote DTO View (Excludes internal notes & sensitive staff data)
-- Hardened with security_invoker = true to enforce RLS and stripped magic_token_hash (SEC-06 / CWE-200)
CREATE OR REPLACE VIEW public.v_quote_magic_status
WITH (security_invoker = true) AS
SELECT
  q.quote_number,
  q.status,
  q.target_currency,
  q.incoterm,
  q.destination_country,
  q.estimated_subtotal,
  q.freight_insurance_cost,
  q.estimated_total,
  q.valid_until,
  q.created_at,
  q.updated_at
FROM public.quotes q;
