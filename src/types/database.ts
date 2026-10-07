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
