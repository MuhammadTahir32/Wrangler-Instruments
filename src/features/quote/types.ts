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

export type QuoteStatus =
  | "submitted"
  | "under_review"
  | "quoted"
  | "accepted"
  | "rejected"
  | "expired";

export interface QuoteStatusHistoryItem {
  status: QuoteStatus;
  timestamp: string;
  actor: "customer" | "factory_engineering" | "sales_director" | "system";
  comment: string;
}

export interface QuoteDetailRecord {
  id: string;
  quote_number: string;
  idempotency_key?: string;
  customer_id?: string;
  status: QuoteStatus;
  target_currency: string;
  incoterm: IncotermOption;
  destination_country: string;
  destination_port_city?: string;
  special_instructions?: string;
  items: QuoteItem[];
  status_history: QuoteStatusHistoryItem[];
  raw_token?: string;
  submitted_at: string;
  total_units: number;
  contact_name: string;
  organization_name: string;
  email: string;
  phone: string;
  uploaded_files?: string[];
}

export interface QuoteSubmissionPayload {
  guest_info: {
    full_name: string;
    email: string;
    phone: string;
    company_name: string;
    procurement_type: ProcurementType;
  };
  destination_country: string;
  destination_port_city?: string;
  incoterm: string;
  target_currency: string;
  special_instructions?: string;
  target_delivery_date?: string;
  items: {
    sku: string;
    product_name: string;
    variant_name: string;
    requested_quantity: number;
    line_notes?: string;
  }[];
}

export interface QuoteSubmissionResult {
  quoteId: string;
  referenceId: string;
  rawToken: string;
  magicLinkUrl: string;
  submittedAt: string;
  idempotencyKey?: string;
  data: QuoteFormData;
  items: QuoteItem[];
}
