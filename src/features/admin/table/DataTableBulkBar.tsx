/**
 * Floating Bulk Actions Bar Component
 * Wrangler Surgical Instruments · P6-02
 * Matches HIFI-ADMIN-SPEC.md §4.3
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Download, X, CheckSquare } from "lucide-react";

export interface BulkBarAction {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  variant?: "default" | "danger";
}

export interface DataTableBulkBarProps {
  selectedCount: number;
  totalCount: number;
  onClearSelection: () => void;
  onExportSelectedCsv?: () => void;
  actions?: BulkBarAction[];
  entityLabel?: string;
}

export function DataTableBulkBar({
  selectedCount,
  totalCount,
  onClearSelection,
  onExportSelectedCsv,
  actions = [],
  entityLabel = "Records",
}: DataTableBulkBarProps): React.JSX.Element | null {
  if (selectedCount === 0) return null;

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Bulk actions toolbar"
      data-testid="admin-bulk-actions-bar"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--surface-inverse,#0A1214)] text-white px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg border border-[#1A262A] shadow-2xl flex items-center justify-between gap-4 sm:gap-6 max-w-[95vw] w-auto animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      {/* 1. Selection Count Counter */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-6 h-6 rounded-xs bg-[var(--color-petrol-700)] text-white flex items-center justify-center">
          <CheckSquare className="w-3.5 h-3.5" />
        </div>
        <div className="text-xs font-mono">
          <span className="font-bold text-[var(--color-tungsten-400,#E5C269)]">
            {selectedCount}
          </span>
          <span className="text-[var(--color-steel-400,#839396)]">
            {" "}
            of {totalCount} {entityLabel} Selected
          </span>
        </div>
      </div>

      {/* 2. Bulk Actions Row */}
      <div className="flex items-center gap-2 shrink-0">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              data-testid={`bulk-action-${act.id}`}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-medium transition-colors cursor-pointer ${
                act.variant === "danger"
                  ? "bg-red-950/60 text-red-300 hover:bg-red-900 border border-red-800"
                  : "bg-[#142024] text-[var(--color-steel-200)] hover:bg-[var(--color-petrol-800)] hover:text-white border border-[#223338]"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{act.label}</span>
            </button>
          );
        })}

        {onExportSelectedCsv && (
          <button
            type="button"
            onClick={onExportSelectedCsv}
            data-testid="bulk-action-export-csv"
            title="Export selected items to CSV"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-medium bg-[#142024] text-[var(--color-steel-200)] hover:bg-[var(--color-petrol-800)] hover:text-white border border-[#223338] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--color-tungsten-400)] shrink-0" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        )}

        {/* Clear Selection */}
        <button
          type="button"
          onClick={onClearSelection}
          data-testid="bulk-action-clear"
          aria-label="Deselect all rows"
          title="Deselect All"
          className="p-1.5 rounded-xs text-[var(--color-steel-400)] hover:text-white hover:bg-[#1A262A] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
