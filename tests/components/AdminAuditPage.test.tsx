/**
 * Component Integration Tests for Admin Audit Trail Console
 * Wrangler Surgical Instruments · P6-15
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  AdminAuditPage,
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

// Mock clipboard
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn().mockImplementation(() => Promise.resolve()),
  },
});

describe("Admin Audit Trail Console Page Suite (P6-15)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderPage = () => {
    return render(
      <AdminAuthProvider>
        <AdminToastProvider>
          <AdminAuditPage />
        </AdminToastProvider>
      </AdminAuthProvider>
    );
  };

  it("renders page header, badge, and all 4 Audit KPI cards", () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: /Security & Governance Audit Log/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("SECURITY & COMPLIANCE AUDIT TRAIL")
    ).toBeInTheDocument();

    // 4 KPI Card Eyebrows
    expect(screen.getByText("AUDIT LEDGER EVENTS")).toBeInTheDocument();
    expect(screen.getByText("HIGH-PRIVILEGE EVENTS")).toBeInTheDocument();
    expect(screen.getByText("ACTIVE OPERATORS")).toBeInTheDocument();
    expect(screen.getByText("RECENT VELOCITY")).toBeInTheDocument();
  });

  it("renders compact 40px table with authentic seeded audit transactions", () => {
    renderPage();

    // Column Headers
    expect(screen.getByText("Timestamp")).toBeInTheDocument();
    expect(screen.getByText("Actor / Operator")).toBeInTheDocument();
    expect(screen.getByText("Action & Severity")).toBeInTheDocument();
    expect(screen.getByText("Entity Target")).toBeInTheDocument();
    expect(screen.getByText("Audit Event Description")).toBeInTheDocument();
    expect(screen.getByText("Origin IP")).toBeInTheDocument();

    // Seeded audit descriptions
    expect(
      screen.getByText(/Promoted Tariq Mahmood to Executive Quality Director/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Dispatched COD consignment to Shifa International Hospital/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Issued formal SCCI proforma invoice to Royal London Hospital/i)
    ).toBeInTheDocument();
  });

  it("filters audit log entries by free-text search input", () => {
    renderPage();

    const searchInput = screen.getByPlaceholderText(
      /Search action, actor, entity ID, or IP/i
    );
    fireEvent.change(searchInput, { target: { value: "failed_logins" } });

    expect(
      screen.getByText(/Enforced 15-minute IP rate-limit after 5 failed password attempts/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Promoted Tariq Mahmood to Executive Quality Director/i)
    ).not.toBeInTheDocument();
  });

  it("filters audit ledger by entity dropdown selector", () => {
    renderPage();

    const selects = screen.getAllByRole("combobox");
    const entitySelect = selects[0]; // 1st dropdown is entity

    fireEvent.change(entitySelect, { target: { value: "orders" } });

    expect(
      screen.getByText(/Dispatched COD consignment to Shifa International Hospital/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Promoted Tariq Mahmood to Executive Quality Director/i)
    ).not.toBeInTheDocument();
  });

  it("filters audit ledger by severity dropdown", () => {
    renderPage();

    const selects = screen.getAllByRole("combobox");
    const severitySelect = selects[1]; // 2nd dropdown is severity

    fireEvent.change(severitySelect, { target: { value: "critical" } });

    // Lockout and MFA mandated are critical
    expect(
      screen.getByText(/Enforced 15-minute IP rate-limit after 5 failed password attempts/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Mandated mandatory WebAuthn MFA for all staff role modifications/i)
    ).toBeInTheDocument();

    // Routine dispatch should be filtered out
    expect(
      screen.queryByText(/Dispatched COD consignment to Shifa International Hospital/i)
    ).not.toBeInTheDocument();
  });

  it("filters audit events by actor dropdown", () => {
    renderPage();

    const selects = screen.getAllByRole("combobox");
    const actorSelect = selects[2]; // 3rd dropdown is actor

    fireEvent.change(actorSelect, {
      target: { value: "t.mahmood@wranglersurgical.com" },
    });

    expect(
      screen.getByText(/Adson Forceps 120mm Forge Batch Passed QC/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Issued formal SCCI proforma invoice to Royal London Hospital/i)
    ).not.toBeInTheDocument();
  });

  it("opens State Diff Inspector Modal and views old vs new data comparison", () => {
    renderPage();

    const row = screen.getByTestId("audit-row-audit-001");
    const inspectBtn = within(row).getByRole("button", {
      name: /Inspect Diff/i,
    });
    fireEvent.click(inspectBtn);

    // Modal opens
    expect(
      screen.getByRole("dialog", {
        name: /Promoted Tariq Mahmood to Executive Quality Director/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("State Mutation Ledger (JSONB Diff)")).toBeInTheDocument();
    expect(screen.getByText("Prior State (old_data)")).toBeInTheDocument();
    expect(screen.getByText("Mutated State (new_data)")).toBeInTheDocument();

    // Copy button works
    const copyBtn = screen.getByRole("button", { name: /Copy JSON/i });
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("triggers CSV export download", () => {
    renderPage();

    const exportBtn = screen.getByRole("button", {
      name: /Export CSV/i,
    });
    fireEvent.click(exportBtn);

    expect(screen.getByText("Audit Trail Export Generated")).toBeInTheDocument();
  });
});
