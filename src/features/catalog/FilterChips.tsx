import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { X, RotateCcw } from "lucide-react";
import type { CatalogSearch } from "@/lib/search-params";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { getCategoryBySlug } from "@/lib/catalog";

export interface FilterChipsProps {
  search: CatalogSearch;
  totalCount: number;
}

interface ActiveFilterItem {
  id: string;
  key: keyof CatalogSearch;
  label: string;
  value: string;
}

export function FilterChips({ search, totalCount }: FilterChipsProps): React.JSX.Element | null {
  const navigate = useNavigate({ from: "/products" });

  const activeFilters: ActiveFilterItem[] = [];

  if (search.q) {
    activeFilters.push({
      id: "filter-q",
      key: "q",
      label: "Keyword",
      value: `"${search.q}"`,
    });
  }

  if (search.category) {
    const cat = getCategoryBySlug(search.category);
    activeFilters.push({
      id: "filter-category",
      key: "category",
      label: "Category",
      value: cat ? cat.name : search.category.replace(/-/g, " "),
    });
  }

  if (search.specialty) {
    activeFilters.push({
      id: "filter-specialty",
      key: "specialty",
      label: "Specialty",
      value: search.specialty,
    });
  }

  if (search.family) {
    activeFilters.push({
      id: "filter-family",
      key: "family",
      label: "Family",
      value: search.family,
    });
  }

  if (search.profile) {
    activeFilters.push({
      id: "filter-profile",
      key: "profile",
      label: "Profile",
      value: search.profile,
    });
  }

  if (search.tip) {
    activeFilters.push({
      id: "filter-tip",
      key: "tip",
      label: "Tip Config",
      value: search.tip,
    });
  }

  if (search.material) {
    activeFilters.push({
      id: "filter-material",
      key: "material",
      label: "Metallurgy",
      value: search.material,
    });
  }

  if (search.grade) {
    activeFilters.push({
      id: "filter-grade",
      key: "grade",
      label: "Grade",
      value: search.grade.replace(/_/g, " "),
    });
  }

  if (search.sterility) {
    activeFilters.push({
      id: "filter-sterility",
      key: "sterility",
      label: "Sterility",
      value: search.sterility.replace(/_/g, " "),
    });
  }

  if (search.regulatory) {
    activeFilters.push({
      id: "filter-regulatory",
      key: "regulatory",
      label: "Regulatory",
      value: search.regulatory,
    });
  }

  if (search.channel && search.channel !== "all") {
    activeFilters.push({
      id: "filter-channel",
      key: "channel",
      label: "Channel",
      value: search.channel === "cod" ? "COD Domestic (PKR)" : "Wholesale RFQ",
    });
  }

  if (search.length_min || search.length_max) {
    activeFilters.push({
      id: "filter-length",
      key: "length_min",
      label: "Length",
      value: `${search.length_min ?? 80}–${search.length_max ?? 360} mm`,
    });
  }

  if (activeFilters.length === 0) {
    return null;
  }

  const handleRemoveFilter = (filter: ActiveFilterItem): void => {
    void navigate({
      search: (prev) => {
        const next = { ...prev, page: 1 };
        if (filter.id === "filter-length") {
          delete next.length_min;
          delete next.length_max;
        } else {
          delete next[filter.key];
        }
        return next;
      },
    });
  };

  const handleClearAll = (): void => {
    void navigate({
      search: () => DEFAULT_CATALOG_SEARCH,
    });
  };

  return (
    <div
      role="region"
      aria-label="Active Filters"
      className="mb-6 flex flex-wrap items-center gap-2 p-3 bg-white rounded-sm border border-[var(--color-steel-200)] shadow-2xs"
    >
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-500)] mr-1">
        Active Filters ({activeFilters.length}):
      </span>

      {activeFilters.map((filter) => (
        <span
          key={filter.id}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] text-xs font-mono text-[var(--color-petrol-800)] animate-in fade-in duration-150"
        >
          <span className="text-[var(--color-steel-500)] font-sans text-[11px] font-normal">
            {filter.label}:
          </span>
          <span className="font-semibold capitalize">{filter.value}</span>
          <button
            type="button"
            onClick={() => handleRemoveFilter(filter)}
            aria-label={`Remove ${filter.label} filter ${filter.value}`}
            className="p-0.5 rounded-full hover:bg-[var(--color-petrol-200)] text-[var(--color-petrol-700)] transition-colors focus-visible outline-none cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={handleClearAll}
        className="inline-flex items-center gap-1 text-xs font-mono text-[var(--color-steel-600)] hover:text-[var(--color-petrol-700)] hover:underline ml-auto pl-2 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Clear All ({totalCount} results)</span>
      </button>
    </div>
  );
}
