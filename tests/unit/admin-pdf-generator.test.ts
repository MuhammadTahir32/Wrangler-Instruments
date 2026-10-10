/**
 * Unit Tests for Admin PDF Generation Suite
 * Wrangler Surgical Instruments · P6-16
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  generateProformaPdf,
  generatePackingSlipPdf,
  sanitizePdfText,
  wrapText,
  formatPdfCurrency,
  formatPdfDate,
  downloadPdfBlob,
  openPdfBlobInNewTab,
  ProformaPdfInput,
  PackingSlipPdfInput,
} from "../../src/features/admin/pdf";

describe("Admin PDF Theme & Utilities", () => {
  it("sanitizes typographic quotes, em-dashes, and special characters", () => {
    const raw = "“Wrangler” — ‘Surgical’ – Instruments • Test…";
    const cleaned = sanitizePdfText(raw);
    expect(cleaned).toBe('"Wrangler" - \'Surgical\' - Instruments - Test...');
  });

  it("safely strips non-Latin-1 characters that would crash StandardFonts", () => {
    const withUrdu = "Leopard Courier پارسل 123";
    const cleaned = sanitizePdfText(withUrdu);
    expect(cleaned).toBe("Leopard Courier  123");
  });

  it("handles null and undefined safely", () => {
    expect(sanitizePdfText(null)).toBe("");
    expect(sanitizePdfText(undefined)).toBe("");
    expect(sanitizePdfText(1234)).toBe("1234");
  });

  it("formats currencies correctly for proforma and domestic slips", () => {
    expect(formatPdfCurrency(1250.5, "USD")).toBe("$ 1,250.50");
    expect(formatPdfCurrency(2500, "EUR")).toBe("EUR 2,500.00");
    expect(formatPdfCurrency(3100.75, "GBP")).toBe("GBP 3,100.75");
    expect(formatPdfCurrency(4500, "PKR")).toBe("PKR 4,500");
  });

  it("formats dates into standard British/Pakistani export format", () => {
    const formatted = formatPdfDate("2026-10-10T12:00:00Z");
    expect(formatted).toBe("10 Oct 2026");

    const fallback = formatPdfDate();
    expect(typeof fallback).toBe("string");
    expect(fallback.length).toBeGreaterThan(5);
  });

  it("wraps long text based on font metrics", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont("Helvetica");
    const longText = "Wrangler Surgical Drop-Forged Mayo-Hegar Needle Holder with Tungsten Carbide Gold Rings";
    const lines = wrapText(longText, font, 10, 150);

    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(" ")).toBe(longText);
  });

  it("initiates anchor download without DOM exceptions in browser environment", () => {
    const mockClick = vi.fn();
    const mockAppend = vi.fn();
    const mockRemove = vi.fn();

    const originalCreateObjectURL = window.URL.createObjectURL;
    const originalRevokeObjectURL = window.URL.revokeObjectURL;

    window.URL.createObjectURL = vi.fn(() => "blob:mock-url");
    window.URL.revokeObjectURL = vi.fn();

    const createElementSpy = vi.spyOn(document, "createElement").mockImplementation((tag) => {
      if (tag === "a") {
        return {
          click: mockClick,
          style: {},
          set href(val: string) {},
          set download(val: string) {},
        } as unknown as HTMLAnchorElement;
      }
      return document.createElement(tag);
    });

    vi.spyOn(document.body, "appendChild").mockImplementation((node) => {
      mockAppend(node);
      return node;
    });

    vi.spyOn(document.body, "removeChild").mockImplementation((node) => {
      mockRemove(node);
      return node;
    });

    const testBytes = new Uint8Array([37, 80, 68, 70]); // %PDF
    downloadPdfBlob(testBytes, "Test-Proforma.pdf");

    expect(window.URL.createObjectURL).toHaveBeenCalled();
    expect(mockClick).toHaveBeenCalled();

    window.URL.createObjectURL = originalCreateObjectURL;
    window.URL.revokeObjectURL = originalRevokeObjectURL;
    createElementSpy.mockRestore();
  });

  it("opens blob in new tab without throwing", () => {
    const originalOpen = window.open;
    window.open = vi.fn();
    window.URL.createObjectURL = vi.fn(() => "blob:mock-url");
    window.URL.revokeObjectURL = vi.fn();

    const testBytes = new Uint8Array([37, 80, 68, 70]);
    openPdfBlobInNewTab(testBytes);

    expect(window.open).toHaveBeenCalledWith("blob:mock-url", "_blank");
    window.open = originalOpen;
  });
});

describe("Official Commercial Proforma PDF Generator", () => {
  const sampleProformaData: ProformaPdfInput = {
    proformaNumber: "PI-2026-00412",
    issueDate: "2026-10-10T10:00:00Z",
    quoteNumber: "WR-Q-8902",
    buyer: {
      organizationName: "Memorial Hermann Hospital System",
      contactName: "Dr. Evelyn Vance",
      country: "United States",
      countryCode: "US",
      email: "evance@memorialhermann.org",
      phone: "+1 713 555 0192",
      destinationPort: "Port of Houston (DDP)",
    },
    commercialTerms: {
      incoterm: "DDP Houston",
      currency: "USD",
      paymentTerms: "30% Advance Wire / 70% Irrevocable LC at Sight",
      priceValidityDays: 30,
      estimatedLeadTimeWeeks: 4,
    },
    items: [
      {
        sku: "WR-102-140",
        name: "Mayo-Hegar Needle Holder 14cm Tungsten Carbide",
        finish: "tungsten_carbide",
        quantity: 500,
        quotedUnitPrice: 9.8,
        lineTotal: 4900,
        laserEtching: "MHHS-SURG-2026",
        specNotes: "Gold-plated ring handles per DIN 58298",
      },
      {
        sku: "WR-204-145",
        name: "Metzenbaum Dissecting Scissors 14.5cm Curved",
        finish: "satin_matte",
        quantity: 1000,
        quotedUnitPrice: 6.2,
        lineTotal: 6200,
      },
      {
        sku: "WR-301-160",
        name: "DeBakey Atraumatic Tissue Forceps 16cm 1.5mm Jaw",
        finish: "mirror_polish",
        quantity: 500,
        quotedUnitPrice: 7.5,
        lineTotal: 3750,
      },
    ],
    subtotalFob: 14850,
    freightAndInsurance: 1200,
    totalQuotedValue: 16050,
    bankDetails: {
      beneficiary: "Wrangler Surgical (Pvt) Ltd",
      bankName: "Habib Metropolitan Bank Ltd",
      swiftBic: "HMBKPKKA",
      iban: "PK36HMBK0001249009180101",
    },
    signatory: {
      name: "Hamza Farooq",
      title: "Export Director",
      location: "Factory Directorate Sialkot",
    },
  };

  it("generates a valid, parseable PDF byte array", async () => {
    const pdfBytes = await generateProformaPdf(sampleProformaData);

    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(1000);

    // Verify PDF header magic bytes %PDF- (0x25, 0x50, 0x44, 0x46, 0x2D)
    expect(pdfBytes[0]).toBe(0x25); // %
    expect(pdfBytes[1]).toBe(0x50); // P
    expect(pdfBytes[2]).toBe(0x44); // D
    expect(pdfBytes[3]).toBe(0x46); // F
    expect(pdfBytes[4]).toBe(0x2d); // -

    // Parse back with pdf-lib to ensure structural integrity
    const parsedDoc = await PDFDocument.load(pdfBytes);
    expect(parsedDoc.getPageCount()).toBe(1);
  });

  it("supports automatic multi-page splitting for quotes with many line items", async () => {
    const manyItems = Array.from({ length: 25 }).map((_, idx) => ({
      sku: `WR-TEST-${idx + 1}`,
      name: `Surgical Instrument Model Specimen #${idx + 1} Titanium Drop-Forged`,
      finish: "satin_matte",
      quantity: 100 * (idx + 1),
      quotedUnitPrice: 10.5,
      lineTotal: 1050 * (idx + 1),
      laserEtching: `LOT-SPEC-${idx + 1}`,
    }));

    const multiPageInput: ProformaPdfInput = {
      ...sampleProformaData,
      items: manyItems,
    };

    const pdfBytes = await generateProformaPdf(multiPageInput);
    const parsedDoc = await PDFDocument.load(pdfBytes);

    expect(parsedDoc.getPageCount()).toBeGreaterThan(1);
  });
});

describe("Warehouse Packing Slip & Consignment Manifest PDF Generator", () => {
  const samplePackingData: PackingSlipPdfInput = {
    orderNumber: "WR-ORD-2026-9042",
    orderDate: "2026-10-10T08:30:00Z",
    deliveryZone: "Zone 1 - Punjab Central",
    status: "dispatched",
    customer: {
      fullName: "Dr. Tariq Mahmood",
      clinicOrHospital: "SurgiCenter Clinic",
      streetAddress: "Suite 4, Jail Road, Gulberg",
      city: "Lahore",
      province: "Punjab",
      phone: "+92 300 1234567",
    },
    courier: {
      partner: "leopard",
      partnerName: "Leopard Courier Express",
      trackingNumber: "LEOP-849201948PK",
      expectedDeliveryDate: "2026-10-11",
    },
    manifest: {
      dimensionsCm: "30 x 22 x 12 cm",
      tareWeightKg: 0.4,
      grossWeightKg: 1.85,
      totalUnits: 6,
      packageType: "Tamper-Evident Medical Pouch / Rigid Shipper",
      qcInspector: "QA-SKT-04 (Passed)",
      sterileBarrier: true,
    },
    items: [
      {
        sku: "WR-102-140",
        name: "Mayo-Hegar Needle Holder 14cm TC",
        quantity: 2,
        category: "Needle Holders",
        batchNumber: "LOT-2026-9042",
        sterileBarrier: true,
      },
      {
        sku: "WR-204-145",
        name: "Metzenbaum Dissecting Scissors 14.5cm",
        quantity: 3,
        category: "Scissors",
        batchNumber: "LOT-2026-9042",
        sterileBarrier: true,
      },
      {
        sku: "WR-301-160",
        name: "DeBakey Atraumatic Forceps 16cm",
        quantity: 1,
        category: "Forceps",
        batchNumber: "LOT-2026-9042",
        sterileBarrier: true,
      },
    ],
    pricing: {
      subtotalPkr: 4650,
      shippingFeePkr: 350,
      totalPkr: 5000,
      isCod: true,
    },
  };

  it("generates a valid, parseable Packing Slip PDF byte array", async () => {
    const pdfBytes = await generatePackingSlipPdf(samplePackingData);

    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(1000);

    // Verify PDF header magic bytes %PDF-
    expect(pdfBytes[0]).toBe(0x25);
    expect(pdfBytes[1]).toBe(0x50);
    expect(pdfBytes[2]).toBe(0x44);
    expect(pdfBytes[3]).toBe(0x46);
    expect(pdfBytes[4]).toBe(0x2d);

    const parsedDoc = await PDFDocument.load(pdfBytes);
    expect(parsedDoc.getPageCount()).toBe(1);
  });

  it("handles large order manifests across multiple pages", async () => {
    const manyItems = Array.from({ length: 30 }).map((_, idx) => ({
      sku: `WR-ORD-SKU-${idx + 1}`,
      name: `Surgical Instrument Item #${idx + 1} High Grade Stainless Steel`,
      quantity: 5,
      category: "Surgical Instruments",
      batchNumber: `LOT-2026-9042-${idx + 1}`,
      sterileBarrier: true,
    }));

    const multiPageInput: PackingSlipPdfInput = {
      ...samplePackingData,
      items: manyItems,
    };

    const pdfBytes = await generatePackingSlipPdf(multiPageInput);
    const parsedDoc = await PDFDocument.load(pdfBytes);

    expect(parsedDoc.getPageCount()).toBeGreaterThan(1);
  });
});
