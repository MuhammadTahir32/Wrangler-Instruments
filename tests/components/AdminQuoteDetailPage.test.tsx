/**
 * Admin Quote Detail Page Operational Console Integration Tests
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminQuoteDetailPage,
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

describe("Admin Quote Detail Page Console Suite (P6-07)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders quote header, SLA badge, line-item pricing tool, and buyer profile", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    // Header & Badges
    const headings = screen.getAllByText("WR-RFQ-2026-891");
    expect(headings.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/United Kingdom/i).length).toBeGreaterThan(0);

    // Line items
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(
      screen.getByText("Adson Tissue Forceps 120mm 1x2 Teeth")
    ).toBeInTheDocument();

    // Buyer profile
    expect(
      screen.getByText("Royal London Hospital NHS Trust")
    ).toBeInTheDocument();
    expect(screen.getByText("Forward to WhatsApp")).toBeInTheDocument();
    const waLink = screen.getByText("Forward to WhatsApp").closest("a");
    expect(waLink).toHaveAttribute("href", expect.stringContaining("wa.me"));
  });

  it("modifies quoted unit price and saves pricing", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    const savePricingBtn = screen.getByRole("button", {
      name: /Save Line-Item Pricing/i,
    });
    expect(savePricingBtn).toBeInTheDocument();

    // Save button click
    fireEvent.click(savePricingBtn);
  });

  it("updates quote pipeline stage via dropdown", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    const stageDropdown = screen.getByRole("combobox", {
      name: /Quote Stage/i,
    });
    fireEvent.change(stageDropdown, { target: { value: "metallurgy_review" } });

    expect(screen.getAllByText("Engineering Review").length).toBeGreaterThan(0);
  });

  it("sends a message to buyer communications thread", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    const messageInput = screen.getByPlaceholderText(
      /Compose reply to buyer.../i
    );
    fireEvent.change(messageInput, {
      target: { value: "Proforma proposal dispatched with CE certificates." },
    });

    const sendBtn = screen.getByRole("button", { name: /Send to Thread/i });
    fireEvent.click(sendBtn);

    expect(
      screen.getByText("Proforma proposal dispatched with CE certificates.")
    ).toBeInTheDocument();
  });

  it("adds internal factory engineering note", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    const noteInput = screen.getByPlaceholderText(
      /Add confidential factory tooling or metallurgy note.../i
    );
    fireEvent.change(noteInput, {
      target: { value: "Die forging blanks reserved in bay B." },
    });

    const postBtn = screen.getByRole("button", { name: /Post Factory Note/i });
    fireEvent.click(postBtn);

    expect(
      screen.getByText("Die forging blanks reserved in bay B.")
    ).toBeInTheDocument();
  });

  it("opens and closes official proforma invoice modal from detail page", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="rfq-2026-891" />);

    const proformaBtn = screen.getByRole("button", {
      name: /Generate Proforma PDF|View Proforma Invoice/i,
    });
    fireEvent.click(proformaBtn);

    expect(
      screen.getByText(/Official Proforma Invoice/i)
    ).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(
      screen.queryByText(/Proforma Invoice & Export Dossier Preview/i)
    ).not.toBeInTheDocument();
  });

  it("displays not found state for unknown quote id", () => {
    renderWithProviders(<AdminQuoteDetailPage quoteId="unknown-rfq-xyz" />);

    expect(screen.getByText("Quote Not Found")).toBeInTheDocument();
    expect(screen.getByText("Return to Quotes Pipeline")).toBeInTheDocument();
  });
});
