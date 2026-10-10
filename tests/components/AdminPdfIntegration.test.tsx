/**
 * Component Integration Tests for Admin PDF Generation Suite
 * Wrangler Surgical Instruments · P6-16
 * Matches HIFI-ADMIN-SPEC.md §6 & §7
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import {
  ProformaInvoiceModal,
  OrderPackingSlipModal,
  AdminQuoteDetailPage,
  AdminOrderDetailPage,
  AdminToastProvider,
  AdminQuoteDossier,
  AdminOrder,
} from "@/features/admin";
import * as pdfGenerators from "@/features/admin/pdf";

// Mock TanStack Router Link
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    search,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    search?: unknown;
    className?: string;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      data-search={JSON.stringify(search)}
      className={className}
    >
      {children}
    </a>
  ),
}));

describe("Admin PDF Integration Suite (P6-16)", () => {
  const sampleQuote: AdminQuoteDossier = {
    id: "quote-test-1",
    quoteNumber: "WR-Q-8902",
    createdAt: "2026-10-10T10:00:00Z",
    updatedAt: "2026-10-10T10:00:00Z",
    stage: "proforma_issued",
    proformaInvoiceNumber: "PI-2026-00412",
    proformaIssuedAt: "2026-10-10T10:30:00Z",
    slaDeadline: new Date(Date.now() + 86400000).toISOString(),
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
      incoterm: "DDP",
      currency: "USD",
      paymentTerms: "30% Advance Wire / 70% LC at Sight",
      priceValidityDays: 30,
      estimatedLeadTimeWeeks: 4,
    },
    items: [
      {
        id: "item-1",
        sku: "WR-102-140",
        name: "Mayo-Hegar Needle Holder 14cm TC",
        finish: "tungsten_carbide",
        quantity: 500,
        quotedUnitPrice: 9.8,
        lineTotal: 4900,
        laserEtching: "MHHS-SURG-2026",
      },
    ],
    subtotalFob: 4900,
    freightAndInsurance: 450,
    totalQuotedValue: 5350,
    messages: [],
    internalAuditNotes: [],
  };

  const sampleOrder: AdminOrder = {
    id: "ord-test-1",
    orderNumber: "WR-ORD-2026-9042",
    createdAt: "2026-10-10T08:30:00Z",
    updatedAt: "2026-10-10T08:30:00Z",
    status: "dispatched",
    deliveryZone: "Zone 1 - Punjab Central",
    customer: {
      fullName: "Dr. Tariq Mahmood",
      clinicOrHospital: "SurgiCenter Clinic",
      streetAddress: "Suite 4, Jail Road, Gulberg",
      city: "Lahore",
      province: "Punjab",
      phone: "+92 300 1234567",
      email: "tariq@surgicenter.pk",
    },
    courier: {
      partner: "leopard",
      trackingNumber: "LEOP-849201948PK",
      expectedDeliveryDate: "2026-10-11",
      dispatchedAt: "2026-10-10T12:00:00Z",
    },
    codReconciliation: {
      status: "in_transit",
    },
    items: [
      {
        sku: "WR-102-140",
        name: "Mayo-Hegar Needle Holder 14cm",
        category: "Needle Holders",
        quantity: 2,
        unitPricePkr: 1450,
        lineTotalPkr: 2900,
      },
    ],
    subtotalPkr: 2900,
    shippingFeePkr: 350,
    totalPkr: 3250,
    statusHistory: [],
    staffAuditNotes: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  describe("ProformaInvoiceModal", () => {
    it("renders proforma invoice modal details, credentials, and bank wire information", () => {
      renderWithProviders(
        <ProformaInvoiceModal
          quote={sampleQuote}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      expect(screen.getAllByText("PI-2026-00412").length).toBeGreaterThan(0);
      expect(
        screen.getByText(/Wrangler Surgical Instruments \(Pvt\) Ltd/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText("Memorial Hermann Hospital System")
      ).toBeInTheDocument();
      expect(screen.getByText("Habib Metropolitan Bank Ltd")).toBeInTheDocument();
      expect(screen.getByText("PK36HMBK0001249009180101")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /download pdf/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /print/i })).toBeInTheDocument();
    });

    it("triggers generateProformaPdf and downloadPdfBlob on Download PDF click", async () => {
      const generateSpy = vi.spyOn(pdfGenerators, "generateProformaPdf").mockResolvedValue(
        new Uint8Array([37, 80, 68, 70])
      );
      const downloadSpy = vi.spyOn(pdfGenerators, "downloadPdfBlob").mockImplementation(() => {});

      renderWithProviders(
        <ProformaInvoiceModal
          quote={sampleQuote}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      const downloadBtn = screen.getByRole("button", { name: /download pdf/i });
      fireEvent.click(downloadBtn);

      await waitFor(() => {
        expect(generateSpy).toHaveBeenCalledTimes(1);
        expect(downloadSpy).toHaveBeenCalledWith(
          expect.any(Uint8Array),
          "PI-2026-00412.pdf"
        );
      });
    });

    it("triggers window.print() on Print button click", () => {
      const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

      renderWithProviders(
        <ProformaInvoiceModal
          quote={sampleQuote}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      const printBtn = screen.getByRole("button", { name: /^print$/i });
      fireEvent.click(printBtn);

      expect(printSpy).toHaveBeenCalledTimes(1);
    });

    it("closes modal on Escape key press", () => {
      const handleClose = vi.fn();
      renderWithProviders(
        <ProformaInvoiceModal
          quote={sampleQuote}
          isOpen={true}
          onClose={handleClose}
        />
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("OrderPackingSlipModal", () => {
    it("renders official dispatch slip, tracking number, and domestic COD instructions", () => {
      renderWithProviders(
        <OrderPackingSlipModal
          order={sampleOrder}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      expect(screen.getAllByText("WR-ORD-2026-9042").length).toBeGreaterThan(0);
      expect(screen.getByText("LEOP-849201948PK")).toBeInTheDocument();
      expect(screen.getByText("Dr. Tariq Mahmood")).toBeInTheDocument();
      expect(screen.getByText("SurgiCenter Clinic")).toBeInTheDocument();
      expect(
        screen.getByText(/Domestic Cash on Delivery \(COD\) Manifest Notice/i)
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /download pdf/i })).toBeInTheDocument();
    });

    it("triggers generatePackingSlipPdf and downloadPdfBlob on Download PDF click", async () => {
      const generateSpy = vi.spyOn(pdfGenerators, "generatePackingSlipPdf").mockResolvedValue(
        new Uint8Array([37, 80, 68, 70])
      );
      const downloadSpy = vi.spyOn(pdfGenerators, "downloadPdfBlob").mockImplementation(() => {});

      renderWithProviders(
        <OrderPackingSlipModal
          order={sampleOrder}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      const downloadBtn = screen.getByRole("button", { name: /download pdf/i });
      fireEvent.click(downloadBtn);

      await waitFor(() => {
        expect(generateSpy).toHaveBeenCalledTimes(1);
        expect(downloadSpy).toHaveBeenCalledWith(
          expect.any(Uint8Array),
          "Packing-Slip-WR-ORD-2026-9042.pdf"
        );
      });
    });

    it("triggers window.print() on Print button click", () => {
      const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

      renderWithProviders(
        <OrderPackingSlipModal
          order={sampleOrder}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      const printBtn = screen.getByRole("button", { name: /^print$/i });
      fireEvent.click(printBtn);

      expect(printSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("AdminQuoteDetailPage & AdminOrderDetailPage Direct PDF Triggers", () => {
    it("AdminQuoteDetailPage renders Download Proforma PDF button and triggers direct download", async () => {
      const generateSpy = vi.spyOn(pdfGenerators, "generateProformaPdf").mockResolvedValue(
        new Uint8Array([37, 80, 68, 70])
      );
      const downloadSpy = vi.spyOn(pdfGenerators, "downloadPdfBlob").mockImplementation(() => {});

      renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

      const downloadBtn = screen.getByRole("button", {
        name: /download proforma pdf/i,
      });
      expect(downloadBtn).toBeInTheDocument();

      fireEvent.click(downloadBtn);

      await waitFor(() => {
        expect(generateSpy).toHaveBeenCalled();
        expect(downloadSpy).toHaveBeenCalled();
      });
    });

    it("AdminOrderDetailPage renders Download Slip PDF button and triggers direct download", async () => {
      const generateSpy = vi.spyOn(pdfGenerators, "generatePackingSlipPdf").mockResolvedValue(
        new Uint8Array([37, 80, 68, 70])
      );
      const downloadSpy = vi.spyOn(pdfGenerators, "downloadPdfBlob").mockImplementation(() => {});

      renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

      const downloadBtn = screen.getByRole("button", {
        name: /download slip pdf/i,
      });
      expect(downloadBtn).toBeInTheDocument();

      fireEvent.click(downloadBtn);

      await waitFor(() => {
        expect(generateSpy).toHaveBeenCalled();
        expect(downloadSpy).toHaveBeenCalled();
      });
    });
  });
});
