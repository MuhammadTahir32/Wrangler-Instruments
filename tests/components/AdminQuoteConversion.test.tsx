/**
 * Admin Quote Conversion Component Tests
 * Wrangler Surgical Instruments · P6-17
 * Matches 01-PRD.md §11.3 & §12.2 and HIFI-ADMIN-SPEC.md §6 & §7
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import {
  ConvertQuoteToOrderModal,
  AdminQuoteDetailPage,
  AdminOrderDetailPage,
  AdminToastProvider,
  createInitialAdminQuotes,
  createInitialAdminOrders,
  ADMIN_QUOTES_STORAGE_KEY,
} from "@/features/admin";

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

describe("Admin Quote to Order Conversion Component Suite (P6-17)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  describe("ConvertQuoteToOrderModal", () => {
    const quote = createInitialAdminQuotes()[0]; // WR-RFQ-2026-891 (Royal London Hospital)

    it("renders modal header, buyer details, and price locks when open", () => {
      renderWithProviders(
        <ConvertQuoteToOrderModal
          quote={quote}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      expect(
        screen.getByText("Convert Quote to Official Order")
      ).toBeInTheDocument();
      expect(screen.getByText(quote.quoteNumber)).toBeInTheDocument();
      expect(
        screen.getByText(quote.buyer.organizationName)
      ).toBeInTheDocument();
      expect(screen.getByText("Price Locked")).toBeInTheDocument();
    });

    it("does not render when isOpen is false", () => {
      renderWithProviders(
        <ConvertQuoteToOrderModal
          quote={quote}
          isOpen={false}
          onClose={vi.fn()}
        />
      );

      expect(
        screen.queryByText("Convert Quote to Official Order")
      ).not.toBeInTheDocument();
    });

    it("allows toggling between Domestic COD and International Export fulfillment lanes", () => {
      renderWithProviders(
        <ConvertQuoteToOrderModal
          quote={quote}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      const domesticLaneBtn = screen.getByText(
        "Domestic Cash on Delivery (Pakistan)"
      );
      const internationalLaneBtn = screen.getByText(
        "International Commercial Export"
      );

      // Select Domestic COD
      fireEvent.click(domesticLaneBtn);
      expect(screen.getByText("Courier Logistics Partner")).toBeInTheDocument();
      expect(screen.getByText("Domestic Delivery Zone")).toBeInTheDocument();

      // Select International Export
      fireEvent.click(internationalLaneBtn);
      expect(
        screen.getByText("Incoterm")
      ).toBeInTheDocument();
      expect(
        screen.getAllByText(quote.commercialTerms.incoterm).length
      ).toBeGreaterThan(0);
    });

    it("executes conversion and presents the generated order confirmation view", async () => {
      const handleOrderCreated = vi.fn();
      const handleClose = vi.fn();

      renderWithProviders(
        <ConvertQuoteToOrderModal
          quote={quote}
          isOpen={true}
          onClose={handleClose}
          onOrderCreated={handleOrderCreated}
        />
      );

      // Submit form
      const submitBtn = screen.getByRole("button", {
        name: /Confirm & Create Official Order/i,
      });
      fireEvent.click(submitBtn);

      // Check confirmation view appears
      await waitFor(() => {
        expect(
          screen.getByText("Order Generated Successfully!")
        ).toBeInTheDocument();
      });

      expect(handleOrderCreated).toHaveBeenCalledTimes(1);
      const createdOrder = handleOrderCreated.mock.calls[0][0];
      expect(createdOrder.sourceQuoteId).toBe(quote.id);
      expect(createdOrder.sourceQuoteNumber).toBe(quote.quoteNumber);

      // Verify the new order number is displayed in the confirmation
      expect(
        screen.getByText(createdOrder.orderNumber)
      ).toBeInTheDocument();

      // Verify link to view created order
      const viewOrderLink = screen.getByText("Open Created Order").closest("a");
      expect(viewOrderLink).toHaveAttribute(
        "href",
        `/admin/orders/${createdOrder.id}`
      );
    });

    it("triggers onClose when Cancel button or Escape key is pressed", () => {
      const handleClose = vi.fn();

      renderWithProviders(
        <ConvertQuoteToOrderModal
          quote={quote}
          isOpen={true}
          onClose={handleClose}
        />
      );

      const cancelBtn = screen.getByRole("button", { name: "Cancel" });
      fireEvent.click(cancelBtn);
      expect(handleClose).toHaveBeenCalledTimes(1);

      // Press Escape
      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(2);
    });
  });

  describe("AdminQuoteDetailPage Conversion Trigger", () => {
    it("displays 'Convert to Order' action and opens modal on click", () => {
      renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

      const convertBtn = screen.getByRole("button", {
        name: /Convert to Order/i,
      });
      expect(convertBtn).toBeInTheDocument();

      fireEvent.click(convertBtn);

      // Modal should open
      expect(
        screen.getByText("Convert Quote to Official Order")
      ).toBeInTheDocument();
    });

    it("displays converted order badge and link once quote is converted", () => {
      // Seed quote in converted state
      const initialQuotes = createInitialAdminQuotes();
      initialQuotes[0].convertedToOrderId = "ord-converted-777";
      initialQuotes[0].convertedToOrderNumber = "WR-ORD-2026-777";
      initialQuotes[0].convertedAt = new Date().toISOString();
      window.localStorage.setItem(
        ADMIN_QUOTES_STORAGE_KEY,
        JSON.stringify(initialQuotes)
      );

      renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

      // "Convert to Order" button should not appear
      expect(
        screen.queryByRole("button", { name: /^Convert to Order$/i })
      ).not.toBeInTheDocument();

      // Converted order badge should appear
      expect(screen.getByText(/Order #WR-ORD-2026-777/i)).toBeInTheDocument();
      const viewLink = screen.getByText("View Order ↗");
      expect(viewLink).toHaveAttribute("href", "/admin/orders/ord-converted-777");
    });
  });

  describe("AdminOrderDetailPage Quote Origin Badging & Export Terms", () => {
    it("renders Origin Quote badge and International Export terms when order originated from a quote", () => {
      // Seed orders with an international export order converted from quote
      const initialOrders = createInitialAdminOrders();
      const testExportOrder = {
        ...initialOrders[0],
        id: "ord-export-test",
        orderNumber: "WR-ORD-2026-8888",
        sourceQuoteId: "rfq-2026-893",
        sourceQuoteNumber: "WR-RFQ-2026-893",
        orderType: "international_export" as const,
        exportTerms: {
          incoterm: "DDP (Delivered Duty Paid)",
          currency: "USD",
          proformaNumber: "PI-2026-00412",
          totalForeignAmount: 8550,
          destinationPort: "Houston George Bush (IAH)",
        },
      };
      window.localStorage.setItem(
        "wrangler_orders_admin_v1",
        JSON.stringify([testExportOrder, ...initialOrders])
      );

      renderWithProviders(
        <AdminOrderDetailPage orderId="ord-export-test" />
      );

      // Verify Origin Quote badge in header
      expect(
        screen.getByText("Origin Quote: WR-RFQ-2026-893")
      ).toBeInTheDocument();

      // Verify International Commercial Export Terms panel
      expect(
        screen.getByText("International Commercial Export Terms")
      ).toBeInTheDocument();
      expect(screen.getByText("DDP (Delivered Duty Paid)")).toBeInTheDocument();
      expect(screen.getByText("Houston George Bush (IAH)")).toBeInTheDocument();
      expect(screen.getByText("PI-2026-00412")).toBeInTheDocument();
      expect(screen.getByText("USD 8,550")).toBeInTheDocument();
    });
  });
});
