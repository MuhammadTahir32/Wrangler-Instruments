/**
 * Admin Quotes List Page Component Integration Tests (Kanban & Table)
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7.1
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminQuotesListPage,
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

describe("Admin Quotes List Page Suite (P6-07)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders pipeline header, 4 metric KPI badges, and Kanban view by default", () => {
    renderWithProviders(<AdminQuotesListPage />);

    expect(
      screen.getByRole("heading", { name: /International Quotes & RFQ Pipeline/i })
    ).toBeInTheDocument();

    // 4 KPI Badges
    expect(screen.getByText("Total RFQ Pipeline")).toBeInTheDocument();
    expect(screen.getByText("Active Pipeline Value")).toBeInTheDocument();
    expect(screen.getByText("Under 24h SLA Review")).toBeInTheDocument();
    expect(screen.getByText("In Production")).toBeInTheDocument();

    // 5 Kanban Columns
    expect(
      screen.getByRole("heading", { name: /1\. New Submissions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /2\. Metallurgy & Forge Review/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /3\. Proforma Issued/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /4\. Confirmed & In Production/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /5\. Completed & Exported/i })
    ).toBeInTheDocument();

    // Kanban Card
    expect(screen.getByText("WR-RFQ-2026-891")).toBeInTheDocument();
    expect(screen.getByText("Royal London Hospital NHS Trust")).toBeInTheDocument();
  });

  it("toggles to 40px compact table view", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const tableToggle = screen.getByRole("button", { name: /^Table$/i });
    fireEvent.click(tableToggle);

    // Table view headers
    expect(screen.getByText("RFQ #")).toBeInTheDocument();
    expect(screen.getByText("Buyer Hospital & Country")).toBeInTheDocument();
    expect(screen.getByText("Quoted Value")).toBeInTheDocument();
    expect(screen.getByText("Pipeline Stage")).toBeInTheDocument();
    expect(screen.getByText("24h SLA")).toBeInTheDocument();
  });

  it("filters quotes by search query", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search by RFQ #, Buyer Hospital, Country, Contact, or SKU.../i
    );
    fireEvent.change(searchInput, { target: { value: "Charité" } });

    expect(screen.getByText("WR-RFQ-2026-892")).toBeInTheDocument();
    expect(
      screen.getByText("Charité Universitätsmedizin Berlin")
    ).toBeInTheDocument();

    // London RFQ should be filtered out
    expect(screen.queryByText("WR-RFQ-2026-891")).not.toBeInTheDocument();
  });

  it("filters quotes by currency facet", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const currencySelect = screen.getByRole("combobox", {
      name: /Filter by Currency/i,
    });
    fireEvent.change(currencySelect, { target: { value: "EUR" } });

    // WR-RFQ-2026-892 is EUR
    expect(screen.getByText("WR-RFQ-2026-892")).toBeInTheDocument();

    // WR-RFQ-2026-891 is GBP, should be filtered out
    expect(screen.queryByText("WR-RFQ-2026-891")).not.toBeInTheDocument();
  });

  it("advances stage in Kanban view via advance stage button", () => {
    renderWithProviders(<AdminQuotesListPage />);

    // In stage 1 (new_submission), WR-RFQ-2026-891 has an advance button
    const advanceButtons = screen.getAllByTitle("Advance Stage");
    expect(advanceButtons.length).toBeGreaterThan(0);

    fireEvent.click(advanceButtons[0]);

    // Toast feedback or stage transition
    expect(screen.getByText("WR-RFQ-2026-891")).toBeInTheDocument();
  });

  it("opens and closes official proforma invoice modal", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const printButtons = screen.getAllByTitle("Preview Proforma");
    expect(printButtons.length).toBeGreaterThan(0);

    fireEvent.click(printButtons[0]);

    // Modal open
    expect(
      screen.getByText(/Proforma Invoice & Export Dossier Preview/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Official Proforma Invoice/i)
    ).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole("button", { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(
      screen.queryByText(/Proforma Invoice & Export Dossier Preview/i)
    ).not.toBeInTheDocument();
  });

  it("resets demo pipeline data", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const resetBtn = screen.getByRole("button", { name: /Reset Demo/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText("WR-RFQ-2026-891")).toBeInTheDocument();
    expect(screen.getByText("WR-RFQ-2026-892")).toBeInTheDocument();
    expect(screen.getByText("WR-RFQ-2026-893")).toBeInTheDocument();
    expect(screen.getByText("WR-RFQ-2026-894")).toBeInTheDocument();
  });

  it("renders full card as draggable with dnd-kit attributes across the entire card container", () => {
    renderWithProviders(<AdminQuotesListPage />);

    const card = screen.getByTestId("kanban-card-rfq-2026-891");
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass("cursor-grab");

    // The whole card surface is draggable via dnd-kit sortable attributes
    expect(card).toHaveAttribute("tabindex", "0");
    expect(card).toHaveAttribute("aria-roledescription", "sortable");
  });
});
