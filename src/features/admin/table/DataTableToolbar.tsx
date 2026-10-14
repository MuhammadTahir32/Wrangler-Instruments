/**
 * Data Table Toolbar Component
 * Wrangler Surgical Instruments · P6-02
 * Matches HIFI-ADMIN-SPEC.md §4
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useRef, useEffect } from "react";
import type { Table } from "@tanstack/react-table";
import {
  Search,
  X,
  SlidersHorizontal,
  Download,
  RotateCcw,
  Bookmark,
  Check,
} from "lucide-react";
import type { SavedView } from "./saved-views-store";

export interface DataTableFacet {
  columnId: string;
  title: string;
  options: Array<{ label: string; value: string }>;
}

export interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  searchPlaceholder?: string;
  facets?: DataTableFacet[];
  onExportCsv?: () => void;
  savedViews?: SavedView[];
  activeViewId?: string;
  onSelectSavedView?: (viewId: string) => void;
  onCreateSavedView?: (name: string) => void;
  onResetFilters?: () => void;
}

export function DataTableToolbar<TData>({
  table,
  searchPlaceholder = "Filter records by name, SKU or code...",
  facets = [],
  onExportCsv,
  savedViews = [],
  activeViewId,
  onSelectSavedView,
  onCreateSavedView,
  onResetFilters,
}: DataTableToolbarProps<TData>): React.JSX.Element {
  const globalFilter = (table.getState().globalFilter as string) || "";
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);
  const [isSavedViewsOpen, setIsSavedViewsOpen] = useState(false);
  const [newViewName, setNewViewName] = useState("");
  const [isCreatingView, setIsCreatingView] = useState(false);

  const columnDropdownRef = useRef<HTMLDivElement>(null);
  const savedViewsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent): void => {
      if (
        columnDropdownRef.current &&
        !columnDropdownRef.current.contains(e.target as Node)
      ) {
        setIsColumnDropdownOpen(false);
      }
      if (
        savedViewsRef.current &&
        !savedViewsRef.current.contains(e.target as Node)
      ) {
        setIsSavedViewsOpen(false);
        setIsCreatingView(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const isFiltered =
    Boolean(globalFilter) || table.getState().columnFilters.length > 0;

  const handleReset = (): void => {
    table.setGlobalFilter("");
    table.resetColumnFilters();
    onResetFilters?.();
  };

  const handleCreateViewSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (newViewName.trim() && onCreateSavedView) {
      onCreateSavedView(newViewName.trim());
      setNewViewName("");
      setIsCreatingView(false);
      setIsSavedViewsOpen(false);
    }
  };

  return (
    <div
      data-testid="admin-table-toolbar"
      className="p-3 sm:px-4 bg-white border-b border-[var(--border-subtle,#E9EDEE)] flex flex-wrap items-center justify-between gap-3 text-xs"
    >
      {/* 1. Left Cluster: Search Input & Facet Selectors */}
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-[var(--color-steel-400)] absolute left-2.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={globalFilter}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            data-testid="table-search-input"
            className="w-full pl-8 pr-7 py-1.5 rounded-xs border border-[var(--color-steel-300,#D6DDDF)] bg-[var(--color-steel-50,#F5F7F7)] text-xs text-[var(--color-ink-950)] placeholder-[var(--color-steel-400)] focus:bg-white focus:border-[var(--color-petrol-600)] focus:outline-hidden transition-all font-sans"
          />
          {globalFilter && (
            <button
              type="button"
              onClick={() => table.setGlobalFilter("")}
              className="p-1 text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] absolute right-1.5 top-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Facet Dropdowns */}
        {facets.map((facet) => {
          const column = table.getColumn(facet.columnId);
          if (!column) return null;
          const filterValue = (column.getFilterValue() as string) || "";

          return (
            <select
              key={facet.columnId}
              value={filterValue}
              onChange={(e) => column.setFilterValue(e.target.value || undefined)}
              aria-label={`Filter by ${facet.title}`}
              data-testid={`facet-filter-${facet.columnId}`}
              className={`px-2.5 py-1.5 rounded-xs border text-xs font-mono cursor-pointer focus:outline-hidden ${
                filterValue
                  ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-300)] font-semibold"
                  : "bg-white text-[var(--color-steel-700)] border-[var(--color-steel-300)]"
              }`}
            >
              <option value="">{facet.title}: All</option>
              {facet.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          );
        })}

        {/* Reset Filter Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            data-testid="table-reset-filters"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xs text-[var(--color-steel-600)] hover:text-red-600 hover:bg-red-50 border border-transparent transition-colors cursor-pointer font-mono"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* 2. Right Cluster: Saved Views, Columns Dropdown, CSV Export */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Saved Views Dropdown */}
        {savedViews.length > 0 && (
          <div ref={savedViewsRef} className="relative">
            <button
              type="button"
              onClick={() => setIsSavedViewsOpen((prev) => !prev)}
              data-testid="table-saved-views-trigger"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer font-mono"
            >
              <Bookmark className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>
                View:{" "}
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {savedViews.find((v) => v.id === activeViewId)?.name || "Default"}
                </span>
              </span>
            </button>

            {isSavedViewsOpen && (
              <div
                data-testid="table-saved-views-menu"
                className="absolute right-0 mt-1.5 w-56 bg-white border border-[var(--color-steel-200)] rounded-xs shadow-lg z-30 p-1.5 space-y-1 font-mono text-xs"
              >
                <div className="px-2 py-1 text-[10px] uppercase text-[var(--color-steel-400)] font-semibold">
                  Saved Views
                </div>

                {savedViews.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => {
                      onSelectSavedView?.(view.id);
                      setIsSavedViewsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-xs text-left cursor-pointer transition-colors ${
                      view.id === activeViewId
                        ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-semibold"
                        : "text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)]"
                    }`}
                  >
                    <span className="truncate">{view.name}</span>
                    {view.id === activeViewId && (
                      <Check className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    )}
                  </button>
                ))}

                {onCreateSavedView && (
                  <div className="pt-1 border-t border-[var(--color-steel-100)]">
                    {!isCreatingView ? (
                      <button
                        type="button"
                        onClick={() => setIsCreatingView(true)}
                        className="w-full text-left px-2 py-1.5 text-[11px] text-[var(--color-petrol-700)] hover:underline cursor-pointer"
                      >
                        + Save current filters as view
                      </button>
                    ) : (
                      <form onSubmit={handleCreateViewSubmit} className="p-1 space-y-1.5">
                        <input
                          type="text"
                          value={newViewName}
                          onChange={(e) => setNewViewName(e.target.value)}
                          placeholder="View name..."
                          autoFocus
                          className="w-full px-2 py-1 border border-[var(--color-steel-300)] rounded-xs text-xs font-sans"
                        />
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setIsCreatingView(false)}
                            className="px-2 py-0.5 rounded text-[10px] text-[var(--color-steel-600)]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-2 py-0.5 rounded text-[10px] bg-[var(--color-petrol-600)] text-white font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Column Visibility Selector (⚙️ Columns) */}
        <div ref={columnDropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setIsColumnDropdownOpen((prev) => !prev)}
            data-testid="table-column-visibility-trigger"
            aria-label="Toggle column visibility"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer font-mono"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
            <span>Columns</span>
          </button>

          {isColumnDropdownOpen && (
            <div
              data-testid="table-column-visibility-menu"
              className="absolute right-0 mt-1.5 w-48 bg-white border border-[var(--color-steel-200)] rounded-xs shadow-lg z-30 p-2 space-y-1 font-mono text-xs max-h-64 overflow-y-auto"
            >
              <div className="px-1 py-0.5 text-[10px] uppercase text-[var(--color-steel-400)] font-semibold border-b border-[var(--color-steel-100)] pb-1 mb-1">
                Toggle Columns
              </div>

              {table
                .getAllLeafColumns()
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => {
                  return (
                    <label
                      key={column.id}
                      className="flex items-center gap-2 px-1.5 py-1 rounded-xs hover:bg-[var(--color-steel-50)] cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={column.getIsVisible()}
                        onChange={column.getToggleVisibilityHandler()}
                        className="rounded-xs text-[var(--color-petrol-600)] focus:ring-0 cursor-pointer"
                      />
                      <span className="capitalize truncate text-[var(--color-ink-950)]">
                        {column.id.replace(/_/g, " ")}
                      </span>
                    </label>
                  );
                })}
            </div>
          )}
        </div>

        {/* CSV Export Button */}
        {onExportCsv && (
          <button
            type="button"
            onClick={onExportCsv}
            data-testid="table-export-csv-btn"
            title="Export all filtered records to CSV"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer font-mono"
          >
            <Download className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
            <span className="hidden sm:inline">Export</span>
          </button>
        )}
      </div>
    </div>
  );
}
