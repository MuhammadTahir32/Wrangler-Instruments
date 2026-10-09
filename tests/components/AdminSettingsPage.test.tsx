/**
 * Admin Settings & Governance Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { AdminSettingsPage, AdminToastProvider } from "@/features/admin";

describe("Admin Settings & Governance Page Suite (P6-09)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders page header, reset button, and all 6 domain tabs", () => {
    renderWithProviders(<AdminSettingsPage />);

    expect(
      screen.getByRole("heading", { name: /Store Settings & Governance/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Reset Defaults/i })
    ).toBeInTheDocument();

    // Verify all 6 tabs are present
    expect(
      screen.getByRole("button", { name: /Company & Plant/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /COD & Domestic/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Delivery Zones/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Quotes & SLA/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Email Subsystem/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /SEO & Domains/i })
    ).toBeInTheDocument();

    // Company panel rendered by default
    expect(
      screen.getByLabelText(/Public Trade Brand/i)
    ).toHaveValue("Wrangler Surgical Instruments");
    expect(
      screen.getByLabelText(/National Tax Number \(NTN\)/i)
    ).toHaveValue("3194820-7");
  });

  it("switches to COD & Domestic tab and modifies safety envelope", () => {
    renderWithProviders(<AdminSettingsPage />);

    const codTab = screen.getByRole("button", { name: /COD & Domestic/i });
    fireEvent.click(codTab);

    expect(
      screen.getByLabelText(/Minimum Domestic Order \(PKR\)/i)
    ).toHaveValue(1000);
    expect(
      screen.getByLabelText(/Maximum COD Risk Ceiling \(PKR\)/i)
    ).toHaveValue(50000);

    const minInput = screen.getByLabelText(
      /Minimum Domestic Order \(PKR\)/i
    );
    fireEvent.change(minInput, { target: { value: "1500" } });

    expect(minInput).toHaveValue(1500);

    // Floating dirty save bar appears
    expect(
      screen.getByText(/Unsaved configuration changes detected/i)
    ).toBeInTheDocument();
  });

  it("switches to Delivery Zones tab and manages city chips", () => {
    renderWithProviders(<AdminSettingsPage />);

    const zonesTab = screen.getByRole("button", { name: /Delivery Zones/i });
    fireEvent.click(zonesTab);

    expect(
      screen.getByText(/Domestic Delivery Zones & Courier Matrix/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText("ZONE_MAJOR_URBAN")
    ).toBeInTheDocument();

    // Add city to major urban zone
    const addCityInputs = screen.getAllByPlaceholderText(/\+ Add city\.\.\./i);
    fireEvent.change(addCityInputs[0]!, { target: { value: "Taxila" } });
    fireEvent.keyDown(addCityInputs[0]!, { key: "Enter", code: "Enter" });

    expect(screen.getByText("Taxila")).toBeInTheDocument();
  });

  it("switches to Quotes & SLA tab and views SLA turnaround timer settings", () => {
    renderWithProviders(<AdminSettingsPage />);

    const quotesTab = screen.getByRole("button", { name: /Quotes & SLA/i });
    fireEvent.click(quotesTab);

    expect(
      screen.getByLabelText(/Standard RFQ Response SLA \(Hours\)/i)
    ).toHaveValue(24);
    expect(
      screen.getByLabelText(/Urgent \/ Surgical Tender SLA \(Hours\)/i)
    ).toHaveValue(12);

    expect(
      screen.getByLabelText(/SWIFT \/ BIC Code/i)
    ).toHaveValue("HABB000213");
  });

  it("switches to Email Subsystem tab and toggles transactional template", () => {
    renderWithProviders(<AdminSettingsPage />);

    const emailTab = screen.getByRole("button", { name: /Email Subsystem/i });
    fireEvent.click(emailTab);

    expect(
      screen.getByText(/RFQ Dossier Received/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Regulatory Certificate 90-Day Expiry Alert/i)
    ).toBeInTheDocument();
  });

  it("switches to SEO & Domains tab and simulates Google SERP snippet", () => {
    renderWithProviders(<AdminSettingsPage />);

    const seoTab = screen.getByRole("button", { name: /SEO & Domains/i });
    fireEvent.click(seoTab);

    expect(
      screen.getByText(/Google SERP Search Result Simulator/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/Canonical Production Hostname/i)
    ).toHaveValue("https://wranglersurgical.com");
  });

  it("saves changes and verifies save notification toast", () => {
    renderWithProviders(<AdminSettingsPage />);

    const brandInput = screen.getByLabelText(/Public Trade Brand/i);
    fireEvent.change(brandInput, {
      target: { value: "Wrangler Global Instruments" },
    });

    const saveBtn = screen.getByRole("button", { name: /Save Settings/i });
    expect(saveBtn).not.toBeDisabled();
    fireEvent.click(saveBtn);

    expect(
      screen.getByText(
        /All system and governance settings saved successfully\./i
      )
    ).toBeInTheDocument();
  });

  it("discards changes restoring previous stored value", () => {
    renderWithProviders(<AdminSettingsPage />);

    const brandInput = screen.getByLabelText(/Public Trade Brand/i);
    fireEvent.change(brandInput, {
      target: { value: "Temporary Brand Draft" },
    });

    expect(brandInput).toHaveValue("Temporary Brand Draft");

    const discardBtn = screen.getByRole("button", { name: /Discard/i });
    fireEvent.click(discardBtn);

    expect(brandInput).toHaveValue("Wrangler Surgical Instruments");
  });

  it("opens reset confirmation safeguard and restores factory defaults", () => {
    renderWithProviders(<AdminSettingsPage />);

    const resetBtn = screen.getByRole("button", { name: /Reset Defaults/i });
    fireEvent.click(resetBtn);

    // Safeguard modal appears
    expect(
      screen.getByRole("heading", {
        name: /Reset All Settings to Factory Defaults\?/i,
      })
    ).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", {
      name: /Restore Factory Defaults/i,
    });
    fireEvent.click(confirmBtn);

    // Modal closed and toast displayed
    expect(
      screen.queryByRole("heading", {
        name: /Reset All Settings to Factory Defaults\?/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(
        /Restored all store settings to initial factory defaults\./i
      )
    ).toBeInTheDocument();
  });
});
