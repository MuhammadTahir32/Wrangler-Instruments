/**
 * Admin Data Table & Form Kit Components Integration Tests
 * Wrangler Surgical Instruments · P6-02
 * Matches HIFI-ADMIN-SPEC.md §4 & §5
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  DataTable,
  DirtyGuardModal,
  AdminToastProvider,
  useAdminToast,
  FormField,
  AdminInput,
  AdminToggle,
  MultiBadgePicker,
} from "@/features/admin";

interface TestInstrument {
  sku: string;
  name: string;
  category: string;
  stock: number;
}

const mockInstruments: TestInstrument[] = [
  { sku: "WR-101-120", name: "Adson Tissue Forceps", category: "Forceps", stock: 450 },
  { sku: "WR-204-145", name: "Metzenbaum Curved", category: "Scissors", stock: 120 },
  { sku: "WR-305-180", name: "Mayo-Hegar Needle Holder", category: "Needle Holders", stock: 12 },
  { sku: "WR-601-140", name: "SUSI Scalpel Handle", category: "Knives", stock: 0 },
];

const testColumns: ColumnDef<TestInstrument, unknown>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <input
        type="checkbox"
        aria-label="Select all rows"
        checked={table.getIsAllPageRowsSelected()}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        aria-label={`Select row ${row.original.sku}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "sku",
    header: "SKU",
  },
  {
    accessorKey: "name",
    header: "Instrument Name",
  },
  {
    accessorKey: "category",
    header: "Category",
  },
  {
    accessorKey: "stock",
    header: "Stock",
  },
];

describe("Admin Data Table & Form Kits Suite (P6-02)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<DataTable />", () => {
    it("renders table with records, headers, and pagination controls", () => {
      render(
        <DataTable
          columns={testColumns}
          data={mockInstruments}
          entityLabel="Instruments"
        />,
      );

      expect(screen.getByTestId("admin-data-table")).toBeInTheDocument();
      expect(screen.getByText("Adson Tissue Forceps")).toBeInTheDocument();
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("Metzenbaum Curved")).toBeInTheDocument();

      // Pagination
      expect(screen.getByTestId("admin-table-pagination")).toBeInTheDocument();
      expect(screen.getByText(/Showing/i)).toHaveTextContent("Showing 1 to 4 of 4 Instruments");
    });

    it("filters records dynamically via search input", () => {
      render(
        <DataTable
          columns={testColumns}
          data={mockInstruments}
          searchPlaceholder="Search instruments..."
        />,
      );

      const searchInput = screen.getByTestId("table-search-input");
      fireEvent.change(searchInput, { target: { value: "Scissors" } });

      expect(screen.getByText("Metzenbaum Curved")).toBeInTheDocument();
      expect(screen.queryByText("Adson Tissue Forceps")).not.toBeInTheDocument();
      expect(screen.queryByText("Mayo-Hegar Needle Holder")).not.toBeInTheDocument();
    });

    it("activates row selection and displays floating bulk actions bar", () => {
      const handleBulkExport = vi.fn();
      render(
        <DataTable
          columns={testColumns}
          data={mockInstruments}
          onExportCsv={handleBulkExport}
          entityLabel="Instruments"
        />,
      );

      // Select first row
      const firstRowCheckbox = screen.getByRole("checkbox", {
        name: "Select row WR-101-120",
      });
      fireEvent.click(firstRowCheckbox);

      // Bulk actions bar appears
      const bulkBar = screen.getByTestId("admin-bulk-actions-bar");
      expect(bulkBar).toBeInTheDocument();
      expect(bulkBar).toHaveTextContent("1 of 4 Instruments Selected");

      // Click clear selection
      const clearBtn = screen.getByTestId("bulk-action-clear");
      fireEvent.click(clearBtn);

      expect(screen.queryByTestId("admin-bulk-actions-bar")).not.toBeInTheDocument();
    });

    it("toggles column visibility via column dropdown", () => {
      render(
        <DataTable
          columns={testColumns}
          data={mockInstruments}
        />,
      );

      const columnBtn = screen.getByTestId("table-column-visibility-trigger");
      fireEvent.click(columnBtn);

      expect(screen.getByTestId("table-column-visibility-menu")).toBeInTheDocument();

      // Uncheck "category" column
      const categoryCheckbox = screen.getByRole("checkbox", { name: /category/i });
      fireEvent.click(categoryCheckbox);

      // Category header disappears
      expect(screen.queryByText("Category")).not.toBeInTheDocument();
    });
  });

  describe("<DirtyGuardModal />", () => {
    it("renders modal and triggers cancel and discard handlers", () => {
      const handleCancel = vi.fn();
      const handleDiscard = vi.fn();

      const { rerender } = render(
        <DirtyGuardModal
          isOpen={false}
          onCancel={handleCancel}
          onConfirmDiscard={handleDiscard}
        />,
      );

      expect(screen.queryByTestId("dirty-guard-modal")).not.toBeInTheDocument();

      rerender(
        <DirtyGuardModal
          isOpen={true}
          onCancel={handleCancel}
          onConfirmDiscard={handleDiscard}
        />,
      );

      expect(screen.getByTestId("dirty-guard-modal")).toBeInTheDocument();
      expect(screen.getByText("Unsaved Changes Detected")).toBeInTheDocument();

      fireEvent.click(screen.getByTestId("dirty-guard-cancel-btn"));
      expect(handleCancel).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByTestId("dirty-guard-discard-btn"));
      expect(handleDiscard).toHaveBeenCalledTimes(1);
    });
  });

  describe("Toast & Undo Action System", () => {
    function ToastTriggerTest({ onUndoCallback }: { onUndoCallback: () => void }): React.JSX.Element {
      const { showUndoToast } = useAdminToast();
      return (
        <button
          type="button"
          onClick={() =>
            showUndoToast("Instrument Archived", onUndoCallback, "WR-101-120 moved to archive", "Undo")
          }
        >
          Archive Item
        </button>
      );
    }

    it("renders toast with inline undo button and executes undo callback", () => {
      const handleUndo = vi.fn();

      render(
        <AdminToastProvider>
          <ToastTriggerTest onUndoCallback={handleUndo} />
        </AdminToastProvider>,
      );

      const archiveBtn = screen.getByRole("button", { name: "Archive Item" });
      fireEvent.click(archiveBtn);

      expect(screen.getByText("Instrument Archived")).toBeInTheDocument();
      expect(screen.getByText("WR-101-120 moved to archive")).toBeInTheDocument();

      const undoBtn = screen.getByTestId("toast-undo-action");
      expect(undoBtn).toBeInTheDocument();

      fireEvent.click(undoBtn);
      expect(handleUndo).toHaveBeenCalledTimes(1);
    });
  });

  describe("Admin Form Kit Controls", () => {
    it("renders FormField with uppercase label, hint, and error alert", () => {
      const { rerender } = render(
        <FormField label="Instrument SKU" hint="Official DIN identification code">
          <AdminInput placeholder="e.g. WR-101-120" />
        </FormField>,
      );

      expect(screen.getByText("Instrument SKU")).toBeInTheDocument();
      expect(screen.getByText("Official DIN identification code")).toBeInTheDocument();

      // With error
      rerender(
        <FormField
          label="Instrument SKU"
          error="SKU format must start with 'WR-'"
        >
          <AdminInput hasError placeholder="e.g. WR-101-120" />
        </FormField>,
      );

      expect(screen.getByRole("alert")).toHaveTextContent("SKU format must start with 'WR-'");
    });

    it("renders AdminToggle and toggles checked state", () => {
      const handleToggle = vi.fn();

      render(
        <AdminToggle
          checked={false}
          onChange={handleToggle}
          label="Live on Storefront"
        />,
      );

      expect(screen.getByText("Live on Storefront")).toBeInTheDocument();
      const switchBtn = screen.getByRole("switch");
      expect(switchBtn).toHaveAttribute("aria-checked", "false");

      fireEvent.click(switchBtn);
      expect(handleToggle).toHaveBeenCalledWith(true);
    });

    it("renders MultiBadgePicker, adds new tags, and deletes existing tags", () => {
      const handleChange = vi.fn();

      render(
        <MultiBadgePicker
          values={["Cardiovascular", "Orthopedic"]}
          onChange={handleChange}
          suggestions={["Ophthalmic", "Neurosurgery"]}
        />,
      );

      expect(screen.getByText("Cardiovascular")).toBeInTheDocument();
      expect(screen.getByText("Orthopedic")).toBeInTheDocument();

      // Click suggestion
      const ophthalmicBtn = screen.getByRole("button", { name: /Ophthalmic/i });
      fireEvent.click(ophthalmicBtn);

      expect(handleChange).toHaveBeenCalledWith([
        "Cardiovascular",
        "Orthopedic",
        "Ophthalmic",
      ]);

      // Remove tag
      const removeBtn = screen.getByLabelText("Remove tag Cardiovascular");
      fireEvent.click(removeBtn);

      expect(handleChange).toHaveBeenCalledWith(["Orthopedic"]);
    });
  });
});
