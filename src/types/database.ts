/**
 * Master Database Type Definitions — Core Catalog
 * Matches Migration 20261007000001_core_catalog.sql
 * Strict TypeScript: Zero `any` policy
 */

export type ProductStatus = "draft" | "active" | "archived";
export type ReusableOrSingle = "reusable" | "single_use";
export type ClinicalGrade = "operating_room" | "ward_clinic" | "student_training";
export type MedicalDeviceClass = "class_i" | "class_ir" | "class_iia" | "class_iib" | "class_iii";

export interface Category {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  parent_id: string | null;
  description: string | null;
  hero_image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  sku: string;
  legacy_sku: string | null;
  slug: string;
  name: string;
  primary_category_id: string;
  status: ProductStatus;
  description: string | null;
  specifications: Record<string, string | number | boolean>;

  // Medical & Regulatory
  clinical_grade: ClinicalGrade;
  reusable_or_single: ReusableOrSingle;
  mdr_class: MedicalDeviceClass;
  gmdn_code: string | null;
  udi_di: string | null;
  ce_marked: boolean;
  fda_listed: boolean;
  ukca_marked: boolean;
  autoclavable: boolean;

  // Anatomy & Dimensions
  blade_profile: string | null;
  curvature: string | null;
  jaw_type: string | null;
  tip_configuration: string | null;
  working_end_length_mm: number | null;
  total_length_mm: number | null;
  weight_grams: number | null;
  material_grade: string;
  finish_type: string;

  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  size_label: string | null;
  variant_attributes: Record<string, string | number | boolean>;

  // Pricing
  base_price_pkr: number | null;
  base_price_usd: number | null;
  base_price_eur: number | null;
  base_price_gbp: number | null;

  // Order Rules
  moq_export: number;
  moq_domestic: number;
  pack_size: number;

  // Lane Eligibility
  is_cod_eligible: boolean;
  is_export_eligible: boolean;
  is_active: boolean;
  sort_order: number;

  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  variant_id: string | null;
  url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  aspect_ratio: string;
  created_at: string;
}

export interface ProductDocument {
  id: string;
  product_id: string;
  document_type: "ifu" | "datasheet" | "ce_declaration" | "sterilization_guide";
  title: string;
  file_url: string;
  file_size_bytes: number | null;
  mime_type: string;
  created_at: string;
}

/**
 * Composite Product with Joined Variants, Images, and Primary Category
 */
export interface ProductWithDetails extends Product {
  primary_category?: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  documents: ProductDocument[];
}

/**
 * Procurement Facet Taxonomy
 */
export interface FacetType {
  id: string;
  slug: string;
  name: string;
  filter_type: "multi-select" | "single-select" | "boolean" | "range";
  sort_order: number;
  is_searchable: boolean;
  created_at: string;
  updated_at: string;
}

export interface FacetValue {
  id: string;
  facet_type_id: string;
  slug: string;
  value: string;
  sort_order: number;
  created_at: string;
}

export interface ProductFacetValue {
  product_id: string;
  facet_value_id: string;
  created_at: string;
}

/**
 * Regulatory Certificates (ISO 13485, CE MDR, UKCA, FDA)
 */
export interface Certificate {
  id: string;
  slug: string;
  name: string;
  issuing_body: string;
  certificate_number: string;
  valid_from: string;
  valid_until: string;
  document_url: string | null;
  scope_description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductCertificate {
  product_id: string;
  certificate_id: string;
  created_at: string;
}

/**
 * Multi-Location Inventory & Movement Ledger
 */
export interface InventoryLevel {
  id: string;
  variant_id: string;
  location_code: string;
  on_hand_quantity: number;
  allocated_quantity: number;
  reorder_threshold: number;
  updated_at: string;
}

export type InventoryMovementReason =
  | "batch_receipt"
  | "order_reservation"
  | "dispatch"
  | "audit_correction"
  | "return_restock";

export interface InventoryMovement {
  id: string;
  variant_id: string;
  location_code: string;
  delta: number;
  reason: InventoryMovementReason;
  reference_id: string | null;
  actor_id: string | null;
  notes: string | null;
  created_at: string;
}

/**
 * Customer Profiles & CRM
 */
export type CustomerSegment =
  | "domestic_retail"
  | "hospital_institution"
  | "export_distributor"
  | "oem_private_label";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  profile_id: string | null;
  email: string;
  full_name: string;
  phone: string;
  company_name: string | null;
  tax_id: string | null;
  country_code: string;
  segment: CustomerSegment;
  is_verified: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  customer_id: string;
  address_type: "shipping" | "billing";
  recipient_name: string;
  company_name: string | null;
  street_line_1: string;
  street_line_2: string | null;
  city: string;
  state_province: string;
  postal_code: string | null;
  country_code: string;
  phone: string;
  delivery_instructions: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeliveryZone {
  id: string;
  code: string;
  name: string;
  cities: string[];
  base_shipping_fee_pkr: number;
  free_shipping_threshold_pkr: number;
  estimated_days: string;
  is_cod_enabled: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Domestic Orders & Cash-on-Delivery
 */
export type OrderStatus =
  | "pending_verification"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned_rto";

export type PaymentStatus =
  | "pending"
  | "authorized"
  | "collected"
  | "remitted"
  | "failed"
  | "refunded";

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  profile_id: string | null;
  status: OrderStatus;
  delivery_zone_id: string | null;
  currency: string;
  subtotal_amount: number;
  shipping_fee_amount: number;
  tax_amount: number;
  total_amount: number;
  payment_method: string;
  payment_status: PaymentStatus;
  shipping_address: Record<string, string | null>;
  billing_address: Record<string, string | null>;
  courier_name: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  idempotency_key: string | null;
  placed_at: string;
  customer_notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  variant_id: string;
  product_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  created_at: string;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  actor_id: string | null;
  actor_type: "staff" | "customer" | "system" | "courier_webhook";
  comment: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  method: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  transaction_reference: string | null;
  gateway_payload: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CodCollection {
  id: string;
  order_id: string;
  courier_name: string;
  consignment_number: string;
  amount_expected_pkr: number;
  amount_collected_pkr: number | null;
  courier_fee_pkr: number;
  net_remitted_pkr: number | null;
  collection_status:
    | "pending"
    | "collected_by_courier"
    | "remitted_to_bank"
    | "failed_rto";
  collected_at: string | null;
  remitted_at: string | null;
  reconciliation_reference: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * B2B Export RFQ & Quotation Pipeline
 */
export type QuoteStatus =
  | "submitted"
  | "under_review"
  | "pricing_proposed"
  | "negotiation"
  | "accepted"
  | "rejected"
  | "expired"
  | "converted_to_order";

export type IncotermType = "EXW" | "FOB" | "CIF" | "DAP" | "DDP";

export interface Quote {
  id: string;
  quote_number: string;
  customer_id: string;
  profile_id: string | null;
  status: QuoteStatus;
  target_currency: string;
  incoterm: IncotermType;
  destination_country: string;
  destination_port_city: string | null;
  estimated_subtotal: number | null;
  freight_insurance_cost: number;
  estimated_total: number | null;
  quoted_validity_days: number;
  valid_until: string | null;
  magic_token_hash: string;
  sla_first_response_due_at: string;
  first_responded_at: string | null;
  assigned_staff_id: string | null;
  custom_packaging_required: boolean;
  private_label_marking_required: boolean;
  special_instructions: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  product_id: string | null;
  variant_id: string | null;
  sku: string;
  product_name: string;
  variant_name: string;
  requested_quantity: number;
  target_unit_price: number | null;
  quoted_unit_price: number | null;
  line_notes: string | null;
  sort_order: number;
  created_at: string;
}

export interface QuoteMessage {
  id: string;
  quote_id: string;
  sender_type: "customer" | "staff" | "system";
  sender_id: string | null;
  sender_name: string;
  message_body: string;
  is_internal_note: boolean;
  created_at: string;
}

export interface QuoteAttachment {
  id: string;
  quote_id: string;
  message_id: string | null;
  file_name: string;
  file_url: string;
  file_size_bytes: number;
  mime_type: string;
  uploaded_by: "customer" | "staff";
  created_at: string;
}

export interface QuoteStatusHistory {
  id: string;
  quote_id: string;
  from_status: QuoteStatus | null;
  to_status: QuoteStatus;
  actor_id: string | null;
  actor_type: "staff" | "customer" | "system";
  comment: string | null;
  created_at: string;
}

export interface QuoteWithDetails extends Quote {
  customer?: Customer;
  items: QuoteItem[];
  messages: QuoteMessage[];
  attachments: QuoteAttachment[];
}

/**
 * Editorial Content & Marketing
 */
export type ArticleCategory =
  | "clinical_guides"
  | "regulatory_compliance"
  | "materials_science"
  | "company_news";

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body_markdown: string;
  cover_image_url: string | null;
  author_name: string;
  category: ArticleCategory;
  reading_time_minutes: number;
  is_published: boolean;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  body_markdown: string;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteBlock {
  id: string;
  key: string;
  name: string;
  content: Record<string, unknown>;
  is_active: boolean;
  updated_at: string;
}

export interface Promotion {
  id: string;
  code: string;
  name: string;
  discount_type: "percentage" | "fixed_pkr";
  discount_value: number;
  min_order_amount_pkr: number;
  max_discount_pkr: number | null;
  valid_from: string;
  valid_until: string;
  usage_limit: number | null;
  times_used: number;
  is_active: boolean;
  created_at: string;
}

export interface Location {
  id: string;
  name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state_province: string | null;
  country_code: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  email: string | null;
  is_factory: boolean;
  is_headquarters: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface StoreSetting {
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updated_at: string;
}

/**
 * Inquiries & Contact Leads
 */
export type InquiryType =
  | "general"
  | "private_label_oem"
  | "distributor_application"
  | "hospital_tender"
  | "r_and_d_custom";

export type InquiryStatus = "new" | "contacted" | "resolved" | "spam";

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  country_code: string;
  inquiry_type: InquiryType;
  message: string;
  attachment_url: string | null;
  turnstile_verified: boolean;
  status: InquiryStatus;
  assigned_staff_id: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * System Queue & Security Audit
 */
export type EmailStatus = "pending" | "processing" | "sent" | "failed";

export interface EmailOutboxItem {
  id: string;
  recipient_email: string;
  recipient_name: string | null;
  subject: string;
  template_name: string;
  template_data: Record<string, unknown>;
  status: EmailStatus;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  sent_at: string | null;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

/**
 * Role-Based Access Control (RBAC) & Staff
 */
export type AppRole =
  | "owner"
  | "admin"
  | "sales"
  | "catalog_manager"
  | "content_editor"
  | "viewer"
  | "customer";

export interface Role {
  id: string;
  name: AppRole;
  description: string;
  is_system_role: boolean;
  created_at: string;
}

export interface RolePermission {
  id: string;
  role_id: string;
  permission: string;
  created_at: string;
}

export interface StaffMember {
  id: string;
  role_id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  mfa_enforced: boolean;
  invited_by: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffMemberWithRole extends StaffMember {
  role: Role;
  permissions: string[];
}

export interface CustomAccessTokenClaims {
  app_role: AppRole;
  permissions: string[];
  is_staff: boolean;
}

/**
 * Public High-Performance Views
 */
export interface CatalogProductView {
  id: string;
  sku: string;
  slug: string;
  name: string;
  status: ProductStatus;
  description: string | null;
  clinical_grade: ClinicalGrade;
  reusable_or_single: ReusableOrSingle;
  mdr_class: MedicalDeviceClass;
  material_grade: string;
  finish_type: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  specialty_name: string;
  primary_image_url: string | null;
  active_variants_count: number;
  min_price_pkr: number | null;
  min_price_usd: number | null;
  length_mm?: number;
  family?: string;
  curvature?: string;
  tip_config?: string;
  regulatory_marks?: string[];
}

export interface QuoteMagicStatusView {
  quote_number: string;
  magic_token_hash: string;
  status: QuoteStatus;
  target_currency: string;
  incoterm: IncotermType;
  destination_country: string;
  estimated_subtotal: number | null;
  freight_insurance_cost: number;
  estimated_total: number | null;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * SQL Business Functions (RPC) Payloads and Return Types
 */
export interface CatalogSearchParams {
  query?: string;
  category_slug?: string;
  facets?: Record<string, string[]>;
  sort?: "popular" | "price_asc" | "price_desc" | "newest" | "sku_asc";
  page?: number;
  per_page?: number;
}

export interface CatalogSearchResult {
  items: CatalogProductView[];
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;
  facet_counts: Record<string, Record<string, number>>;
}

export interface PlaceCodOrderItem {
  variant_id: string;
  quantity: number;
}

export interface PlaceCodOrderPayload {
  customer_id?: string;
  profile_id?: string;
  guest_info?: {
    full_name: string;
    email: string;
    phone: string;
    company_name?: string;
  };
  delivery_zone_id?: string;
  delivery_zone_code?: string;
  shipping_address: {
    recipient_name: string;
    phone: string;
    street_line_1: string;
    street_line_2?: string;
    city: string;
    state_province: string;
    country_code: string;
    postal_code?: string;
  };
  billing_address?: Record<string, unknown>;
  items: PlaceCodOrderItem[];
  customer_notes?: string;
}

export interface PlaceCodOrderResult {
  success: boolean;
  order_id: string;
  order_number: string;
  subtotal_amount: number;
  shipping_fee_amount: number;
  total_amount: number;
  currency: string;
  is_duplicate?: boolean;
}

export interface SubmitQuoteItem {
  product_id?: string;
  variant_id?: string;
  sku: string;
  product_name: string;
  variant_name?: string;
  requested_quantity: number;
  target_unit_price?: number;
  line_notes?: string;
}

export interface SubmitQuotePayload {
  customer_id?: string;
  profile_id?: string;
  guest_info?: {
    full_name: string;
    email: string;
    company_name?: string;
    country_code?: string;
  };
  target_currency?: "USD" | "EUR" | "GBP";
  incoterm?: IncotermType;
  destination_country: string;
  destination_port_city?: string;
  special_instructions?: string;
  items: SubmitQuoteItem[];
}

export interface SubmitQuoteResult {
  success: boolean;
  quote_id: string;
  quote_number: string;
  raw_token: string;
  target_currency: string;
  incoterm: IncotermType;
}

export interface TransitionOrderResult {
  success: boolean;
  order_id: string;
  from_status: OrderStatus;
  to_status: OrderStatus;
  unchanged?: boolean;
}

export interface TransitionQuoteResult {
  success: boolean;
  quote_id: string;
  from_status: QuoteStatus;
  to_status: QuoteStatus;
  unchanged?: boolean;
}

export interface AdjustStockResult {
  success: boolean;
  variant_id: string;
  location_code: string;
  on_hand_quantity: number;
  allocated_quantity: number;
  available_quantity: number;
}







