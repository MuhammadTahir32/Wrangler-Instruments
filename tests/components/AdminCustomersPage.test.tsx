/**
 * Component Integration Tests for Admin Customers & Institutional CRM Console
 * Wrangler Surgical Instruments · P6-13
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  AdminCustomersPage,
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

describe("Admin Customers Directory & CRM Page Suite (P6-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderPage = () => {
    return render(
      <AdminAuthProvider>
        <AdminToastProvider>
          <AdminCustomersPage />
        </AdminToastProvider>
      </AdminAuthProvider>
    );
  };

  it("renders page header, badge, and all 4 Customer KPI cards", () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: /Customer Accounts & Institutional CRM/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("INSTITUTIONAL ACCOUNTS CRM")).toBeInTheDocument();

    // 4 KPI Card Eyebrows
    expect(screen.getByText("INSTITUTIONAL ACCOUNTS")).toBeInTheDocument();
    expect(screen.getByText("HOSPITAL NETWORKS")).toBeInTheDocument();
    expect(screen.getByText("EXPORT DISTRIBUTORS & OEM")).toBeInTheDocument();
    expect(screen.getByText("VERIFICATION RATIO")).toBeInTheDocument();
  });

  it("renders compact 40px table with authentic seeded healthcare accounts", () => {
    renderPage();

    // Table Column Headers
    expect(screen.getByText("Code")).toBeInTheDocument();
    expect(screen.getByText("Hospital / Organization")).toBeInTheDocument();
    expect(screen.getByText("Institutional Segment")).toBeInTheDocument();
    expect(screen.getByText("Country & Tax ID")).toBeInTheDocument();
    expect(screen.getByText("Payment Terms")).toBeInTheDocument();
    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("RFQs")).toBeInTheDocument();
    expect(screen.getByText("Lifetime Spend")).toBeInTheDocument();

    // Seeded Organizations
    expect(screen.getByText("Royal London Hospital NHS Trust")).toBeInTheDocument();
    expect(screen.getByText("Charité Universitätsmedizin Berlin")).toBeInTheDocument();
    expect(screen.getByText("Shifa International Hospital")).toBeInTheDocument();
    expect(screen.getByText("Prime Medical Healthcare LLC")).toBeInTheDocument();
  });

  it("filters customer directory by free-text search input", () => {
    renderPage();

    const searchInput = screen.getByPlaceholderText(/Search organization, contact, email, tax ID/i);
    fireEvent.change(searchInput, { target: { value: "Charité" } });

    expect(screen.getByText("Charité Universitätsmedizin Berlin")).toBeInTheDocument();
    expect(screen.queryByText("Royal London Hospital NHS Trust")).not.toBeInTheDocument();
  });

  it("filters customer accounts by segment dropdown", () => {
    renderPage();

    const selects = screen.getAllByRole("combobox");
    const segmentSelect = selects[0]; // 1st dropdown is segment

    // Select "OEM Private Label"
    fireEvent.change(segmentSelect, { target: { value: "oem_private_label" } });

    expect(screen.getByText("Prime Medical Healthcare LLC")).toBeInTheDocument();
    expect(screen.queryByText("Royal London Hospital NHS Trust")).not.toBeInTheDocument();
  });

  it("filters customer accounts by verification status", () => {
    renderPage();

    const selects = screen.getAllByRole("combobox");
    const verificationSelect = selects[2]; // 3rd dropdown is verification

    fireEvent.change(verificationSelect, { target: { value: "pending" } });

    // Liaquat National Hospital is pending verification
    expect(screen.getByText("Liaquat National Hospital & Medical College")).toBeInTheDocument();
    // Royal London is verified so should not appear
    expect(screen.queryByText("Royal London Hospital NHS Trust")).not.toBeInTheDocument();
  });

  it("opens Customer 360 Dossier slide-over drawer when clicking action button", () => {
    renderPage();

    const row = screen.getByTestId("customer-row-CUST-1049");
    const viewButton = within(row).getByRole("button", {
      name: /View 360 Dossier/i,
    });
    fireEvent.click(viewButton);

    // Slide-over drawer opens
    expect(
      screen.getByRole("dialog", {
        name: /Royal London Hospital NHS Trust/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Registered Consignment Addresses")).toBeInTheDocument();
    expect(screen.getByText("Agreed Commercial Terms")).toBeInTheDocument();
    expect(screen.getByText(/Institutional CRM Notes/i)).toBeInTheDocument();
  });

  it("logs a new internal CRM staff note inside the drawer", () => {
    renderPage();

    // Open Royal London drawer
    const row = screen.getByTestId("customer-row-CUST-1049");
    const viewButton = within(row).getByRole("button", {
      name: /View 360 Dossier/i,
    });
    fireEvent.click(viewButton);

    // Add note
    const textarea = screen.getByPlaceholderText(/Log internal conversation/i);
    fireEvent.change(textarea, {
      target: { value: "Confirmed sterile batch delivery for neurosurgery wing." },
    });

    const submitNoteBtn = screen.getByRole("button", {
      name: /Log Staff Note/i,
    });
    fireEvent.click(submitNoteBtn);

    // Note toast & note rendered in list
    expect(screen.getByText("CRM Note Logged")).toBeInTheDocument();
    expect(
      screen.getByText("Confirmed sterile batch delivery for neurosurgery wing.")
    ).toBeInTheDocument();
  });

  it("allows editing commercial payment terms inside the drawer", () => {
    renderPage();

    // Open Royal London drawer
    const row = screen.getByTestId("customer-row-CUST-1049");
    const viewButton = within(row).getByRole("button", {
      name: /View 360 Dossier/i,
    });
    fireEvent.click(viewButton);

    // Click Edit Terms
    const editTermsBtn = screen.getByRole("button", {
      name: /Edit Terms/i,
    });
    fireEvent.click(editTermsBtn);

    // Update terms
    const termsInput = screen.getByDisplayValue("FOB Sialkot / Net 30 Days");
    fireEvent.change(termsInput, {
      target: { value: "Net 90 Days (NHS Tender 2026-B)" },
    });

    // Save
    const saveBtn = screen.getByRole("button", { name: /Save Terms/i });
    fireEvent.click(saveBtn);

    // Toast shown
    expect(screen.getByText("Commercial Terms Updated")).toBeInTheDocument();
  });

  it("toggles institutional verification status from drawer footer", () => {
    renderPage();

    // Open Royal London drawer (currently verified)
    const row = screen.getByTestId("customer-row-CUST-1049");
    const viewButton = within(row).getByRole("button", {
      name: /View 360 Dossier/i,
    });
    fireEvent.click(viewButton);

    // Revoke verification
    const revokeBtn = screen.getByRole("button", {
      name: /Revoke Verification/i,
    });
    fireEvent.click(revokeBtn);

    expect(screen.getByText("Account Verification Updated")).toBeInTheDocument();
    expect(screen.getByText("Pending Audit")).toBeInTheDocument();
  });

  it("triggers CSV export download", () => {
    renderPage();

    const exportBtn = screen.getByRole("button", {
      name: /Export CSV/i,
    });
    fireEvent.click(exportBtn);

    expect(screen.getByText("CSV Export Generated")).toBeInTheDocument();
  });
});
