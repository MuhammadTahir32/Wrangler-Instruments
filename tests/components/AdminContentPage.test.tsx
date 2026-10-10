/**
 * Component Integration Tests for Admin Content & Editorial Console
 * Wrangler Surgical Instruments · P6-14
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  AdminContentPage,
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

describe("Admin Content & Editorial Console Page Suite (P6-14)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderPage = () => {
    return render(
      <AdminAuthProvider>
        <AdminToastProvider>
          <AdminContentPage />
        </AdminToastProvider>
      </AdminAuthProvider>
    );
  };

  it("renders page header, badge, and all 4 Content KPI cards", () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: /Content Administration & CMS/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("EDITORIAL & CONTENT MANAGEMENT")).toBeInTheDocument();

    // 4 KPI Card Eyebrows
    expect(screen.getByText("CLINICAL ARTICLES")).toBeInTheDocument();
    expect(screen.getByText("MASTER EDITORIAL PAGES")).toBeInTheDocument();
    expect(screen.getByText("DYNAMIC SITE BLOCKS")).toBeInTheDocument();
    expect(screen.getByText("ACTIVE PROMOTIONS")).toBeInTheDocument();
  });

  it("renders clinical articles table and filters by search query", () => {
    renderPage();

    // Verify seeded articles
    expect(
      screen.getByText("Care & Sterilization Protocol for Reusable Surgical Instruments")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Clinical Electrosurgery Safety & Insulation Integrity Guidelines")
    ).toBeInTheDocument();

    // Search for Electrosurgery
    const searchInput = screen.getByPlaceholderText(/Search article title, slug, or author/i);
    fireEvent.change(searchInput, { target: { value: "Electrosurgery" } });

    expect(
      screen.getByText("Clinical Electrosurgery Safety & Insulation Integrity Guidelines")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Care & Sterilization Protocol for Reusable Surgical Instruments")
    ).not.toBeInTheDocument();
  });

  it("opens ArticleEditorDrawer and creates a new clinical article", () => {
    renderPage();

    const writeBtn = screen.getByRole("button", {
      name: /Write Article/i,
    });
    fireEvent.click(writeBtn);

    // Drawer opens
    expect(
      screen.getByRole("heading", {
        name: /Compose Clinical Resource/i,
      })
    ).toBeInTheDocument();

    // Fill form
    const titleInput = screen.getByPlaceholderText(/e\.g\. Care & Sterilization Protocol/i);
    fireEvent.change(titleInput, { target: { value: "Ophthalmic Micro-Forceps Handling Guidelines" } });

    const slugInput = screen.getByPlaceholderText(/e\.g\. care-sterilization-of-equipment/i);
    fireEvent.change(slugInput, { target: { value: "ophthalmic-micro-forceps-guidelines" } });

    // Submit
    const saveBtn = screen.getByRole("button", { name: /Save Article Draft/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText("Article Draft Saved")).toBeInTheDocument();
    expect(
      screen.getByText("Ophthalmic Micro-Forceps Handling Guidelines")
    ).toBeInTheDocument();
  });

  it("switches to Master Pages tab, displays pages, and edits a page via drawer", () => {
    renderPage();

    // Switch tab
    const pagesTab = screen.getByRole("button", {
      name: /Master Pages/i,
    });
    fireEvent.click(pagesTab);

    // Verify master pages
    expect(screen.getByText("/about")).toBeInTheDocument();
    expect(screen.getByText("/quality")).toBeInTheDocument();
    expect(screen.getByText("/private-label")).toBeInTheDocument();
    expect(screen.getByText("/terms")).toBeInTheDocument();

    // Edit about page
    const row = screen.getByTestId("page-row-about");
    const editBtn = within(row).getByRole("button", { name: /Edit Page/i });
    fireEvent.click(editBtn);

    // Drawer opens
    expect(
      screen.getByRole("heading", {
        name: /About Wrangler Surgical Instruments/i,
      })
    ).toBeInTheDocument();

    // Change title
    const titleInput = screen.getByDisplayValue("About Wrangler Surgical Instruments");
    fireEvent.change(titleInput, { target: { value: "About Wrangler Surgical (Expanded Overview)" } });

    const saveBtn = screen.getByRole("button", { name: /Save Page Updates/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText("Master Page Updated")).toBeInTheDocument();
    expect(screen.getByText("About Wrangler Surgical (Expanded Overview)")).toBeInTheDocument();
  });

  it("switches to Site Blocks tab, displays dynamic blocks, and opens configure modal", () => {
    renderPage();

    // Switch tab
    const blocksTab = screen.getByRole("button", {
      name: /Site Blocks/i,
    });
    fireEvent.click(blocksTab);

    // Verify blocks
    expect(screen.getByText("home_hero")).toBeInTheDocument();
    expect(screen.getByText("trust_ticker")).toBeInTheDocument();
    expect(screen.getByText("announcement_banner")).toBeInTheDocument();

    // Configure home_hero
    const row = screen.getByTestId("block-row-home_hero");
    const configBtn = within(row).getByRole("button", { name: /Configure/i });
    fireEvent.click(configBtn);

    // Modal opens
    expect(
      screen.getByRole("heading", {
        name: /Homepage Hero Calibration Plate/i,
      })
    ).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /Save Block Content/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText("Site Block Configured")).toBeInTheDocument();
  });

  it("switches to Promotions tab, creates new voucher, and updates list", () => {
    renderPage();

    // Switch tab
    const promoTab = screen.getByRole("button", {
      name: /Promotions & Vouchers/i,
    });
    fireEvent.click(promoTab);

    // Verify seeded promo
    expect(screen.getByText("SIALKOT-DIRECT-2026")).toBeInTheDocument();
    expect(screen.getByText("NHS-BULK-10")).toBeInTheDocument();

    // Open New Voucher modal
    const newVoucherBtn = screen.getByRole("button", {
      name: /New Voucher/i,
    });
    fireEvent.click(newVoucherBtn);

    // Modal opens
    expect(
      screen.getByRole("heading", {
        name: /Create Promotion Campaign/i,
      })
    ).toBeInTheDocument();

    // Fill form
    const codeInput = screen.getByPlaceholderText(/e\.g\. SIALKOT-2026/i);
    fireEvent.change(codeInput, { target: { value: "AUTUMN-CLINICAL-15" } });

    const nameInput = screen.getByPlaceholderText(/e\.g\. Direct Sialkot Factory Incentive/i);
    fireEvent.change(nameInput, { target: { value: "Autumn Clinical Hospital Incentive" } });

    const saveBtn = screen.getByRole("button", { name: /Create Promotion/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText("Voucher Created")).toBeInTheDocument();
    expect(screen.getByText("AUTUMN-CLINICAL-15")).toBeInTheDocument();
  });

  it("switches to Plant & Facilities tab, displays locations, and adds a new facility", () => {
    renderPage();

    // Switch tab
    const locTab = screen.getByRole("button", {
      name: /Plant & Facilities/i,
    });
    fireEvent.click(locTab);

    // Verify seeded locations
    expect(screen.getByText("Wrangler Drop-Forge Plant & Metallurgical QA Lab")).toBeInTheDocument();
    expect(screen.getByText("Lahore Central Dispatch Hub & Courier Depot")).toBeInTheDocument();
    expect(screen.getByText("London Commercial Representative & Clinical Liaison")).toBeInTheDocument();

    // Add facility
    const addLocBtn = screen.getByRole("button", {
      name: /Add Facility/i,
    });
    fireEvent.click(addLocBtn);

    // Modal opens
    expect(
      screen.getByRole("heading", {
        name: /Add Plant \/ Office Location/i,
      })
    ).toBeInTheDocument();

    // Fill form
    const nameInput = screen.getByPlaceholderText(/e\.g\. Sialkot Drop-Forge/i);
    fireEvent.change(nameInput, { target: { value: "Karachi Port Marine Logistics Center" } });

    const addrInput = screen.getByPlaceholderText(/e\.g\. Industrial Estate/i);
    fireEvent.change(addrInput, { target: { value: "West Wharf Road, Dock Area" } });

    const saveBtn = screen.getByRole("button", { name: /Save Facility/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText("Facility Added")).toBeInTheDocument();
    expect(screen.getByText("Karachi Port Marine Logistics Center")).toBeInTheDocument();
  });

  it("triggers CSV export download for clinical articles", () => {
    renderPage();

    const exportBtn = screen.getByRole("button", {
      name: /Export CSV/i,
    });
    fireEvent.click(exportBtn);

    expect(screen.getByText("Articles Export Generated")).toBeInTheDocument();
  });
});
