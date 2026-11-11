import { describe, it, expect, beforeEach } from "vitest";
import type {
  Quote,
  QuoteItem as DbQuoteItem,
  QuoteMessage,
  QuoteAttachment,
  QuoteStatusHistory,
} from "@/types/database";
import {
  saveQuoteDraft,
  loadQuoteDraft,
  clearQuoteDraft,
  saveSubmittedQuoteLocally,
  getSubmittedQuoteLocally,
} from "@/features/quote/quote-storage";
import {
  generateMagicTokenHex,
  generateQuoteReference,
  submitQuote,
  fetchQuoteStatus,
  addQuoteMessage,
} from "@/features/quote/quote-client";
import type { QuoteDetailRecord, QuoteItem } from "@/features/quote/types";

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
    const item1: DbQuoteItem = {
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

describe("Quote Storage & Client Engine (P5-08)", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  const sampleItems: QuoteItem[] = [
    {
      id: "item-101",
      sku: "WR-101-120",
      name: "Adson Tissue Forceps",
      category: "forceps",
      quantity: 50,
      finish: "satin_matte",
      laserEtching: "Test Etch",
      packaging: "bulk_polybag",
    },
  ];

  it("autosaves and restores quote builder draft to sessionStorage", () => {
    const formData = {
      procurementType: "hospital_clinic" as const,
      organizationName: "Test General Hospital",
      contactName: "Dr. Watson",
      email: "watson@hospital.org",
      phone: "+44 20 7946 0991",
      country: "United Kingdom",
      destinationPort: "London Heathrow (LHR)",
      incoterm: "FOB (Free on Board - Sialkot / Karachi Airport)" as const,
      targetDate: "2026-12-01",
      notes: "Need autoclave instructions",
      lawfulUseAgreed: true,
      uploadedFiles: ["spec-sheet.pdf"],
    };

    saveQuoteDraft(sampleItems, formData);

    const restored = loadQuoteDraft();
    expect(restored).not.toBeNull();
    expect(restored?.items).toHaveLength(1);
    expect(restored?.items[0]?.sku).toBe("WR-101-120");
    expect(restored?.formData.organizationName).toBe("Test General Hospital");

    clearQuoteDraft();
    expect(loadQuoteDraft()).toBeNull();
  });

  it("generates cryptographic 64-character magic tokens and RFQ numbers", () => {
    const token = generateMagicTokenHex();
    expect(token).toHaveLength(64);
    expect(/^[0-9a-f]{64}$/.test(token)).toBe(true);

    const ref = generateQuoteReference();
    expect(ref).toMatch(/^RFQ-\d{4}-\d{4}$/);
  });

  it("enforces AUD-003: fails closed when Web Cryptography API is unavailable and never uses Math.random fallback", () => {
    const originalCrypto = globalThis.crypto;
    const mathRandomSpy = vi.spyOn(Math, "random");

    try {
      // Temporarily simulate environment without crypto.getRandomValues
      Object.defineProperty(globalThis, "crypto", {
        value: { getRandomValues: undefined },
        configurable: true,
      });

      expect(() => generateMagicTokenHex()).toThrowError(
        /Web Cryptography API \(crypto\.getRandomValues\) is required/
      );
      // Ensure Math.random() was NEVER invoked as an insecure fallback
      expect(mathRandomSpy).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(globalThis, "crypto", {
        value: originalCrypto,
        configurable: true,
      });
      mathRandomSpy.mockRestore();
    }
  });

  it("submits quote and provides magic link and persisted status record", async () => {
    const result = await submitQuote(
      {
        guest_info: {
          full_name: "Dr. Jonathan",
          email: "jonathan@clinic.co.uk",
          phone: "+44 711 000000",
          company_name: "Harley Street Surgery",
          procurement_type: "individual_practice",
        },
        destination_country: "United Kingdom",
        destination_port_city: "London LHR",
        incoterm: "CIF (Cost, Insurance & Freight)",
        target_currency: "USD",
        items: [
          {
            sku: "WR-101-120",
            product_name: "Adson Forceps",
            variant_name: "Standard",
            requested_quantity: 25,
          },
        ],
      },
      sampleItems
    );

    expect(result.quoteId).toBeDefined();
    expect(result.referenceId).toMatch(/^RFQ-\d{4}-\d{4}$/);
    expect(result.rawToken).toHaveLength(64);
    expect(result.magicLinkUrl).toContain(`/quote/status/${result.quoteId}?token=`);

    // Verify record retrieval via fetchQuoteStatus
    const fetched = await fetchQuoteStatus(result.quoteId);
    expect(fetched).not.toBeNull();
    expect(fetched?.contact_name).toBe("Dr. Jonathan");
    expect(fetched?.organization_name).toBe("Harley Street Surgery");
    expect(fetched?.items).toHaveLength(1);
  });

  it("allows appending messages to quote audit thread", async () => {
    const record: QuoteDetailRecord = {
      id: "quo-test-msg",
      quote_number: "WS-RFQ-2026-9999",
      status: "submitted",
      target_currency: "USD",
      incoterm: "FOB (Free on Board - Sialkot / Karachi Airport)",
      destination_country: "Germany",
      items: sampleItems,
      status_history: [
        {
          status: "submitted",
          timestamp: new Date().toISOString(),
          actor: "customer",
          comment: "Initial submission",
        },
      ],
      submitted_at: new Date().toISOString(),
      total_units: 50,
      contact_name: "Hans Muller",
      organization_name: "Berlin Charite",
      email: "muller@charite.de",
      phone: "+49 30 123456",
    };

    saveSubmittedQuoteLocally(record);

    const updated = await addQuoteMessage(
      "quo-test-msg",
      "Please confirm expedited air freight options to Frankfurt.",
      "customer"
    );

    expect(updated).not.toBeNull();
    expect(updated?.status_history).toHaveLength(2);
    expect(updated?.status_history[1]?.comment).toContain("expedited air freight");

    // Also verify getSubmittedQuoteLocally
    const found = getSubmittedQuoteLocally("quo-test-msg");
    expect(found?.status_history).toHaveLength(2);
  });

  describe("AUDIT-05: Magic Token Verification & Data Leakage Prevention", () => {
    const protectedRecord: QuoteDetailRecord = {
      id: "quo-protected-01",
      quote_number: "WS-RFQ-2026-PROTECTED",
      status: "submitted",
      target_currency: "USD",
      incoterm: "CIF (Cost, Insurance & Freight)",
      destination_country: "United Kingdom",
      raw_token: "secret-magic-token-hex-64-character-token-value-0001",
      items: sampleItems,
      status_history: [
        {
          status: "submitted",
          timestamp: new Date().toISOString(),
          actor: "customer",
          comment: "Protected submission",
        },
      ],
      submitted_at: new Date().toISOString(),
      total_units: 50,
      contact_name: "Dr. Alistair Finch",
      organization_name: "Queen Elizabeth Hospital Trust",
      email: "procurement@hospital.org",
      phone: "+44 7911 123456",
    };

    beforeEach(() => {
      saveSubmittedQuoteLocally(protectedRecord);
    });

    it("allows access to protected quote when matching magic token is supplied", async () => {
      const fetched = await fetchQuoteStatus(
        "quo-protected-01",
        "secret-magic-token-hex-64-character-token-value-0001",
      );
      expect(fetched).not.toBeNull();
      expect(fetched?.id).toBe("quo-protected-01");
      expect(fetched?.contact_name).toBe("Dr. Alistair Finch");
    });

    it("rejects access to protected quote when incorrect magic token is supplied (AUDIT-05)", async () => {
      const fetched = await fetchQuoteStatus(
        "quo-protected-01",
        "wrong-tampered-token-value",
      );
      expect(fetched).toBeNull();
    });

    it("does not leak mock hospital dossiers for arbitrary unauthenticated RFQ/QUO URL probes (AUDIT-05)", async () => {
      const probe1 = await fetchQuoteStatus("rfq-random-probe-1234");
      expect(probe1).toBeNull();

      const probe2 = await fetchQuoteStatus("quo-unauthenticated-attempt");
      expect(probe2).toBeNull();

      const probeWithBadToken = await fetchQuoteStatus(
        "rfq-random-probe-1234",
        "invalid-token",
      );
      expect(probeWithBadToken).toBeNull();
    });

    it("allows demonstration preview synthesis only with authorized demo token", async () => {
      const authorizedDemo = await fetchQuoteStatus("rfq-demo-preview", "demo-token");
      expect(authorizedDemo).not.toBeNull();
      expect(authorizedDemo?.quote_number).toBe("RFQ-DEMO-PREVIEW");

      const unauthorizedDemo = await fetchQuoteStatus("rfq-demo-preview", "unauthorized-token");
      expect(unauthorizedDemo).toBeNull();
    });

    it("enforces token validation in addQuoteMessage", async () => {
      const failedAppend = await addQuoteMessage(
        "quo-protected-01",
        "Unauthorized message attempt",
        "customer",
        "bad-token",
      );
      expect(failedAppend).toBeNull();

      const successfulAppend = await addQuoteMessage(
        "quo-protected-01",
        "Authorized message via magic token",
        "customer",
        "secret-magic-token-hex-64-character-token-value-0001",
      );
      expect(successfulAppend).not.toBeNull();
      expect(successfulAppend?.status_history.some((h) => h.comment.includes("Authorized message"))).toBe(true);
    });
  });
});
