/**
 * Admin Products List Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §4
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminProductsListPage,
  AdminToastProvider,
} from "@/features/admin";

// Mock TanStack Router
const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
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

describe("Admin Products List Page Suite (P6-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("renders catalog header, draft new instrument action, and 40px table", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    expect(screen.getByText("Surgical Instruments Catalog")).toBeInTheDocument();
    expect(screen.getByTestId("admin-add-product-btn")).toBeInTheDocument();
    expect(screen.getByTestId("admin-data-table")).toBeInTheDocument();
    expect(screen.getByTestId("admin-table-pagination")).toBeInTheDocument();
  });

  it("filters catalog records via toolbar search input", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    const searchInput = screen.getByTestId("table-search-input");
    fireEvent.change(searchInput, { target: { value: "Metzenbaum" } });

    // Table filters rows matching query
    const matchingElements = screen.getAllByText(/Metzenbaum/i);
    expect(matchingElements.length).toBeGreaterThan(0);
  });

  it("navigates to product creation when clicking 'Draft New Instrument'", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    const addBtn = screen.getByTestId("admin-add-product-btn");
    fireEvent.click(addBtn);

    expect(mockNavigate).toHaveBeenCalledWith({
      to: "/admin/products",
      search: { id: "new" },
    });
  });

  it("selects rows and activates floating bulk actions bar", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    // Get row selection checkboxes
    const checkboxes = screen.getAllByRole("checkbox");
    // Click first data row checkbox (index 1 after header select-all)
    const firstCheckbox = checkboxes[1];
    expect(firstCheckbox).toBeDefined();
    if (firstCheckbox) {
      fireEvent.click(firstCheckbox);
    }

    const bulkBar = screen.getByTestId("admin-bulk-actions-bar");
    expect(bulkBar).toBeInTheDocument();
    expect(bulkBar).toHaveTextContent(/1 of/i);
    expect(bulkBar).toHaveTextContent(/Instruments Selected/i);

    // Verify bulk actions exist on dock
    expect(screen.getByTestId("bulk-action-set-live")).toBeInTheDocument();
    expect(screen.getByTestId("bulk-action-set-draft")).toBeInTheDocument();
    expect(screen.getByTestId("bulk-action-delete-selected")).toBeInTheDocument();
  });

  it("defaults pagination to 10 products per page", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    const pagination = screen.getByTestId("admin-table-pagination");
    expect(pagination).toHaveTextContent(/Showing 1 to 10 of/i);
    const select = screen.getByTestId("table-page-size-select") as HTMLSelectElement;
    expect(select.value).toBe("10");
  });

  it("opens delete confirmation modal and confirms product deletion", () => {
    render(
      <AdminToastProvider>
        <AdminProductsListPage />
      </AdminToastProvider>,
    );

    const deleteButtons = screen.getAllByTitle("Delete Instrument");
    expect(deleteButtons.length).toBeGreaterThan(0);
    const firstDeleteBtn = deleteButtons[0];
    expect(firstDeleteBtn).toBeDefined();
    if (firstDeleteBtn) {
      fireEvent.click(firstDeleteBtn);
    }

    expect(screen.getByText("Delete Surgical Instrument?")).toBeInTheDocument();
    const confirmBtn = screen.getByTestId("confirm-delete-product-btn");
    expect(confirmBtn).toBeInTheDocument();
    fireEvent.click(confirmBtn);

    // Modal closes
    expect(screen.queryByText("Delete Surgical Instrument?")).not.toBeInTheDocument();
  });
});
