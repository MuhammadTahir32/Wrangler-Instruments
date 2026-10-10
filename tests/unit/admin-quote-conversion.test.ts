/**
 * Admin Quote to Order Conversion Unit Tests
 * Wrangler Surgical Instruments · P6-17
 * Matches 01-PRD.md §11.3 & §12.2 and HIFI-ADMIN-SPEC.md §6 & §7
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminOrdersStore,
  ConvertQuoteInput,
} from "@/features/admin/orders/admin-orders-store";
import {
  useAdminQuotesStore,
} from "@/features/admin/quotes/admin-quotes-store";

describe("Quote to Order Conversion Engine (P6-17)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const sampleQuoteInput: ConvertQuoteInput["quote"] = {
    id: "rfq-test-101",
    quoteNumber: "WR-RFQ-2026-TEST",
    proformaInvoiceNumber: "PI-2026-999",
    buyer: {
      organizationName: "Apex Medical Centers",
      contactName: "Dr. Hamza Malik",
      email: "hamza@apexmed.pk",
      phone: "+92 300 1122334",
      country: "Pakistan",
      countryCode: "PK",
      destinationPort: "Lahore Airport Cargo",
    },
    commercialTerms: {
      currency: "PKR",
      incoterm: "Ex-Works Sialkot",
      paymentTerms: "Cash on Delivery",
    },
    items: [
      {
        sku: "WR-101-120",
        name: "Adson Tissue Forceps 120mm",
        category: "Forceps",
        finish: "satin_matte",
        quantity: 10,
        quotedUnitPrice: 1500,
        lineTotal: 15000,
      },
      {
        sku: "WR-204-145",
        name: "Metzenbaum Dissecting Scissors 145mm Curved",
        category: "Scissors",
        quantity: 5,
        quotedUnitPrice: 2000,
        lineTotal: 10000,
      },
    ],
    subtotalFob: 25000,
    freightAndInsurance: 1500,
    totalQuotedValue: 26500,
  };

  describe("Domestic Cash on Delivery (COD) Conversion", () => {
    it("converts a quote into a Domestic COD order with zone fee and courier details", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      let createdOrder: ReturnType<typeof result.current.convertQuoteToOrder> | undefined;

      act(() => {
        createdOrder = result.current.convertQuoteToOrder({
          quote: sampleQuoteInput,
          orderType: "domestic_cod",
          status: "confirmed",
          deliveryZone: "Zone 1 (Lahore Express)",
          deliveryZoneCode: "ZONE-1",
          shippingFeePkr: 350,
          courierPartner: "leopard",
          trackingNumber: "LEOP-123456789PK",
          shippingAddress: {
            streetAddress: "Suite 4, Medical Complex, Jail Road",
            city: "Lahore",
            province: "Punjab",
            clinicOrHospital: "Apex Specialist Clinic",
          },
          operatorName: "Farhan Vance",
          internalNote: "Confirmed via phone call with clinic manager.",
        });
      });

      expect(createdOrder).toBeDefined();
      expect(createdOrder?.sourceQuoteId).toBe("rfq-test-101");
      expect(createdOrder?.sourceQuoteNumber).toBe("WR-RFQ-2026-TEST");
      expect(createdOrder?.orderType).toBe("domestic_cod");
      expect(createdOrder?.status).toBe("confirmed");
      expect(createdOrder?.deliveryZoneCode).toBe("ZONE-1");
      expect(createdOrder?.shippingFeePkr).toBe(350);
      expect(createdOrder?.courier.partner).toBe("leopard");
      expect(createdOrder?.courier.trackingNumber).toBe("LEOP-123456789PK");
      expect(createdOrder?.courier.trackingUrl).toContain("leopardscourier.com");

      // Verify line items and snapshotted totals
      expect(createdOrder?.items).toHaveLength(2);
      expect(createdOrder?.items[0].sku).toBe("WR-101-120");
      expect(createdOrder?.items[0].quantity).toBe(10);
      expect(createdOrder?.items[0].unitPricePkr).toBe(1500);
      expect(createdOrder?.items[0].lineTotalPkr).toBe(15000);
      expect(createdOrder?.items[1].sku).toBe("WR-204-145");
      expect(createdOrder?.items[1].quantity).toBe(5);
      expect(createdOrder?.items[1].unitPricePkr).toBe(2000);
      expect(createdOrder?.items[1].lineTotalPkr).toBe(10000);

      expect(createdOrder?.subtotalPkr).toBe(25000);
      expect(createdOrder?.totalPkr).toBe(25350); // 25000 + 350 shipping

      // COD payment status should be pending
      expect(createdOrder?.codReconciliation.status).toBe("pending");

      // Customer address
      expect(createdOrder?.customer.fullName).toBe("Dr. Hamza Malik");
      expect(createdOrder?.customer.clinicOrHospital).toBe("Apex Specialist Clinic");
      expect(createdOrder?.customer.streetAddress).toBe("Suite 4, Medical Complex, Jail Road");
      expect(createdOrder?.customer.city).toBe("Lahore");
      expect(createdOrder?.customer.province).toBe("Punjab");

      // Audit note and history
      expect(createdOrder?.statusHistory[0].actor).toBe("Farhan Vance");
      expect(createdOrder?.statusHistory[0].comment).toContain("WR-RFQ-2026-TEST");
      expect(createdOrder?.staffNotes[0].comment).toBe(
        "Confirmed via phone call with clinic manager."
      );
    });

    it("applies currency exchange rate when converting foreign quote to Domestic COD", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      const foreignQuote: ConvertQuoteInput["quote"] = {
        ...sampleQuoteInput,
        commercialTerms: {
          currency: "USD",
          incoterm: "FOB Sialkot",
          paymentTerms: "Advance",
        },
        items: [
          {
            sku: "WR-305-180",
            name: "Mayo-Hegar Needle Holder",
            quantity: 4,
            quotedUnitPrice: 10, // 10 USD
            lineTotal: 40,
          },
        ],
        subtotalFob: 40,
        freightAndInsurance: 0,
        totalQuotedValue: 40,
      };

      let createdOrder: ReturnType<typeof result.current.convertQuoteToOrder> | undefined;

      act(() => {
        createdOrder = result.current.convertQuoteToOrder({
          quote: foreignQuote,
          orderType: "domestic_cod",
          exchangeRatePkrPerUnit: 280, // USD 1 = PKR 280
          deliveryZone: "Zone 2 (Punjab Major Hubs)",
          deliveryZoneCode: "ZONE-2",
          shippingFeePkr: 450,
        });
      });

      expect(createdOrder).toBeDefined();
      expect(createdOrder?.items[0].unitPricePkr).toBe(2800); // 10 * 280
      expect(createdOrder?.items[0].lineTotalPkr).toBe(11200); // 4 * 2800
      expect(createdOrder?.subtotalPkr).toBe(11200);
      expect(createdOrder?.totalPkr).toBe(11650); // 11200 + 450
    });
  });

  describe("International Commercial Export Order Conversion", () => {
    it("preserves Incoterms 2020, trade currency, foreign value, and Habib Metro settlement", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      const internationalQuote: ConvertQuoteInput["quote"] = {
        id: "rfq-uk-789",
        quoteNumber: "WR-RFQ-2026-789",
        proformaInvoiceNumber: "PI-2026-00812",
        buyer: {
          organizationName: "St. Thomas Hospital NHS Foundation",
          contactName: "Ms. Fiona Gallagher",
          email: "fgallagher@gstt.nhs.uk",
          phone: "+44 20 7188 7188",
          country: "United Kingdom",
          countryCode: "GB",
          destinationPort: "London Heathrow (LHR)",
        },
        commercialTerms: {
          currency: "GBP",
          incoterm: "CIF (Cost, Insurance & Freight)",
          paymentTerms: "30% Advance, 70% against Bill of Lading",
        },
        items: [
          {
            sku: "WR-505-200",
            name: "Babcock Intestinal Forceps 200mm",
            quantity: 200,
            quotedUnitPrice: 8.5,
            lineTotal: 1700,
          },
        ],
        subtotalFob: 1700,
        freightAndInsurance: 250,
        totalQuotedValue: 1950,
      };

      let exportOrder: ReturnType<typeof result.current.convertQuoteToOrder> | undefined;

      act(() => {
        exportOrder = result.current.convertQuoteToOrder({
          quote: internationalQuote,
          orderType: "international_export",
          status: "confirmed",
          operatorName: "Hamza Farooq (Export Director)",
          internalNote: "Commercial export contract signed. Habib Metro Swift initiated.",
        });
      });

      expect(exportOrder).toBeDefined();
      expect(exportOrder?.orderType).toBe("international_export");
      expect(exportOrder?.sourceQuoteId).toBe("rfq-uk-789");
      expect(exportOrder?.sourceQuoteNumber).toBe("WR-RFQ-2026-789");

      // Verify international commercial export terms preserved
      expect(exportOrder?.exportTerms).toBeDefined();
      expect(exportOrder?.exportTerms?.incoterm).toBe("CIF (Cost, Insurance & Freight)");
      expect(exportOrder?.exportTerms?.currency).toBe("GBP");
      expect(exportOrder?.exportTerms?.totalForeignAmount).toBe(1950);
      expect(exportOrder?.exportTerms?.proformaNumber).toBe("PI-2026-00812");
      expect(exportOrder?.exportTerms?.destinationPort).toBe("London Heathrow (LHR)");

      // Export international orders should be marked remitted with Habib Metropolitan Bank
      expect(exportOrder?.codReconciliation.status).toBe("remitted");
      expect(exportOrder?.codReconciliation.settledBankName).toBe(
        "Habib Metropolitan Bank Ltd"
      );
    });
  });

  describe("Quotes Pipeline State Sync (markQuoteConverted)", () => {
    it("marks quote as converted, links orderId, and advances stage to in_production", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      const targetQuote = result.current.quotes[0];
      expect(targetQuote).toBeDefined();
      expect(targetQuote.convertedToOrderId).toBeUndefined();

      act(() => {
        result.current.markQuoteConverted(
          targetQuote.id,
          "ord-created-999",
          "WR-ORD-2026-999",
          "Hamza Farooq"
        );
      });

      const updatedQuote = result.current.getQuoteById(targetQuote.id);
      expect(updatedQuote).toBeDefined();
      expect(updatedQuote?.convertedToOrderId).toBe("ord-created-999");
      expect(updatedQuote?.convertedToOrderNumber).toBe("WR-ORD-2026-999");
      expect(updatedQuote?.convertedAt).toBeDefined();
      expect(updatedQuote?.stage).toBe("in_production");

      // Audit note created
      const note = updatedQuote?.internalNotes.find((n) =>
        n.comment.includes("WR-ORD-2026-999")
      );
      expect(note).toBeDefined();
      expect(note?.author).toBe("Hamza Farooq");
    });

    it("preserves stage if quote was already completed_exported", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      const targetQuote = result.current.quotes[0];

      // First transition to completed_exported
      act(() => {
        result.current.transitionQuoteStage(targetQuote.id, "completed_exported");
      });

      // Mark converted
      act(() => {
        result.current.markQuoteConverted(
          targetQuote.id,
          "ord-export-111",
          "WR-ORD-2026-111"
        );
      });

      const updatedQuote = result.current.getQuoteById(targetQuote.id);
      expect(updatedQuote?.stage).toBe("completed_exported");
      expect(updatedQuote?.convertedToOrderId).toBe("ord-export-111");
    });
  });
});
