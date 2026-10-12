/**
 * Admin Redirect Map Panel Component Tests
 * Wrangler Surgical Instruments · P7-06
 * Matches 01-PRD.md §11.3, REDIRECTS-AND-SEO-MAP.md & 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { AdminRedirectMapPanel } from "@/features/admin/migration/AdminRedirectMapPanel";
import { AdminToastProvider } from "@/features/admin";

describe("Admin Redirect Map Panel Component Suite (P7-06)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderPanel = () => {
    return render(
      <AdminToastProvider>
        <AdminRedirectMapPanel />
      </AdminToastProvider>
    );
  };

  it("renders 4 KPI summary cards", () => {
    renderPanel();

    expect(screen.getByText("Total 301 Rules")).toBeInTheDocument();
    expect(screen.getByText("Exact Path Rules")).toBeInTheDocument();
    expect(screen.getByText("Pattern Rules")).toBeInTheDocument();
    expect(screen.getByText("Edge Resolution Latency")).toBeInTheDocument();
  });

  it("renders the interactive live URL tester with default sample match", () => {
    renderPanel();

    expect(screen.getByText(/Interactive Edge 301 Redirect Tester/i)).toBeInTheDocument();
    expect(screen.getByText(/Redirect Match Found/i)).toBeInTheDocument();
    expect(screen.getByText("/products/mayo-hegar-180?utm_source=email")).toBeInTheDocument();
  });

  it("updates match dynamically when input changes", () => {
    renderPanel();

    const input = screen.getByLabelText(/Legacy Input URL \/ Path:/i);
    expect(input).toBeInTheDocument();

    // Change to about-us
    fireEvent.change(input, { target: { value: "/about-us" } });
    expect(screen.getAllByText("/company").length).toBeGreaterThan(0);

    // Change to a non-redirected path
    fireEvent.change(input, { target: { value: "/modern-custom-page" } });
    expect(
      screen.getByText(/No redirect match for this path/i)
    ).toBeInTheDocument();
  });

  it("supports clicking quick test sample chips", () => {
    renderPanel();

    const wishlistChip = screen.getByRole("button", { name: "/wishlist" });
    fireEvent.click(wishlistChip);

    expect(screen.getAllByText("/quote").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Retail pattern deprecated/i).length).toBeGreaterThan(0);
  });

  it("allows filtering redirect rules by category", () => {
    renderPanel();

    const corpBtn = screen.getByRole("button", { name: "CORPORATE" });
    fireEvent.click(corpBtn);

    expect(screen.getAllByText("/about-us").length).toBeGreaterThan(0);
    expect(screen.getAllByText("/contact-us").length).toBeGreaterThan(0);

    const retailBtn = screen.getByRole("button", { name: "RETAIL DEPRECATIONS" });
    fireEvent.click(retailBtn);

    expect(screen.getAllByText("/wishlist").length).toBeGreaterThan(0);
    expect(screen.getAllByText("/book-appointment").length).toBeGreaterThan(0);
  });

  it("allows searching through the redirect rules table", () => {
    renderPanel();

    const searchInput = screen.getByPlaceholderText(/Search redirect rules/i);
    fireEvent.change(searchInput, { target: { value: "electrosurgery" } });

    expect(screen.getAllByText("/sustainability/how-electrosurgery-works").length).toBeGreaterThan(0);
  });

  it("triggers download manifest json gracefully", () => {
    renderPanel();

    const downloadBtn = screen.getByRole("button", { name: /Download Manifest JSON/i });
    expect(downloadBtn).toBeInTheDocument();
    fireEvent.click(downloadBtn);
  });
});
