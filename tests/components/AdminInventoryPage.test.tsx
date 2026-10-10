/**
 * Component Integration Tests for Admin Inventory & Warehouse Console
 * Wrangler Surgical Instruments · P6-12
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  AdminInventoryPage,
  AdminToastProvider,
  AdminAuthProvider,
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

describe("Admin Inventory Operations Page Suite (P6-12)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderPage = () => {
    return render(
      <AdminAuthProvider>
        <AdminToastProvider>
          <AdminInventoryPage />
        </AdminToastProvider>
      </AdminAuthProvider>
    );
  };

  it("renders page header and all 4 inventory KPI cards", () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: /Inventory & Stock Operations Directorate/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("STOCK OPERATIONS LEDGER")).toBeInTheDocument();

    // 4 KPI Card Eyebrows
    expect(screen.getByText("STOCK VALUATION (PKR)")).toBeInTheDocument();
    expect(screen.getByText("HEALTHY STOCK LINES")).toBeInTheDocument();
    expect(screen.getByText("LOW-STOCK QUEUE")).toBeInTheDocument();
    expect(screen.getByText("OUT OF STOCK (OOS)")).toBeInTheDocument();
  });

  it("renders stock levels table with authentic surgical instruments and stock columns", () => {
    renderPage();

    // Table Column Headers
    expect(screen.getByText("SKU")).toBeInTheDocument();
    expect(screen.getByText("Instrument & Alloy")).toBeInTheDocument();
    expect(screen.getByText("Facility")).toBeInTheDocument();
    expect(screen.getByText("On-Hand")).toBeInTheDocument();
    expect(screen.getByText("Reserved")).toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(screen.getByText("Reorder Pt")).toBeInTheDocument();

    // Seeded SKUs
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getByText(/Adson Tissue Forceps/i)).toBeInTheDocument();
    expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    expect(screen.getByText("WR-305-180")).toBeInTheDocument();
  });

  it("filters inventory rows by facility location switcher", () => {
    renderPage();

    // Click "Lahore Dispatch Hub" filter button
    const lahoreButton = screen.getByRole("button", {
      name: /Lahore Dispatch Hub/i,
    });
    fireEvent.click(lahoreButton);

    // Lahore has WR-305-180 (Mayo-Hegar) and WR-601-140 (SUSI)
    expect(screen.getByText("WR-305-180")).toBeInTheDocument();
    expect(screen.getByText("WR-601-140")).toBeInTheDocument();

    // Sialkot-only SKU WR-101-120 should not be in filtered table
    expect(screen.queryByText("WR-101-120")).not.toBeInTheDocument();

    // Switch back to "All Facilities"
    const allButton = screen.getByRole("button", {
      name: /All Facilities/i,
    });
    fireEvent.click(allButton);
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
  });

  it("filters inventory by search input", () => {
    renderPage();

    const searchInput = screen.getByPlaceholderText(/Search SKU, name, alloy/i);
    fireEvent.change(searchInput, { target: { value: "Metzenbaum" } });

    expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    expect(screen.queryByText("WR-101-120")).not.toBeInTheDocument();
  });

  it("switches to Movement Ledger tab and displays double-entry transactions", () => {
    renderPage();

    const ledgerTabButton = screen.getByRole("button", {
      name: /Movement Ledger/i,
    });
    fireEvent.click(ledgerTabButton);

    // Ledger column headers
    expect(screen.getByText("Timestamp")).toBeInTheDocument();
    expect(screen.getByText("Reference ID")).toBeInTheDocument();
    expect(screen.getByText("Movement Reason")).toBeInTheDocument();
    expect(screen.getByText("Delta")).toBeInTheDocument();
    expect(screen.getByText("New On-Hand")).toBeInTheDocument();
    expect(screen.getByText("Operator / Actor")).toBeInTheDocument();

    // Historical movement references
    expect(screen.getByText("BATCH-2026-094")).toBeInTheDocument();
    expect(screen.getByText("ORD-2026-0048")).toBeInTheDocument();
    expect(screen.getAllByText("Engr. Tariq Mehmood").length).toBeGreaterThanOrEqual(1);
  });

  it("opens StockAdjustmentModal, applies stock movement, and updates the inventory view", () => {
    renderPage();

    // Find row for WR-101-120
    const row = screen.getByTestId("inventory-row-WR-101-120");
    const adjustButton = within(row).getByRole("button", {
      name: /Adjust Stock/i,
    });
    fireEvent.click(adjustButton);

    // Modal opens
    expect(
      screen.getByRole("heading", {
        name: /Record Inventory Stock Adjustment/i,
      })
    ).toBeInTheDocument();

    // Enter quantity 25
    const qtyInput = screen.getByLabelText(/Quantity Delta/i);
    fireEvent.change(qtyInput, { target: { value: "25" } });

    // Submit modal
    const submitButton = screen.getByRole("button", {
      name: /Apply Stock Movement/i,
    });
    fireEvent.click(submitButton);

    // Success toast shown
    expect(screen.getByText("Stock Movement Recorded")).toBeInTheDocument();

    // On-hand stock in table increased by 25 (from 450 to 475)
    expect(screen.getByText("475")).toBeInTheDocument();
  });

  it("triggers CSV export download without error", () => {
    renderPage();

    const exportButton = screen.getByRole("button", {
      name: /Export CSV/i,
    });
    fireEvent.click(exportButton);

    expect(screen.getByText("CSV Export Generated")).toBeInTheDocument();
  });
});
