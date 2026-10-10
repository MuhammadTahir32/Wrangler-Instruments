/**
 * Admin Importer Page Component Tests
 * Wrangler Surgical Instruments · P7-01
 * Matches 01-PRD.md §11.3 & §12.5 and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import {
  AdminImporterPage,
  AdminToastProvider,
} from "@/features/admin";

describe("Admin Importer Page Component Suite (P7-01)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders page title, migration gateway badge, and 4 KPI cards", () => {
    renderWithProviders(<AdminImporterPage />);

    expect(
      screen.getByText(/CATALOG MIGRATION GATEWAY · P7-01/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /WooCommerce & Catalog Data Importer/i,
      })
    ).toBeInTheDocument();

    // 4 KPI Cards
    expect(screen.getByText("Total Rows")).toBeInTheDocument();
    expect(screen.getByText("Valid Instruments")).toBeInTheDocument();
    expect(screen.getByText("Warnings")).toBeInTheDocument();
    expect(screen.getByText("Blocking Errors")).toBeInTheDocument();
  });

  it("renders sample dataset with normalized instruments in table", () => {
    renderWithProviders(<AdminImporterPage />);

    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(
      screen.getByText("Adson Tissue Forceps 120mm 1x2 Teeth")
    ).toBeInTheDocument();
    expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    expect(screen.getByText("WR-305-180")).toBeInTheDocument();
  });

  it("switches between inspection tabs: records, issues, and categories", () => {
    renderWithProviders(<AdminImporterPage />);

    // Switch to Issues tab
    const issuesTabBtn = screen.getByRole("button", {
      name: /Issues & Notices/i,
    });
    fireEvent.click(issuesTabBtn);

    // Switch to Category Breakdown tab
    const categoriesTabBtn = screen.getByRole("button", {
      name: /Category Breakdown/i,
    });
    fireEvent.click(categoriesTabBtn);
    expect(
      screen.getByText(/Detected surgical specialties mapped to the 28 authentic Wrangler categories/i)
    ).toBeInTheDocument();

    // Switch back to Normalized Instruments tab
    const recordsTabBtn = screen.getByRole("button", {
      name: /Normalized Instruments/i,
    });
    fireEvent.click(recordsTabBtn);
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
  });

  it("triggers dry-run audit when clicking Run Dry-Run Audit", () => {
    renderWithProviders(<AdminImporterPage />);

    const auditBtn = screen.getByRole("button", {
      name: /Run Dry-Run Audit/i,
    });
    fireEvent.click(auditBtn);

    expect(screen.getByText("Valid Instruments")).toBeInTheDocument();
  });

  it("commits valid records to catalog on click", async () => {
    renderWithProviders(<AdminImporterPage />);

    const commitBtn = screen.getByRole("button", {
      name: /Commit & Save to Catalog/i,
    });
    expect(commitBtn).toBeEnabled();

    fireEvent.click(commitBtn);

    await waitFor(() => {
      expect(screen.getByText("Committed to Catalog")).toBeInTheDocument();
    });
  });

  it("clears payload on reset button click", () => {
    renderWithProviders(<AdminImporterPage />);

    const clearBtn = screen.getByTitle("Clear editor");
    fireEvent.click(clearBtn);

    const textarea = screen.getByLabelText(/CSV payload text/i) as HTMLTextAreaElement;
    expect(textarea.value).toBe("");
  });
});
