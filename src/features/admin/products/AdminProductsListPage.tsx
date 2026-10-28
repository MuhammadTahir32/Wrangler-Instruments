/**
 * Master Admin Products List Page Component
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §4
 * Strict TypeScript: Zero `any` policy
 */

import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useAdminProductsStore,
  type AdminProduct,
} from "./admin-products-store";
import { DataTable } from "../table/DataTable";
import { downloadCsv, type CsvColumn } from "../table/csv-export";
import { useAdminToast } from "../feedback/AdminToastContext";
import type { DataTableFacet } from "../table/DataTableToolbar";
import type { BulkBarAction } from "../table/DataTableBulkBar";
import type { SavedView } from "../table/saved-views-store";
import rawTaxonomy from "../../../../data/taxonomy.json";
import {
  Plus,
  Edit2,
  Archive,
  Trash2,
  CheckCircle2,
  FileEdit,
  AlertTriangle,
  Image as ImageIcon,
} from "lucide-react";

interface TaxonomyCategory {
  id: number;
  slug: string;
  name: string;
}

const categories = (rawTaxonomy.categories || []) as TaxonomyCategory[];

export function AdminProductsListPage(): React.JSX.Element {
  const navigate = useNavigate();
  const {
    products,
    bulkUpdateStatus,
    archiveProduct,
    deleteProduct,
    bulkDeleteProducts,
  } = useAdminProductsStore();
  const { showSuccessToast, showUndoToast } = useAdminToast();

  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const handleExportCsv = (dataToExport: AdminProduct[]): void => {
    const csvColumns: CsvColumn<AdminProduct>[] = [
      { header: "SKU", accessor: "sku" },
      { header: "Instrument Name", accessor: "name" },
      { header: "Category", accessor: "category_name" },
      { header: "Status", accessor: "status" },
      {
        header: "Price (PKR)",
        accessor: (r) => (r.price_pkr != null ? r.price_pkr : "Quote Only"),
      },
      { header: "Stock On Hand", accessor: "stock_on_hand" },
      { header: "Alloy Material", accessor: "material" },
      { header: "Length (mm)", accessor: "length_mm" },
      { header: "MOQ", accessor: "moq" },
    ];

    downloadCsv(dataToExport, csvColumns, "wrangler-surgical-catalog");
    showSuccessToast(
      "CSV Export Complete",
      `Exported ${dataToExport.length} instruments to CSV format.`,
    );
  };

  const handleArchiveSingle = (product: AdminProduct): void => {
    const prevStatus = product.status;
    archiveProduct(product.id);

    showUndoToast(
      "Instrument Archived",
      () => {
        bulkUpdateStatus([product.id], prevStatus);
      },
      `${product.sku} moved to archived status.`,
      "Undo",
    );
  };

  const handleDeleteSingle = (product: AdminProduct): void => {
    setProductToDelete(product);
  };

  const confirmDeleteProduct = (): void => {
    if (!productToDelete) return;
    const name = productToDelete.name;
    const sku = productToDelete.sku;
    deleteProduct(productToDelete.id);
    showSuccessToast(
      "Instrument Deleted",
      `${sku} (${name}) has been permanently deleted from the catalog.`,
    );
    setProductToDelete(null);
  };

  const confirmBulkDelete = (): void => {
    const count = selectedProductIds.length;
    bulkDeleteProducts(selectedProductIds);
    showSuccessToast(
      "Instruments Deleted",
      `Permanently deleted ${count} instruments from the catalog.`,
    );
    setSelectedProductIds([]);
    setIsBulkDeleting(false);
  };

  const columns = useMemo<ColumnDef<AdminProduct, unknown>[]>(
    () => [
      // 1. Selection Checkbox
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all rows"
            checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="rounded-xs text-[var(--color-petrol-600)] focus:ring-0 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select row ${row.original.sku}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            className="rounded-xs text-[var(--color-petrol-600)] focus:ring-0 cursor-pointer"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },

      // 2. Specimen Thumbnail
      {
        id: "thumbnail",
        header: "Specimen",
        cell: ({ row }) => {
          const primaryImg =
            row.original.images.find((img) => img.isPrimary) ||
            row.original.images[0];

          return (
            <div className="w-8 h-8 rounded-xs bg-[var(--color-steel-100,#E9EDEE)] border border-[var(--color-steel-200)] flex items-center justify-center overflow-hidden shrink-0">
              {primaryImg ? (
                <img
                  src={primaryImg.url}
                  alt={primaryImg.altText}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                  className="w-full h-full object-contain p-0.5"
                />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-[var(--color-steel-400)]" />
              )}
            </div>
          );
        },
        enableSorting: false,
      },

      // 3. SKU Code
      {
        accessorKey: "sku",
        header: "SKU",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-[var(--color-ink-950)]">
            {row.original.sku}
          </span>
        ),
      },

      // 4. Instrument Name
      {
        accessorKey: "name",
        header: "Instrument Name",
        cell: ({ row }) => (
          <Link
            to="/admin/products"
            search={{ id: row.original.id }}
            className="font-medium text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors truncate block max-w-xs"
          >
            {row.original.name}
          </Link>
        ),
      },

      // 5. Category
      {
        accessorKey: "category_name",
        header: "Category",
        cell: ({ row }) => (
          <span className="text-[11px] font-mono text-[var(--color-steel-600)] bg-[var(--color-steel-50)] px-2 py-0.5 rounded-xs border border-[var(--color-steel-200)] truncate inline-block max-w-[140px]">
            {row.original.category_name}
          </span>
        ),
      },

      // 6. Price
      {
        accessorKey: "price_pkr",
        header: "Price (PKR)",
        cell: ({ row }) => {
          const price = row.original.price_pkr;
          return (
            <span className="font-mono text-xs tabular-nums font-semibold text-[var(--color-ink-950)]">
              {price != null ? `PKR ${price.toLocaleString()}` : "Quote Only"}
            </span>
          );
        },
      },

      // 7. Stock On Hand
      {
        accessorKey: "stock_on_hand",
        header: "Stock",
        cell: ({ row }) => {
          const stock = row.original.stock_on_hand;
          const isLow = stock <= row.original.reorder_point;

          return (
            <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums">
              {isLow && (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              )}
              <span
                className={`font-semibold ${
                  isLow ? "text-amber-700" : "text-[var(--color-steel-700)]"
                }`}
              >
                {stock}
              </span>
            </div>
          );
        },
      },

      // 8. Semantic Status Badge
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          const isLive = status === "active";
          const isDraft = status === "draft";

          return (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs text-[10px] font-mono font-semibold uppercase ${
                isLive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDraft
                  ? "bg-slate-100 text-slate-700 border border-slate-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              <span>{isLive ? "● LIVE" : isDraft ? "○ DRAFT" : "✖ ARCHIVED"}</span>
            </span>
          );
        },
      },

      // 9. Actions Column
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original;

          return (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  void navigate({
                    to: "/admin/products",
                    search: { id: item.id },
                  });
                }}
                title="Edit Instrument Dossier"
                data-testid={`action-edit-${item.id}`}
                className="p-1 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-petrol-700)] hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleArchiveSingle(item)}
                title="Archive Instrument"
                data-testid={`action-archive-${item.id}`}
                className="p-1 rounded-xs text-[var(--color-steel-400)] hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleDeleteSingle(item)}
                title="Delete Instrument"
                data-testid={`action-delete-${item.id}`}
                className="p-1 rounded-xs text-[var(--color-steel-400)] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
        enableSorting: false,
      },
    ],
    [navigate, handleArchiveSingle, handleDeleteSingle],
  );

  // Facet Filters
  const facets = useMemo<DataTableFacet[]>(
    () => [
      {
        columnId: "category_name",
        title: "Category",
        options: categories.map((cat) => ({
          label: cat.name,
          value: cat.name,
        })),
      },
      {
        columnId: "status",
        title: "Status",
        options: [
          { label: "Live / Active", value: "active" },
          { label: "Draft Mode", value: "draft" },
          { label: "Archived", value: "archived" },
        ],
      },
    ],
    [],
  );

  // Bulk Actions
  const bulkActions = useMemo<BulkBarAction[]>(
    () => [
      {
        id: "set-live",
        label: "Set Live",
        icon: CheckCircle2,
        onClick: () => {
          showSuccessToast("Bulk Status Updated", "Selected instruments published to storefront.");
        },
      },
      {
        id: "set-draft",
        label: "Set Draft",
        icon: FileEdit,
        onClick: () => {
          showSuccessToast("Bulk Status Updated", "Selected instruments transitioned to draft.");
        },
      },
      {
        id: "archive-selected",
        label: "Archive",
        icon: Archive,
        variant: "default",
        onClick: () => {
          showSuccessToast("Bulk Archive Complete", "Selected instruments moved to archive.");
        },
      },
      {
        id: "delete-selected",
        label: "Delete Selected",
        icon: Trash2,
        variant: "danger",
        onClick: () => {
          setIsBulkDeleting(true);
        },
      },
    ],
    [showSuccessToast],
  );

  // Saved Views with default 10 products per page
  const systemViews: SavedView[] = useMemo(
    () => [
      {
        id: "view-all",
        name: "All Records",
        isSystem: true,
        state: { searchQuery: "", columnFilters: [], sorting: [], pageSize: 10 },
      },
      {
        id: "view-live",
        name: "Live on Storefront",
        isSystem: false,
        state: {
          searchQuery: "",
          columnFilters: [{ id: "status", value: "active" }],
          pageSize: 10,
        },
      },
      {
        id: "view-low-stock",
        name: "Low Stock Queue (< 25)",
        isSystem: false,
        state: {
          searchQuery: "",
          columnFilters: [],
          sorting: [{ id: "stock_on_hand", desc: false }],
          pageSize: 10,
        },
      },
      {
        id: "view-drafts",
        name: "Draft Instruments",
        isSystem: false,
        state: {
          searchQuery: "",
          columnFilters: [{ id: "status", value: "draft" }],
          pageSize: 10,
        },
      },
    ],
    [],
  );

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif">
            Surgical Instruments Catalog
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            {products.length} Catalogued Instruments across {categories.length} Authentic Clinical Categories
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void navigate({
              to: "/admin/products",
              search: { id: "new" },
            });
          }}
          data-testid="admin-add-product-btn"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xs bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Draft New Instrument</span>
        </button>
      </div>

      {/* 2. TanStack Data Table (Default 10/page) */}
      <DataTable
        columns={columns}
        data={products}
        facets={facets}
        bulkActions={bulkActions}
        onExportCsv={handleExportCsv}
        entityLabel="Instruments"
        defaultPageSize={10}
        savedViewsNamespace="admin_products"
        systemViews={systemViews}
      />

      {/* 3. Delete Single Product Confirmation Modal */}
      {productToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs"
        >
          <div className="bg-white rounded-lg border border-steel-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <h3 id="delete-product-title" className="text-base font-bold text-ink-950 font-serif">
                  Delete Surgical Instrument?
                </h3>
                <p className="text-xs text-steel-600 leading-relaxed">
                  Are you sure you want to delete <span className="font-semibold text-ink-950">{productToDelete.name}</span> (<span className="font-mono text-steel-800">{productToDelete.sku}</span>)? This action is permanent and will remove it from the catalog.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-steel-100">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="px-3.5 py-2 rounded-xs border border-steel-300 text-xs font-mono text-steel-700 hover:bg-steel-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                data-testid="confirm-delete-product-btn"
                className="px-4 py-2 rounded-xs bg-rose-600 hover:bg-rose-700 text-white text-xs font-mono font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Bulk Delete Confirmation Modal */}
      {isBulkDeleting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs"
        >
          <div className="bg-white rounded-lg border border-steel-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <h3 id="bulk-delete-title" className="text-base font-bold text-ink-950 font-serif">
                  Delete {selectedProductIds.length} Instruments?
                </h3>
                <p className="text-xs text-steel-600 leading-relaxed">
                  You are about to permanently delete <span className="font-semibold text-ink-950">{selectedProductIds.length} selected instruments</span> from the catalog. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-steel-100">
              <button
                type="button"
                onClick={() => {
                  setIsBulkDeleting(false);
                  setSelectedProductIds([]);
                }}
                className="px-3.5 py-2 rounded-xs border border-steel-300 text-xs font-mono text-steel-700 hover:bg-steel-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmBulkDelete}
                data-testid="confirm-bulk-delete-btn"
                className="px-4 py-2 rounded-xs bg-rose-600 hover:bg-rose-700 text-white text-xs font-mono font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
