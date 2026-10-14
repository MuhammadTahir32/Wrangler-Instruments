/**
 * Master Admin Data Table Component
 * Wrangler Surgical Instruments · P6-02
 * Matches HIFI-ADMIN-SPEC.md §4.1 - §4.3
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type VisibilityState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { DataTableToolbar, type DataTableFacet } from "./DataTableToolbar";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableBulkBar, type BulkBarAction } from "./DataTableBulkBar";
import { useTableUrlState } from "./useTableUrlState";
import { useSavedViews, type SavedView } from "./saved-views-store";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  facets?: DataTableFacet[];
  bulkActions?: BulkBarAction[];
  onExportCsv?: (data: TData[]) => void;
  entityLabel?: string;
  isLoading?: boolean;
  emptyMessage?: string;
  defaultPageSize?: number;
  syncWithUrl?: boolean;
  savedViewsNamespace?: string;
  systemViews?: SavedView[];
  className?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder,
  facets = [],
  bulkActions = [],
  onExportCsv,
  entityLabel = "Instruments",
  isLoading = false,
  emptyMessage = "No matching records found",
  defaultPageSize = 25,
  syncWithUrl = false,
  savedViewsNamespace,
  systemViews = [],
  className = "",
}: DataTableProps<TData, TValue>): React.JSX.Element {
  const urlState = useTableUrlState({
    defaultPageSize,
    syncWithUrl,
  });

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  // Saved Views Integration
  const savedViews = useSavedViews(
    savedViewsNamespace || "generic_table",
    systemViews,
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      pagination: urlState.pagination,
      sorting: urlState.sorting,
      globalFilter: urlState.globalFilter,
      columnFilters: urlState.columnFilters,
      columnVisibility,
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: urlState.setPagination,
    onSortingChange: urlState.setSorting,
    onGlobalFilterChange: urlState.setGlobalFilter,
    onColumnFiltersChange: urlState.setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedCount = selectedRows.length;
  const totalCount = table.getFilteredRowModel().rows.length;

  const handleExportAll = (): void => {
    if (onExportCsv) {
      const filteredData = table
        .getFilteredRowModel()
        .rows.map((row) => row.original);
      onExportCsv(filteredData);
    }
  };

  const handleExportSelected = (): void => {
    if (onExportCsv && selectedCount > 0) {
      const selectedData = selectedRows.map((row) => row.original);
      onExportCsv(selectedData);
    }
  };

  const handleSavedViewSelect = (viewId: string): void => {
    savedViews.selectView(viewId);
    const view = savedViews.views.find((v) => v.id === viewId);
    if (view) {
      urlState.setGlobalFilter(view.state.searchQuery || "");
      urlState.setSorting(view.state.sorting || []);
      if (view.state.pageSize) {
        table.setPageSize(view.state.pageSize);
      }
    }
  };

  const handleCreateSavedView = (name: string): void => {
    savedViews.createSavedView(name, {
      searchQuery: urlState.globalFilter,
      sorting: urlState.sorting,
      pageSize: urlState.pagination.pageSize,
    });
  };

  return (
    <div
      data-testid="admin-data-table-container"
      className={`bg-white rounded-md border border-[var(--color-steel-200,#D6DDDF)] shadow-xs flex flex-col overflow-hidden relative ${className}`}
    >
      {/* 1. Header Toolbar */}
      <DataTableToolbar
        table={table}
        searchPlaceholder={searchPlaceholder}
        facets={facets}
        onExportCsv={onExportCsv ? handleExportAll : undefined}
        savedViews={savedViewsNamespace ? savedViews.views : []}
        activeViewId={savedViews.activeViewId}
        onSelectSavedView={handleSavedViewSelect}
        onCreateSavedView={savedViewsNamespace ? handleCreateSavedView : undefined}
        onResetFilters={urlState.resetToDefaults}
      />

      {/* 2. Scrollable Table Canvas */}
      <div className="overflow-x-auto relative">
        <table
          data-testid="admin-data-table"
          aria-label="Administrative records data table"
          className="w-full text-left border-collapse"
        >
          {/* Sticky Table Header */}
          <thead className="bg-[var(--canvas,#F5F7F7)] border-b border-[var(--border-subtle,#E9EDEE)] sticky top-0 z-10 select-none">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="h-10">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const isSorted = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      colSpan={header.colSpan}
                      className="px-3.5 py-2 text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-600,#6B7E82)] font-semibold border-r last:border-r-0 border-[var(--border-subtle,#E9EDEE)] whitespace-nowrap"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={`flex items-center gap-1.5 ${
                            canSort ? "cursor-pointer hover:text-[var(--color-ink-950)]" : ""
                          }`}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </span>

                          {canSort && (
                            <span className="shrink-0 text-[var(--color-steel-400)]">
                              {isSorted === "asc" ? (
                                <ArrowUp className="w-3 h-3 text-[var(--color-petrol-700)]" />
                              ) : isSorted === "desc" ? (
                                <ArrowDown className="w-3 h-3 text-[var(--color-petrol-700)]" />
                              ) : (
                                <ArrowUpDown className="w-2.5 h-2.5 opacity-40 hover:opacity-100" />
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          {/* Table Body (Zebra rows, 40px compact density h-10) */}
          <tbody className="divide-y divide-[var(--border-subtle,#E9EDEE)] text-xs">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="h-10 bg-white animate-pulse">
                  {columns.map((_, colIdx) => (
                    <td key={`skel-cell-${colIdx}`} className="px-3.5 py-2">
                      <div className="h-4 bg-[var(--color-steel-100,#E9EDEE)] rounded-xs w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              // Empty State
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-32 text-center text-xs text-[var(--color-steel-500)] font-mono"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              // Render Data Rows
              table.getRowModel().rows.map((row, index) => {
                const isSelected = row.getIsSelected();
                // Alternating zebra striping: white & #FAFBFB
                const zebraBg = index % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                return (
                  <tr
                    key={row.id}
                    data-state={isSelected ? "selected" : undefined}
                    className={`h-10 transition-colors ${
                      isSelected
                        ? "bg-[var(--color-petrol-50,#EBF4F6)]"
                        : `${zebraBg} hover:bg-[#F0F5F6]`
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-3.5 py-2 border-r last:border-r-0 border-[var(--border-subtle,#E9EDEE)] text-[var(--color-ink-950)] whitespace-nowrap"
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Pagination Controls */}
      <DataTablePagination table={table} entityLabel={entityLabel} />

      {/* 4. Floating Bulk Actions Dock */}
      <DataTableBulkBar
        selectedCount={selectedCount}
        totalCount={totalCount}
        onClearSelection={() => table.resetRowSelection()}
        onExportSelectedCsv={onExportCsv ? handleExportSelected : undefined}
        actions={bulkActions}
        entityLabel={entityLabel}
      />
    </div>
  );
}
