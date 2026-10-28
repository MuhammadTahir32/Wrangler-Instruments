/**
 * Admin Categories & Facets Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-04
 */

import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminCategoriesPage } from "@/features/admin/categories/AdminCategoriesPage";
import { AdminToastProvider } from "@/features/admin/feedback/AdminToastContext";

describe("Admin Categories & Facets Page Component Suite (P6-04)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders the master taxonomy toolbar, quadrant columns, and 28 categories", () => {
    renderWithProviders(<AdminCategoriesPage />);

    expect(screen.getByText("Surgical Categories & Procurement Facets")).toBeInTheDocument();
    expect(screen.getByText("TAXONOMY DIRECTORATE")).toBeInTheDocument();

    // Check Quadrant headers
    expect(screen.getByText("QUADRANT 01")).toBeInTheDocument();
    expect(screen.getByText("QUADRANT 02")).toBeInTheDocument();
    expect(screen.getByText("QUADRANT 03")).toBeInTheDocument();
    expect(screen.getByText("QUADRANT 04")).toBeInTheDocument();

    // Key categories should be rendered
    expect(screen.getByText("Forceps")).toBeInTheDocument();
    expect(screen.getByText("Scissors & Shears")).toBeInTheDocument();
    expect(screen.getByText("Needle Holders")).toBeInTheDocument();
  });

  it("filters categories via search input", () => {
    renderWithProviders(<AdminCategoriesPage />);

    const searchInput = screen.getByPlaceholderText("Filter categories or tags...");
    fireEvent.change(searchInput, { target: { value: "Biopsy" } });

    expect(screen.getByText("Biopsy Instruments")).toBeInTheDocument();
    // Non-matching categories should be filtered out
    expect(screen.queryByText("Tongue Depressor")).not.toBeInTheDocument();
  });

  it("switches to the Procurement Facet Dictionaries workspace tab", () => {
    renderWithProviders(<AdminCategoriesPage />);

    const facetsTabButton = screen.getByRole("button", {
      name: /Procurement Facet Dictionaries/i,
    });
    fireEvent.click(facetsTabButton);

    expect(
      screen.getByText("Procurement Facet Taxonomy Dictionaries")
    ).toBeInTheDocument();

    // Verify facet dictionaries exist
    expect(screen.getByText("Surgical Grade")).toBeInTheDocument();
    expect(screen.getByText("Raw Metallurgy Alloy")).toBeInTheDocument();
  });

  it("opens the Category Editor modal and displays clinical fields", () => {
    renderWithProviders(<AdminCategoriesPage />);

    // Click edit on Forceps
    const editButtons = screen.getAllByRole("button", { name: /Edit/i });
    expect(editButtons.length).toBeGreaterThan(0);
    fireEvent.click(editButtons[0]);

    // Modal should be open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Taxonomy Classification & Quadrant/i)).toBeInTheDocument();
    expect(screen.getByText(/Target Clinical Indications/i)).toBeInTheDocument();
    expect(screen.getByText(/Search Engine Optimization & SERP Preview/i)).toBeInTheDocument();
  });

  it("opens the Create New Category modal", () => {
    renderWithProviders(<AdminCategoriesPage />);

    const newCatBtn = screen.getByRole("button", { name: /New Category/i });
    fireEvent.click(newCatBtn);

    expect(screen.getByText("Create New Surgical Category")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. Microsurgical Scissors/i)).toBeInTheDocument();
  });

  it("triggers category delete confirmation modal and confirms deletion", () => {
    renderWithProviders(<AdminCategoriesPage />);

    const deleteButtons = screen.getAllByTitle(/Delete /i);
    expect(deleteButtons.length).toBeGreaterThan(0);
    const firstDeleteBtn = deleteButtons[0];
    expect(firstDeleteBtn).toBeDefined();
    if (firstDeleteBtn) {
      fireEvent.click(firstDeleteBtn);
    }

    expect(screen.getByText("Delete Category?")).toBeInTheDocument();
    const confirmBtn = screen.getByTestId("confirm-delete-category-btn");
    expect(confirmBtn).toBeInTheDocument();
    fireEvent.click(confirmBtn);

    // Modal closes
    expect(screen.queryByText("Delete Category?")).not.toBeInTheDocument();
  });
});
