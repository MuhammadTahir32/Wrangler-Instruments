import type { ClinicalGrade, MedicalDeviceClass } from "@/types/database";

export type LaneEligibility = "cod_eligible" | "rfq_only" | "mixed";

export interface BasketItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category_name: string;
  category_slug: string;
  clinical_grade: ClinicalGrade;
  mdr_class?: MedicalDeviceClass;
  material_grade?: string;
  primary_image_url: string | null;
  length_mm: number;
  quantity: number;
  moq: number;
  pack_size: number;
  price_pkr: number | null;
  price_usd: number | null;
  is_cod_eligible: boolean;
  is_quote_only: boolean;
  selected_size_label?: string;
  finish_type?: string;
  custom_laser_etching?: string;
}

export interface BasketSummary {
  totalItems: number;
  totalUnits: number;
  codSubtotalPkr: number;
  hasCodItems: boolean;
  hasRfqItems: boolean;
  laneEligibility: LaneEligibility;
  codThresholdMet: boolean;
  freeShippingEligible: boolean;
  codMaxThresholdExceeded: boolean;
}
