export interface QuoteItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  finish: "satin_matte" | "mirror_polish" | "titanium_nitride_gold";
  laserEtching: string;
  packaging: "sterile_pouch" | "bulk_polybag" | "custom_rigid_box";
  specNotes?: string;
}

export type ProcurementType =
  | "hospital_clinic"
  | "distributor_importer"
  | "oem_private_label"
  | "individual_practice";

export type IncotermOption =
  | "FOB (Free on Board - Sialkot / Karachi Airport)"
  | "CIF (Cost, Insurance & Freight)"
  | "CFR (Cost and Freight)"
  | "EXW (Ex Works Sialkot Factory)"
  | "DDP (Delivered Duty Paid)";

export interface QuoteFormData {
  procurementType: ProcurementType;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  destinationPort: string;
  incoterm: IncotermOption;
  targetDate: string;
  notes: string;
  lawfulUseAgreed: boolean;
  uploadedFiles: string[];
}

export interface QuoteSubmissionResult {
  referenceId: string;
  submittedAt: string;
  data: QuoteFormData;
  items: QuoteItem[];
}
