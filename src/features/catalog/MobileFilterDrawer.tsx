import React, { useEffect, useState } from "react";
import { Filter, SlidersHorizontal, X, RotateCcw } from "lucide-react";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { FacetRail } from "./FacetRail";
import { useNavigate } from "@tanstack/react-router";

export interface MobileFilterDrawerProps {
  search: CatalogSearch;
  facetCounts: CatalogSearchResult["facet_counts"];
  totalCount: number;
}

export function MobileFilterDrawer({
  search,
  facetCounts,
  totalCount,
}: MobileFilterDrawerProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate({ from: "/products" });

  // Count active filters
  const activeCount = Object.entries(search).filter(([key, val]) => {
    if (key === "page" || key === "pageSize" || key === "sort" || key === "view") {
      return false;
    }
    return val !== undefined && val !== "";
  }).length;

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Escape key listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleReset = (): void => {
    void navigate({
      search: () => DEFAULT_CATALOG_SEARCH,
    });
    setIsOpen(false);
  };

  return (
    <>
      {/* 1. Floating Bottom Pill Trigger (Visible on < 1024px) */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Open filters drawer (${activeCount} active)`}
          className="flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--color-ink-950)] text-white font-mono text-xs shadow-xl border border-[var(--color-steel-700)] hover:bg-[var(--color-ink-900)] active:scale-95 transition-all cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[var(--color-petrol-400)]" />
          <span className="font-semibold tracking-wide">Filter Instruments</span>
          {activeCount > 0 && (
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-petrol-600)] text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* 2. Accessible Bottom Sheet Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Surgical Instruments"
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
        >
          {/* Backdrop Scrim */}
          <div
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          />

          {/* Drawer Sheet Container */}
          <div className="relative z-10 w-full max-h-[85vh] flex flex-col bg-white rounded-t-xl shadow-2xl border-t border-[var(--color-steel-200)] animate-in slide-in-from-bottom duration-250">
            {/* Sheet Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[var(--color-steel-300)]" />
            </div>

            {/* Sheet Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-steel-200)]">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[var(--color-petrol-700)]" />
                <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
                  Filter Catalog
                </h3>
                {activeCount > 0 && (
                  <span className="text-xs font-mono text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 rounded-full border border-[var(--color-petrol-200)]">
                    {activeCount} applied
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close filters"
                className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sheet Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <FacetRail
                search={search}
                facetCounts={facetCounts}
                totalCount={totalCount}
                className="border-0 shadow-none p-0"
              />
            </div>

            {/* Sheet Action Footer */}
            <div className="border-t border-[var(--color-steel-200)] p-4 bg-[var(--color-steel-50)] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2.5 px-4 rounded text-xs font-mono font-bold bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] active:scale-98 transition-all text-center shadow-xs cursor-pointer"
              >
                Show {totalCount} Instruments
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
