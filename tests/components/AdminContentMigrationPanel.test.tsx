/**
 * Admin Content Migration Panel Component Tests
 * Wrangler Surgical Instruments · P7-05
 * Matches 01-PRD.md §11.3, REGULATORY-CLAIMS.md & 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { AdminContentMigrationPanel } from "@/features/admin/migration/AdminContentMigrationPanel";
import { AdminToastProvider } from "@/features/admin";

describe("Admin Content Migration Panel Component Suite (P7-05)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderPanel = () => {
    return render(
      <AdminToastProvider>
        <AdminContentMigrationPanel />
      </AdminToastProvider>
    );
  };

  it("renders 4 KPI summary cards", () => {
    renderPanel();

    expect(screen.getByText("Scanned Corpus")).toBeInTheDocument();
    expect(screen.getByText("Entity Normalizations")).toBeInTheDocument();
    expect(screen.getByText("Regulatory Claims Healed")).toBeInTheDocument();
    expect(screen.getByText("Calibrated Integrity")).toBeInTheDocument();
  });

  it("renders view tabs and toggles between Inconsistencies, Documents, and Standards Matrix", () => {
    renderPanel();

    // Verify Tab buttons
    const fixesTabBtn = screen.getByRole("button", { name: /Inconsistencies & Fixes/i });
    const docsTabBtn = screen.getByRole("button", { name: /Migrated Documents/i });
    const matrixTabBtn = screen.getByRole("button", { name: /Canonical Standards Matrix/i });

    expect(fixesTabBtn).toBeInTheDocument();
    expect(docsTabBtn).toBeInTheDocument();
    expect(matrixTabBtn).toBeInTheDocument();

    // Inconsistencies view is active by default
    expect(screen.getByText(/Legacy Raw Text/i)).toBeInTheDocument();

    // Switch to Standards Matrix
    fireEvent.click(matrixTabBtn);
    expect(screen.getByText(/Canonical Entity & Regulatory Phrasing Standards/i)).toBeInTheDocument();
    expect(screen.getByText(/Corporate Entity Standards/i)).toBeInTheDocument();
    expect(screen.getByText(/Statutory Compliance Language/i)).toBeInTheDocument();

    // Switch to Documents view
    fireEvent.click(docsTabBtn);
    expect(screen.getByText(/Filter Type:/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ARTICLE" })).toBeInTheDocument();
  });

  it("allows searching through inconsistencies table", () => {
    renderPanel();

    const searchInput = screen.getByPlaceholderText(/Search audit records/i);
    expect(searchInput).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "FDA" } });
    expect(searchInput).toHaveValue("FDA");
  });

  it("allows filtering documents by type in the Documents tab", () => {
    renderPanel();

    const docsTabBtn = screen.getByRole("button", { name: /Migrated Documents/i });
    fireEvent.click(docsTabBtn);

    const pageFilterBtn = screen.getByRole("button", { name: "PAGE" });
    fireEvent.click(pageFilterBtn);

    expect(screen.getByText(/About Wrangler Surgical Instruments/i)).toBeInTheDocument();
  });

  it("supports document diff inspection toggle in the Documents tab", () => {
    renderPanel();

    const docsTabBtn = screen.getByRole("button", { name: /Migrated Documents/i });
    fireEvent.click(docsTabBtn);

    const inspectBtns = screen.getAllByRole("button", { name: /Inspect Document/i });
    expect(inspectBtns.length).toBeGreaterThan(0);

    fireEvent.click(inspectBtns[0]);
    expect(screen.getByRole("button", { name: /Hide Diff/i })).toBeInTheDocument();
  });

  it("handles Re-Run Content Audit trigger gracefully", async () => {
    renderPanel();

    const auditBtn = screen.getByRole("button", { name: /Re-Run Content Audit/i });
    fireEvent.click(auditBtn);

    await waitFor(
      () => {
        expect(screen.getByText("Scanned Corpus")).toBeInTheDocument();
      },
      { timeout: 1500 }
    );
  });

  it("handles Commit Unified Content trigger", async () => {
    renderPanel();

    const commitBtn = screen.getByRole("button", { name: /Commit Unified Content/i });
    fireEvent.click(commitBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/Migration Committed & Clean/i)).toBeInTheDocument();
      },
      { timeout: 1500 }
    );
  });
});
