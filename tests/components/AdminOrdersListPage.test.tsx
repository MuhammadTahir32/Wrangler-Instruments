/**
 * Admin Domestic COD Orders List Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-06
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminOrdersListPage,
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

describe("Admin Orders List Page Suite (P6-06)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders page title, summary metrics, and 40px compact table", () => {
    renderWithProviders(<AdminOrdersListPage />);

    expect(
      screen.getByRole("heading", { name: /Domestic COD Orders & Dispatch/i })
    ).toBeInTheDocument();

    // Summary Metric Badges
    expect(screen.getByText("Total Domestic Orders")).toBeInTheDocument();
    expect(screen.getByText("COD In Transit")).toBeInTheDocument();
    expect(screen.getByText("Pending Remittance")).toBeInTheDocument();
    expect(screen.getByText("Settled in Habib Metro")).toBeInTheDocument();

    // Orders in table
    expect(screen.getByText("WR-2026-1142")).toBeInTheDocument();
    expect(screen.getByText("Dr. Tariq Mahmood")).toBeInTheDocument();
    expect(screen.getByText("SurgiCenter Hospital & Clinics ·")).toBeInTheDocument();
  });

  it("filters orders by search input query", () => {
    renderWithProviders(<AdminOrdersListPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search by Order #, Doctor, Clinic, City, Tracking CN, or SKU.../i
    );
    fireEvent.change(searchInput, { target: { value: "Ayesha" } });

    // Should match Dr. Ayesha Siddiqui (WR-2026-1143)
    expect(screen.getByText("WR-2026-1143")).toBeInTheDocument();
    expect(screen.getByText("Dr. Ayesha Siddiqui")).toBeInTheDocument();

    // Should NOT match Dr. Tariq Mahmood (WR-2026-1142)
    expect(screen.queryByText("WR-2026-1142")).not.toBeInTheDocument();
  });

  it("filters orders by Courier partner facet", () => {
    renderWithProviders(<AdminOrdersListPage />);

    const courierSelect = screen.getByRole("combobox", {
      name: /Filter by Courier/i,
    });
    fireEvent.change(courierSelect, { target: { value: "tcs" } });

    // WR-2026-1143 has courier 'tcs'
    expect(screen.getByText("WR-2026-1143")).toBeInTheDocument();

    // WR-2026-1142 has courier 'leopard'
    expect(screen.queryByText("WR-2026-1142")).not.toBeInTheDocument();
  });

  it("filters orders by Order Status facet", () => {
    renderWithProviders(<AdminOrdersListPage />);

    const statusSelect = screen.getByRole("combobox", {
      name: /Filter by Status/i,
    });
    fireEvent.change(statusSelect, { target: { value: "pending_verification" } });

    // Only WR-2026-1143 is pending_verification in initial set
    expect(screen.getByText("WR-2026-1143")).toBeInTheDocument();
    expect(screen.queryByText("WR-2026-1144")).not.toBeInTheDocument();
  });

  it("allows selecting orders and performing bulk status update", () => {
    renderWithProviders(<AdminOrdersListPage />);

    // Select row for WR-2026-1143
    const rowCheckbox = screen.getByRole("checkbox", {
      name: /Select order WR-2026-1143/i,
    });
    fireEvent.click(rowCheckbox);

    // Bulk action dock should appear
    expect(screen.getByText(/1 Selected/i)).toBeInTheDocument();

    // Click Confirm button in bulk dock
    const confirmButton = screen.getByRole("button", { name: /^Confirm$/i });
    fireEvent.click(confirmButton);

    // Dock should disappear after action
    expect(screen.queryByText(/1 Selected/i)).not.toBeInTheDocument();
  });

  it("opens and closes official packing slip modal from the row action", () => {
    renderWithProviders(<AdminOrdersListPage />);

    const printButtons = screen.getAllByTitle("Print Packing Slip");
    expect(printButtons.length).toBeGreaterThan(0);

    // Click print packing slip on the first row
    fireEvent.click(printButtons[0]);

    // Modal should be open
    expect(
      screen.getByText(/Packing Slip & Manifest Preview/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Official Dispatch Slip/i)
    ).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole("button", { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(
      screen.queryByText(/Packing Slip & Manifest Preview/i)
    ).not.toBeInTheDocument();
  });

  it("resets demo orders when clicking reset button", () => {
    renderWithProviders(<AdminOrdersListPage />);

    const resetBtn = screen.getByRole("button", { name: /Reset Demo Data/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText("WR-2026-1142")).toBeInTheDocument();
    expect(screen.getByText("WR-2026-1143")).toBeInTheDocument();
    expect(screen.getByText("WR-2026-1144")).toBeInTheDocument();
    expect(screen.getByText("WR-2026-1145")).toBeInTheDocument();
  });
});
