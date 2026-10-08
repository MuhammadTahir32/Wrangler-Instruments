/**
 * Customer Account Portal Component Test Suite (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AccountPage } from "@/features/account/AccountPage";
import { saveStoredUser, SEED_PROFILE } from "@/features/account/auth-store";

describe("<AccountPage /> Component Suite (P5-11)", () => {
  beforeEach(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
      saveStoredUser(SEED_PROFILE);
    }
  });

  it("renders practitioner profile header, verified credentials, and active tabs", () => {
    render(<AccountPage />);

    expect(screen.getByText("Dr. Hamza Malik")).toBeInTheDocument();
    expect(screen.getByText(/Shadman Surgical & Dental Clinic/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Client/i)).toBeInTheDocument();

    // Verify Tab buttons
    expect(screen.getByRole("tab", { name: /Domestic COD Orders/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Export RFQ Pipeline/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Saved Destinations/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Institutional Profile/i })).toBeInTheDocument();
  });

  it("displays domestic COD orders with tracking and receipt action links", () => {
    render(<AccountPage />);

    // Default tab is orders
    expect(screen.getByText("WR-2026-000456")).toBeInTheDocument();
    expect(screen.getByText("TCS Express · TCS-9988776655")).toBeInTheDocument();
    expect(screen.getAllByText(/PKR 5,500/i).length).toBeGreaterThan(0);

    const receiptLinks = screen.getAllByRole("link", { name: /View Official Receipt/i });
    expect(receiptLinks.length).toBeGreaterThan(0);
    expect(receiptLinks[0]).toHaveAttribute("href", "/order/confirmation/WR-2026-000456");
  });

  it("switches to Export RFQ tab and triggers reorder into active basket", async () => {
    render(<AccountPage />);

    const quotesTab = screen.getByRole("tab", { name: /Export RFQ Pipeline/i });
    fireEvent.click(quotesTab);

    // Verify RFQ list items
    expect(screen.getByText("Q-2026-000101")).toBeInTheDocument();
    expect(screen.getByText("Germany")).toBeInTheDocument();
    expect(screen.getByText("CIF Frankfurt Airport")).toBeInTheDocument();

    // Click Reorder into Basket
    const reorderBtns = screen.getAllByRole("button", { name: /Reorder into Basket/i });
    expect(reorderBtns.length).toBeGreaterThan(0);
    fireEvent.click(reorderBtns[0]!);

    // Notification banner should appear
    await waitFor(() => {
      expect(screen.getByText(/Successfully loaded/i)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Review Basket →/i })).toBeInTheDocument();
    });
  });

  it("switches to Saved Destinations tab and saves a new clinical address", async () => {
    render(<AccountPage />);

    const addressesTab = screen.getByRole("tab", { name: /Saved Destinations/i });
    fireEvent.click(addressesTab);

    // Initial addresses visible
    expect(screen.getByText(/Suite 4B, Doctors Plaza, Shadman 1/i)).toBeInTheDocument();

    // Open Add Address form
    const addBtn = screen.getByRole("button", { name: /Add New Address/i });
    fireEvent.click(addBtn);

    expect(screen.getByText(/Add Clinic \/ Hospital Destination/i)).toBeInTheDocument();

    // Fill form
    fireEvent.change(screen.getByPlaceholderText(/Dr. Tariq Mahmood/i), {
      target: { value: "Dr. Bilal Aslam" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Suite 4B, Doctors Plaza/i), {
      target: { value: "Room 102, Shifa International" },
    });
    fireEvent.change(screen.getByPlaceholderText(/0300-1234567/i), {
      target: { value: "0333-7778889" },
    });

    // Submit form
    const saveBtn = screen.getByRole("button", { name: /Save Address/i });
    fireEvent.click(saveBtn);

    // New address should be rendered in the list
    await waitFor(() => {
      expect(screen.getByText("Dr. Bilal Aslam")).toBeInTheDocument();
      expect(screen.getByText(/Room 102, Shifa International/i)).toBeInTheDocument();
    });
  });

  it("switches to Institutional Profile tab and displays clinical credentials", () => {
    render(<AccountPage />);

    const profileTab = screen.getByRole("tab", { name: /Institutional Profile/i });
    fireEvent.click(profileTab);

    expect(screen.getByText("Practitioner & Clinical Credentials")).toBeInTheDocument();
    expect(screen.getAllByText("dr.hamza@shadmanclinic.pk").length).toBeGreaterThan(0);
    expect(screen.getByText("hospital_institution")).toBeInTheDocument();
  });

  it("handles sign-out correctly by switching to login screen", async () => {
    render(<AccountPage />);

    const signOutBtn = screen.getByRole("button", { name: /Sign Out/i });
    fireEvent.click(signOutBtn);

    await waitFor(() => {
      expect(screen.getByText(/Sign In to Your Account/i)).toBeInTheDocument();
    });
  });
});
