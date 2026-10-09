/**
 * Procurement Facet Dictionaries Matrix Editor
 * Wrangler Surgical Instruments · P6-04
 * Matches HIFI-ADMIN-SPEC.md §3 & TAXONOMY-AND-FACETS.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  SlidersHorizontal,
  Plus,
  AlertTriangle,
  Tag,
} from "lucide-react";
import type { FacetDefinition } from "./admin-categories-store";

export interface FacetMatrixPanelProps {
  facets: FacetDefinition[];
  productCountsByFacet: Record<string, Record<string, number>>;
  onAddFacetValue: (facetKey: string, newValue: string) => void;
  onRemoveFacetValue: (facetKey: string, valueToRemove: string) => void;
  onReorderFacetValue: (
    facetKey: string,
    fromIndex: number,
    toIndex: number
  ) => void;
}

export function FacetMatrixPanel({
  facets,
  productCountsByFacet,
  onAddFacetValue,
  onRemoveFacetValue,
  onReorderFacetValue,
}: FacetMatrixPanelProps): React.JSX.Element {
  const [newValues, setNewValues] = useState<Record<string, string>>({});
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    facetKey: string;
    value: string;
    count: number;
  } | null>(null);

  const handleInputChange = (key: string, val: string): void => {
    setNewValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddValue = (key: string): void => {
    const val = newValues[key]?.trim();
    if (!val) return;
    onAddFacetValue(key, val);
    setNewValues((prev) => ({ ...prev, [key]: "" }));
  };

  const handleAttemptDelete = (facetKey: string, val: string): void => {
    const count = productCountsByFacet[facetKey]?.[val] || 0;
    if (count > 0) {
      setDeleteConfirmation({ facetKey, value: val, count });
    } else {
      onRemoveFacetValue(facetKey, val);
    }
  };

  const confirmDelete = (): void => {
    if (deleteConfirmation) {
      onRemoveFacetValue(deleteConfirmation.facetKey, deleteConfirmation.value);
      setDeleteConfirmation(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Information Header Banner */}
      <div className="p-4 bg-white border border-[var(--color-steel-200)] rounded-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] border border-[var(--color-petrol-200)] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
              Procurement Facet Taxonomy Dictionaries
            </h3>
            <p className="text-xs text-[var(--color-steel-600)]">
              Manage the 11 clinical attribute filters that power the faceted search rail on the storefront catalog.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-200)] font-semibold">
            {facets.length} Facet Dictionaries Active
          </span>
        </div>
      </div>

      {/* Facet Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {facets.map((facet) => {
          const valCounts = productCountsByFacet[facet.key] || {};
          const inputValue = newValues[facet.key] || "";

          return (
            <div
              key={facet.key}
              className="bg-white border border-[var(--color-steel-200)] rounded-xs flex flex-col justify-between shadow-xs"
            >
              <div className="p-4 border-b border-[var(--color-steel-100)] bg-[var(--color-steel-50)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    <h4 className="text-xs font-bold text-[var(--color-ink-950)]">
                      {facet.label}
                    </h4>
                    <span className="font-mono text-[10px] text-[var(--color-steel-500)] bg-[var(--color-steel-200)] px-1.5 py-0.5 rounded">
                      key: {facet.key}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[var(--color-steel-600)]">
                    {facet.values.length} options
                  </span>
                </div>
                <p className="text-[11px] text-[var(--color-steel-600)] mt-1">
                  {facet.description}
                </p>
              </div>

              {/* Values Chips Matrix */}
              <div className="p-4 flex-1">
                <div className="flex flex-wrap gap-2">
                  {facet.values.map((val, idx) => {
                    const count = valCounts[val] || 0;
                    return (
                      <span
                        key={val}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-950)] hover:border-[var(--color-petrol-500)] transition-colors group"
                      >
                        <span className="font-medium">{val}</span>
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                            count > 0
                              ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-semibold"
                              : "bg-[var(--color-steel-200)] text-[var(--color-steel-600)]"
                          }`}
                        >
                          {count}
                        </span>

                        {/* Reorder / Delete Actions */}
                        <div className="flex items-center gap-0.5 ml-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                onReorderFacetValue(facet.key, idx, idx - 1)
                              }
                              className="text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)]"
                              title="Shift left"
                            >
                              ‹
                            </button>
                          )}
                          {idx < facet.values.length - 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                onReorderFacetValue(facet.key, idx, idx + 1)
                              }
                              className="text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)]"
                              title="Shift right"
                            >
                              ›
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleAttemptDelete(facet.key, val)}
                            className="text-[var(--color-steel-400)] hover:text-red-700 ml-0.5"
                            title="Remove value"
                            aria-label={`Remove ${val}`}
                          >
                            ×
                          </button>
                        </div>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Add New Value Inline Input Bar */}
              <div className="p-3 border-t border-[var(--color-steel-100)] bg-[var(--color-steel-50)] flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => handleInputChange(facet.key, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddValue(facet.key);
                    }
                  }}
                  placeholder={`Add new ${facet.label.toLowerCase()} value...`}
                  className="flex-1 h-8 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddValue(facet.key)}
                  className="px-3 h-8 rounded-xs text-xs font-mono font-semibold bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safe Delete Safeguard Dialog */}
      {deleteConfirmation && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs"
        >
          <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-700">
              <div className="w-10 h-10 rounded-xs bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
                  Active Instruments Reference This Tag
                </h3>
                <p className="text-xs text-[var(--color-steel-600)]">
                  Safety Protocol Warning
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--color-steel-700)] leading-relaxed">
              The facet option{" "}
              <strong className="text-[var(--color-ink-950)] font-mono">
                &ldquo;{deleteConfirmation.value}&rdquo;
              </strong>{" "}
              is currently assigned to{" "}
              <strong className="text-[var(--color-petrol-800)] font-mono">
                {deleteConfirmation.count} surgical instruments
              </strong>{" "}
              in the catalog. Removing it will clear this attribute filter from active buyer searches.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)]"
              >
                Keep Value
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xs text-xs font-semibold bg-red-700 hover:bg-red-800 text-white shadow-xs"
              >
                Confirm Removal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
