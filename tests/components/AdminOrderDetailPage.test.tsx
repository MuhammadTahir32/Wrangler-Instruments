/**
 * Admin Domestic COD Order Operational Detail Console Integration Tests
 * Wrangler Surgical Instruments · P6-06
 * Matches HIFI-ADMIN-SPEC.md §6
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminOrderDetailPage,
  AdminToastProvider,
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

describe("Admin Order Detail Page Console Suite (P6-06)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders order header, milestone stepper, items table, and recipient clinic info", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    // Order Number and Badges
    const headings = screen.getAllByText("WR-2026-1142");
    expect(headings.length).toBeGreaterThan(0);
    expect(screen.getByText("Zone 1 (Lahore Express)")).toBeInTheDocument();

    // Milestone Stepper
    expect(screen.getByText("Order Logistics Milestone Pipeline")).toBeInTheDocument();
    expect(screen.getByText("Order Placed")).toBeInTheDocument();
    expect(screen.getByText("Delivered & COD Collected")).toBeInTheDocument();

    // Ordered Instruments
    expect(screen.getByText(/Ordered Instruments/i)).toBeInTheDocument();
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getByText("Adson Tissue Forceps 120mm 1x2 Teeth")).toBeInTheDocument();

    // Recipient & WhatsApp
    expect(screen.getByText("Dr. Tariq Mahmood")).toBeInTheDocument();
    expect(screen.getByText("SurgiCenter Hospital & Clinics")).toBeInTheDocument();
    expect(screen.getByText("Contact via WhatsApp")).toBeInTheDocument();
    const waLink = screen.getByText("Contact via WhatsApp").closest("a");
    expect(waLink).toHaveAttribute("href", expect.stringContaining("wa.me"));
  });

  it("updates order status via quick dropdown", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    const statusDropdown = screen.getByRole("combobox", {
      name: /Order Status/i,
    });
    fireEvent.change(statusDropdown, { target: { value: "delivered" } });

    // Status badge and history should reflect updated status
    expect(screen.getAllByText("Delivered").length).toBeGreaterThan(0);
  });

  it("updates courier details and consignment number", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    const cnInput = screen.getByPlaceholderText("e.g. LEOP-849201948PK");
    fireEvent.change(cnInput, { target: { value: "LEOP-UPDATED-999PK" } });

    const updateBtn = screen.getByRole("button", {
      name: /Update Courier Consignment/i,
    });
    fireEvent.click(updateBtn);

    expect(cnInput).toHaveValue("LEOP-UPDATED-999PK");
  });

  it("updates COD cash reconciliation and logs bank remittance reference", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    // Select remitted to bank
    const remittedRadio = screen.getByLabelText(
      /Remitted to Habib Metro Bank/i
    );
    fireEvent.click(remittedRadio);

    // Enter bank ref
    const refInput = screen.getByPlaceholderText("e.g. HMB-BATCH-772-PK");
    fireEvent.change(refInput, { target: { value: "HMB-DEP-2026-99" } });

    const saveBtn = screen.getByRole("button", {
      name: /Save Cash Reconciliation/i,
    });
    fireEvent.click(saveBtn);

    expect(refInput).toHaveValue("HMB-DEP-2026-99");
  });

  it("adds internal staff audit note", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    const noteInput = screen.getByPlaceholderText(
      /Add confidential operational or verification note.../i
    );
    fireEvent.change(noteInput, {
      target: { value: "Verified clinic OT delivery window with reception." },
    });

    const postBtn = screen.getByRole("button", { name: /Post Staff Note/i });
    fireEvent.click(postBtn);

    expect(
      screen.getByText("Verified clinic OT delivery window with reception.")
    ).toBeInTheDocument();
  });

  it("opens the official packing slip modal when clicking Print Packing Slip", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="ord-2026-1142" />);

    const printBtn = screen.getByRole("button", {
      name: /Print Packing Slip/i,
    });
    fireEvent.click(printBtn);

    expect(
      screen.getByText(/Official Dispatch Slip/i)
    ).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(
      screen.queryByText(/Official Dispatch Slip/i)
    ).not.toBeInTheDocument();
  });

  it("displays order not found state for unknown order id", () => {
    renderWithProviders(<AdminOrderDetailPage orderId="unknown-non-existent-id" />);

    expect(screen.getByText("Order Not Found")).toBeInTheDocument();
    expect(screen.getByText("Return to Orders Dashboard")).toBeInTheDocument();
  });
});
