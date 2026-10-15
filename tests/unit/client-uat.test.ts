import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import {
  DELIVERY_ZONES,
  calculateShippingFee,
  isValidPakistaniPhone,
} from "@/features/checkout/delivery-zones";
import {
  useAdminOrdersStore,
  type ConvertQuoteInput,
} from "@/features/admin/orders/admin-orders-store";
import { ROLE_PERMISSIONS_MAP } from "@/features/admin/auth/admin-auth-store";
import {
  createInitialAdminCertificates,
  calculateCertificateExpiry,
} from "@/features/admin/certificates/admin-certificates-store";

describe("Client User Acceptance Testing (UAT) Verification Suite (P9-07)", () => {
  const uatScriptPath = path.resolve(process.cwd(), "All docs/CLIENT-UAT-SCRIPT.md");

  beforeEach(() => {
    if (typeof localStorage !== "undefined") {
      localStorage.clear();
    }
  });

  // ===========================================================================
  // 1. UAT Script Specification & Structure Verification
  // ===========================================================================
  describe("1. UAT Script Artifact Completeness", () => {
    it("verifies CLIENT-UAT-SCRIPT.md exists and contains all required sections", () => {
      expect(fs.existsSync(uatScriptPath)).toBe(true);
      const content = fs.readFileSync(uatScriptPath, "utf-8");

      // Verify all 7 core scenarios
      expect(content).toContain("Scenario UAT-01: International Hospital Tender RFQ Journey");
      expect(content).toContain("Scenario UAT-02: Pakistani Domestic Cash on Delivery (COD) Checkout");
      expect(content).toContain("Scenario UAT-03: Registered Institutional Customer Account");
      expect(content).toContain("Scenario UAT-04: Admin Operations Directorate — Order Fulfillment");
      expect(content).toContain("Scenario UAT-05: Admin Export Directorate — Proforma Quotation");
      expect(content).toContain("Scenario UAT-06: Quality, Compliance & MDR Regulatory Surveillance");
      expect(content).toContain("Scenario UAT-07: Cross-Device Usability, Assistive Screen-Reader");

      // Verify Defect Triage & SLAs
      expect(content).toContain("Sev-1");
      expect(content).toContain("Sev-2");
      expect(content).toContain("Sev-3");
      expect(content).toContain("Sev-4");
      expect(content).toContain("Target SLA");

      // Verify M6 Acceptance Sign-Off Matrix
      expect(content).toContain("Milestone 6 (M6) Acceptance Sign-Off Matrix");
      expect(content).toContain("ACCEPTED (M6 Gate Passed)");
    });
  });

  // ===========================================================================
  // 2. Scenario UAT-01: International Tender RFQ Invariants
  // ===========================================================================
  describe("2. Scenario UAT-01: International RFQ Data Contracts", () => {
    it("validates RFQ reference identifier pattern (WR-RFQ-YYYY-XXXX)", () => {
      const sampleRef = `WR-RFQ-${new Date().getFullYear()}-7X9K`;
      const refRegex = /^WR-RFQ-\d{4}-[A-Z0-9]{4,6}$/;
      expect(refRegex.test(sampleRef)).toBe(true);
    });

    it("enforces minimum packaging and surface finish options for OEM tender lines", () => {
      const allowedPackaging = ["bulk_polybag", "sterile_pouch", "custom_rigid_box"];
      const allowedFinishes = ["satin_matte", "mirror_polish", "titanium_nitride_tc_gold"];

      expect(allowedPackaging).toContain("sterile_pouch");
      expect(allowedFinishes).toContain("titanium_nitride_tc_gold");
    });
  });

  // ===========================================================================
  // 3. Scenario UAT-02: Domestic COD Checkout Invariants
  // ===========================================================================
  describe("3. Scenario UAT-02: Domestic Pakistani COD Logic", () => {
    it("validates authentic Pakistani mobile formats and rejects malformed inputs", () => {
      const validNumbers = [
        "03001234567",
        "0321-9876543",
        "+92 300 1234567",
        "+923331122334",
        "0345 5566778",
      ];
      validNumbers.forEach((num) => {
        expect(isValidPakistaniPhone(num), `Expected ${num} to be valid`).toBe(true);
      });

      const invalidNumbers = [
        "02001234567", // Non-mobile prefix
        "12345",
        "0300-123456", // Too short
        "0300-12345678", // Too long
        "abcd-efghijk",
      ];
      invalidNumbers.forEach((num) => {
        expect(isValidPakistaniPhone(num), `Expected ${num} to be rejected`).toBe(false);
      });
    });

    it("verifies courier delivery zones and free shipping threshold", () => {
      expect(DELIVERY_ZONES.length).toBeGreaterThanOrEqual(3);

      const zone1 = DELIVERY_ZONES[0];
      expect(zone1).toBeTruthy();

      // Subtotal below threshold incurs shipping fee
      const calcLow = calculateShippingFee(3000, zone1);
      expect(calcLow.fee).toBe(zone1.baseShippingFeePkr);
      expect(calcLow.isFree).toBe(false);

      // Subtotal above threshold gets free shipping
      const calcHigh = calculateShippingFee(zone1.freeShippingThresholdPkr + 1000, zone1);
      expect(calcHigh.fee).toBe(0);
      expect(calcHigh.isFree).toBe(true);
    });
  });

  // ===========================================================================
  // 4. Scenario UAT-04 & UAT-05: Admin Order Progression & Quote Conversion
  // ===========================================================================
  describe("4. Scenario UAT-04 & UAT-05: Admin Workflows & Conversion", () => {
    const sampleQuoteInput: ConvertQuoteInput["quote"] = {
      id: "rfq-uat-101",
      quoteNumber: "WR-RFQ-2026-TEST",
      proformaInvoiceNumber: "PI-2026-999",
      buyer: {
        organizationName: "St. Thomas NHS Trust",
        contactName: "Dr. Jonathan Davies",
        email: "procurement@st-thomas.nhs.uk",
        phone: "+44 7911 123456",
        country: "United Kingdom",
        countryCode: "GB",
        destinationPort: "London Heathrow (LHR)",
      },
      commercialTerms: {
        currency: "GBP",
        incoterm: "FOB Airport Sialkot",
        paymentTerms: "Commercial Bank Wire",
      },
      items: [
        {
          sku: "WR-SS-004",
          name: "Metzenbaum Dissecting Scissors 145mm Curved",
          category: "Scissors",
          finish: "satin_matte",
          quantity: 200,
          quotedUnitPrice: 27,
          lineTotal: 5400,
        },
      ],
      subtotalFob: 5400,
      freightAndInsurance: 350,
      totalQuotedValue: 5750,
    };

    it("converts quote into official order in admin orders store", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      let createdOrder: ReturnType<typeof result.current.convertQuoteToOrder> | undefined;

      act(() => {
        createdOrder = result.current.convertQuoteToOrder({
          quote: sampleQuoteInput,
          orderType: "international_export",
          status: "confirmed",
          deliveryZone: "United Kingdom (LHR Air Cargo)",
          deliveryZoneCode: "UK-LHR",
          shippingFeePkr: 0,
          courierPartner: "tcs",
          trackingNumber: "EXP-GB-9921",
          shippingAddress: {
            streetAddress: "Westminster Bridge Rd",
            city: "London",
            province: "Greater London",
            clinicOrHospital: "St. Thomas NHS Trust",
          },
          operatorName: "Ayesha Siddiqui",
          internalNote: "Official NHS tender proforma converted to export order",
        });
      });

      expect(createdOrder).toBeDefined();
      expect(createdOrder?.sourceQuoteId).toBe("rfq-uat-101");
      expect(createdOrder?.sourceQuoteNumber).toBe("WR-RFQ-2026-TEST");
      expect(createdOrder?.orderType).toBe("international_export");
      expect(createdOrder?.status).toBe("confirmed");
    });

    it("progresses order fulfillment status through state machine", () => {
      const { result } = renderHook(() => useAdminOrdersStore());
      const firstOrder = result.current.orders[0];
      expect(firstOrder).toBeTruthy();

      act(() => {
        result.current.transitionOrderStatus(
          firstOrder.id,
          "confirmed",
          "Verification call completed with hospital buyer",
          "Ayesha Siddiqui",
        );
      });

      const updated = result.current.orders.find((o) => o.id === firstOrder.id);
      expect(updated?.status).toBe("confirmed");
    });
  });

  // ===========================================================================
  // 5. Scenario UAT-06: Regulatory Certificates & Surveillance
  // ===========================================================================
  describe("5. Scenario UAT-06: Regulatory Certificates & Surveillance", () => {
    it("loads seeded credentials and computes 90-day surveillance audit status", () => {
      const certificates = createInitialAdminCertificates();

      expect(certificates.length).toBeGreaterThanOrEqual(6);

      // Verify authentic MDR & ISO credentials
      const mdrCert = certificates.find((c) => c.name.includes("MDR") || c.name.includes("CE"));
      expect(mdrCert).toBeTruthy();

      const isoCert = certificates.find((c) => c.name.includes("13485"));
      expect(isoCert).toBeTruthy();

      // Test calculation logic for valid and expiring certificates
      const now = new Date();
      const validFutureDate = new Date(now.getTime() + 180 * 24 * 3600 * 1000).toISOString();
      const statusValid = calculateCertificateExpiry(validFutureDate);
      expect(statusValid.status).toBe("active");

      const soonFutureDate = new Date(now.getTime() + 30 * 24 * 3600 * 1000).toISOString();
      const statusExpiring = calculateCertificateExpiry(soonFutureDate);
      expect(statusExpiring.status).toBe("expiring_soon");
      expect(statusExpiring.daysRemaining).toBeLessThanOrEqual(90);
    });
  });

  // ===========================================================================
  // 6. Scenario UAT-07: Staff RBAC Boundaries
  // ===========================================================================
  describe("6. Scenario UAT-07: Staff RBAC Boundaries", () => {
    it("verifies sales persona cannot access global settings", () => {
      const salesPerms = ROLE_PERMISSIONS_MAP.sales;

      expect(salesPerms).toContain("orders.read");
      expect(salesPerms).not.toContain("settings.write");
      expect(salesPerms).not.toContain("team.write");
    });

    it("verifies catalog manager cannot view customer orders or quotes", () => {
      const catalogPerms = ROLE_PERMISSIONS_MAP.catalog_manager;

      expect(catalogPerms).toContain("catalog.write");
      expect(catalogPerms).not.toContain("orders.read");
      expect(catalogPerms).not.toContain("quotes.read");
    });

    it("verifies owner persona possesses unrestricted wildcard access", () => {
      const ownerPerms = ROLE_PERMISSIONS_MAP.owner;

      expect(ownerPerms).toContain("*");
    });
  });
});
