/**
 * Data Table Pagination & Record Range Component
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import type { Table } from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  pageSizeOptions?: number[];
  entityLabel?: string;
}

export function DataTablePagination<TData>({
  table,
  pageSizeOptions = [10, 25, 50, 100],
  entityLabel = "records",
}: DataTablePaginationProps<TData>): React.JSX.Element {
  const { pageIndex, pageSize } = table.getState().pagination;
  const totalRows = table.getFilteredRowModel().rows.length;
  const pageCount = table.getPageCount();

  const fromRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const toRow = Math.min((pageIndex + 1) * pageSize, totalRows);

  return (
    <div
      data-testid="admin-table-pagination"
      className="p-3 sm:px-4 bg-white border-t border-[var(--border-subtle,#E9EDEE)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
    >
      {/* 1. Range Information */}
      <div className="text-[var(--color-steel-600)] font-mono">
        Showing <span className="font-semibold text-[var(--color-ink-950)]">{fromRow}</span> to{" "}
        <span className="font-semibold text-[var(--color-ink-950)]">{toRow}</span> of{" "}
        <span className="font-semibold text-[var(--color-ink-950)]">{totalRows}</span>{" "}
        {entityLabel}
      </div>

      {/* 2. Controls Cluster */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Page Size Selector */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="table-page-size"
            className="text-[var(--color-steel-500)] text-xs font-mono hidden md:inline"
          >
            Rows:
          </label>
          <select
            id="table-page-size"
            value={pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            data-testid="table-page-size-select"
            className="px-2 py-1 bg-[var(--color-steel-50)] border border-[var(--color-steel-300)] rounded-xs text-xs font-mono text-[var(--color-ink-950)] cursor-pointer focus:outline-hidden focus:border-[var(--color-petrol-600)]"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>

        {/* Page Counter & Navigation Buttons */}
        <div className="flex items-center gap-1.5 font-mono">
          <span className="text-[var(--color-steel-500)] mr-2">
            Page {totalRows === 0 ? 0 : pageIndex + 1} of {Math.max(1, pageCount)}
          </span>

          <button
            type="button"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label="Go to first page"
            className="p-1 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Go to previous page"
            className="p-1 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Go to next page"
            className="p-1 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
            aria-label="Go to last page"
            className="p-1 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
