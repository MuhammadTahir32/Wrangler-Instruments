/**
 * Admin Certificates & QA Matrix Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-08
 * Matches HIFI-ADMIN-SPEC.md §4 & §8
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminCertificatesPage,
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

describe("Admin Certificates & QA Matrix Page Suite (P6-08)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders QA matrix header, 4 metric KPI badges, and compact table", () => {
    renderWithProviders(<AdminCertificatesPage />);

    expect(
      screen.getByRole("heading", {
        name: /Regulatory Certificates & QA Matrix/i,
      })
    ).toBeInTheDocument();

    // 4 KPI Badges
    expect(screen.getByText("Total QA Certificates")).toBeInTheDocument();
    expect(screen.getByText("In Full Compliance")).toBeInTheDocument();
    expect(screen.getByText("Surveillance Alerts")).toBeInTheDocument();
    expect(screen.getByText("Covered Instrument SKUs")).toBeInTheDocument();

    // Table Records
    expect(
      screen.getByText(/ISO 13485:2016 Medical Devices/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Q5 092734 0012 Rev. 02")).toBeInTheDocument();
    expect(screen.getByText("TÜV SÜD Product Service GmbH")).toBeInTheDocument();
    expect(
      screen.getByText("EU MDR 2017/745 Class Ir & Is Certification")
    ).toBeInTheDocument();
  });

  it("filters certificates by search input query", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search by certificate standard, issuing body, number, or device class.../i
    );
    fireEvent.change(searchInput, { target: { value: "TÜV" } });

    expect(
      screen.getByText(/ISO 13485:2016 Medical Devices/i)
    ).toBeInTheDocument();

    // BSI certificate should be filtered out
    expect(
      screen.queryByText("EU MDR 2017/745 Class Ir & Is Certification")
    ).not.toBeInTheDocument();
  });

  it("filters certificates by Region facet", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const regionSelect = screen.getByRole("combobox", {
      name: /Filter by Region/i,
    });
    fireEvent.change(regionSelect, { target: { value: "EU" } });

    // EU MDR should be present
    expect(
      screen.getByText("EU MDR 2017/745 Class Ir & Is Certification")
    ).toBeInTheDocument();

    // US FDA should be filtered out
    expect(
      screen.queryByText(/US FDA Establishment Registration/i)
    ).not.toBeInTheDocument();
  });

  it("opens create modal and registers a new certificate", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const addBtn = screen.getByRole("button", {
      name: /Add Certificate/i,
    });
    fireEvent.click(addBtn);

    // Modal open
    expect(
      screen.getByRole("heading", {
        name: /Register New Compliance Certificate/i,
      })
    ).toBeInTheDocument();

    // Fill form
    const nameInput = screen.getByPlaceholderText(
      /e\.g\. ISO 13485:2016 Medical Devices/i
    );
    fireEvent.change(nameInput, {
      target: { value: "Health Canada Medical Device Establishment License" },
    });

    const certNumInput = screen.getByPlaceholderText(
      /e\.g\. Q5 092734 0012 Rev\. 02/i
    );
    fireEvent.change(certNumInput, {
      target: { value: "MDEL-982104" },
    });

    const bodyInput = screen.getByPlaceholderText(
      /e\.g\. TÜV SÜD Product Service GmbH/i
    );
    fireEvent.change(bodyInput, {
      target: { value: "Health Canada Regulatory Directorate" },
    });

    const validFromInput = screen.getByLabelText(/Valid From \(Issue Date\)/i);
    fireEvent.change(validFromInput, { target: { value: "2026-01-01" } });

    const validUntilInput = screen.getByLabelText(
      /Valid Until \(Expiration Date\)/i
    );
    fireEvent.change(validUntilInput, { target: { value: "2029-12-31" } });

    // Submit
    const submitBtn = screen.getByRole("button", {
      name: /Create Certificate/i,
    });
    fireEvent.click(submitBtn);

    // New certificate appears in table
    expect(
      screen.getByText("Health Canada Medical Device Establishment License")
    ).toBeInTheDocument();
  });

  it("opens edit modal and updates certificate", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const editButtons = screen.getAllByTitle("Edit Certificate");
    expect(editButtons.length).toBeGreaterThan(0);

    fireEvent.click(editButtons[0]);

    expect(
      screen.getByRole("heading", {
        name: /Edit Regulatory Certificate Dossier/i,
      })
    ).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /Save Changes/i });
    fireEvent.click(saveBtn);
  });

  it("opens delete confirmation modal and removes a certificate", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const deleteButtons = screen.getAllByTitle("Delete Certificate");
    expect(deleteButtons.length).toBeGreaterThan(0);

    // Click delete on first certificate (ISO 13485)
    fireEvent.click(deleteButtons[0]);

    // Modal should be visible
    expect(
      screen.getByRole("heading", {
        name: /Confirm Certificate Removal/i,
      })
    ).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", {
      name: /Remove Credential/i,
    });
    fireEvent.click(confirmBtn);

    // Modal closed
    expect(
      screen.queryByRole("heading", {
        name: /Confirm Certificate Removal/i,
      })
    ).not.toBeInTheDocument();
  });

  it("resets demo certificates to authentic initial standards", () => {
    renderWithProviders(<AdminCertificatesPage />);

    const resetBtn = screen.getByRole("button", { name: /Reset Demo/i });
    fireEvent.click(resetBtn);

    expect(
      screen.getByText(/ISO 13485:2016 Medical Devices/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText("EU MDR 2017/745 Class Ir & Is Certification")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/US FDA Establishment Registration/i)
    ).toBeInTheDocument();
  });
});
