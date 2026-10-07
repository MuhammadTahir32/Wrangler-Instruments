import { describe, it, expect } from "vitest";
import type {
  Quote,
  QuoteItem,
  QuoteMessage,
  QuoteAttachment,
  QuoteStatusHistory,
} from "@/types/database";

describe("B2B Export Quotes & RFQ Pipeline Modeling", () => {
  it("validates proforma quote structure, Incoterms, and SLA", () => {
    const quote: Quote = {
      id: "rfq-001",
      quote_number: "WS-RFQ-2026-00018",
      customer_id: "cust-international-01",
      profile_id: null,
      status: "pricing_proposed",
      target_currency: "GBP",
      incoterm: "CIF",
      destination_country: "GB",
      destination_port_city: "Heathrow Airport, London",
      estimated_subtotal: 12500,
      freight_insurance_cost: 650,
      estimated_total: 13150,
      quoted_validity_days: 30,
      valid_until: "2026-11-06T00:00:00Z",
      magic_token_hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      sla_first_response_due_at: "2026-10-08T09:00:00Z",
      first_responded_at: "2026-10-07T14:30:00Z",
      assigned_staff_id: "staff-export-lead-01",
      custom_packaging_required: true,
      private_label_marking_required: true,
      special_instructions: "Laser-etch NHS trust inventory code 'NHS-SURG-2026' on box lock",
      internal_notes: "Targeting dispatch via Emirates SkyCargo from Lahore",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(quote.quote_number).toMatch(/^WS-RFQ-\d{4}-\d{5}$/);
    expect(quote.incoterm).toBe("CIF");
    expect(quote.target_currency).toBe("GBP");
    expect(quote.estimated_total).toBe(13150);
    expect(quote.magic_token_hash).toHaveLength(64); // SHA-256 length
  });

  it("calculates multi-line requested quantities and line pricing", () => {
    const item1: QuoteItem = {
      id: "qitem-01",
      quote_id: "rfq-001",
      product_id: "prod-forceps-01",
      variant_id: "var-forceps-14",
      sku: "WS-DS-0100-14",
      product_name: "Mayo Dissecting Scissors",
      variant_name: "14.5 cm Straight",
      requested_quantity: 250,
      target_unit_price: 6.5,
      quoted_unit_price: 6.8,
      line_notes: "Triple-forged tungsten carbide inserts",
      sort_order: 1,
      created_at: new Date().toISOString(),
    };

    expect(item1.requested_quantity).toBe(250);
    expect(item1.quoted_unit_price).toBe(6.8);
    const lineTotal = item1.requested_quantity * (item1.quoted_unit_price ?? 0);
    expect(lineTotal).toBe(1700);
  });

  it("differentiates customer messages from staff internal notes", () => {
    const customerMsg: QuoteMessage = {
      id: "msg-01",
      quote_id: "rfq-001",
      sender_type: "customer",
      sender_id: null,
      sender_name: "Claire Jenkins, Senior Buyer",
      message_body: "Can you provide the CE MDR Declaration of Conformity for this lot?",
      is_internal_note: false,
      created_at: new Date().toISOString(),
    };

    const internalStaffNote: QuoteMessage = {
      id: "msg-02",
      quote_id: "rfq-001",
      sender_type: "staff",
      sender_id: "staff-export-lead-01",
      sender_name: "Usman Ghani",
      message_body: "Checked with QA lab: Passivation report is ready in documents drive.",
      is_internal_note: true,
      created_at: new Date().toISOString(),
    };

    expect(customerMsg.is_internal_note).toBe(false);
    expect(internalStaffNote.is_internal_note).toBe(true);
  });

  it("models attached tender documents and status history transitions", () => {
    const attachment: QuoteAttachment = {
      id: "att-01",
      quote_id: "rfq-001",
      message_id: "msg-01",
      file_name: "nhs-tender-specification-2026.pdf",
      file_url: "quotes/rfq-001/nhs-tender-specification-2026.pdf",
      file_size_bytes: 2450000,
      mime_type: "application/pdf",
      uploaded_by: "customer",
      created_at: new Date().toISOString(),
    };

    const transition: QuoteStatusHistory = {
      id: "hist-01",
      quote_id: "rfq-001",
      from_status: "submitted",
      to_status: "under_review",
      actor_id: "staff-export-lead-01",
      actor_type: "staff",
      comment: "Dossier assigned to technical estimator",
      created_at: new Date().toISOString(),
    };

    expect(attachment.mime_type).toBe("application/pdf");
    expect(transition.to_status).toBe("under_review");
  });
});
