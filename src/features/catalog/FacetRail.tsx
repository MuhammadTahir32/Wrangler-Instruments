import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronUp,
  Filter,
  Check,
  RotateCcw,
} from "lucide-react";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { getAllTaxonomyCategories } from "@/lib/catalog";

export interface FacetRailProps {
  search: CatalogSearch;
  facetCounts: CatalogSearchResult["facet_counts"];
  totalCount: number;
  className?: string;
}

interface FacetGroupConfig {
  id: string;
  title: string;
  countKey: string;
  searchKey: keyof CatalogSearch;
  options: { label: string; value: string }[];
}

export function FacetRail({
  search,
  facetCounts,
  totalCount,
  className = "",
}: FacetRailProps): React.JSX.Element {
  const navigate = useNavigate({ from: "/products" });
  const allCategories = getAllTaxonomyCategories();

  // Manage open accordion state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    channel: true,
    specialty: true,
    grade: false,
    profile: false,
    tip: false,
    material: false,
    sterility: false,
    regulatory: false,
    length: false,
  });

  const toggleSection = (id: string): void => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleFilter = (key: keyof CatalogSearch, value: string): void => {
    void navigate({
      search: (prev) => {
        const next = { ...prev, page: 1 };
        const currentValue = prev[key];

        if (currentValue === value) {
          delete next[key];
        } else {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (next as any)[key] = value;
        }
        return next;
      },
    });
  };

  const handleLengthBracket = (min?: number, max?: number): void => {
    void navigate({
      search: (prev) => {
        const next = { ...prev, page: 1 };
        if (prev.length_min === min && prev.length_max === max) {
          delete next.length_min;
          delete next.length_max;
        } else {
          next.length_min = min;
          next.length_max = max;
        }
        return next;
      },
    });
  };

  const handleResetAll = (): void => {
    void navigate({
      search: () => DEFAULT_CATALOG_SEARCH,
    });
  };

  // Facet groups configurations
  const facetGroups: FacetGroupConfig[] = [
    {
      id: "channel",
      title: "11 / Procurement Channel",
      countKey: "channel",
      searchKey: "channel",
      options: [
        { label: "Domestic COD (Pakistan)", value: "cod" },
        { label: "Wholesale Export RFQ", value: "rfq" },
      ],
    },
    {
      id: "specialty",
      title: "02 / Clinical Specialty",
      countKey: "specialty",
      searchKey: "specialty",
      options: [
        { label: "General Surgery", value: "General Surgery" },
        { label: "Plastic & Reconstructive", value: "Plastic" },
        { label: "Cardiovascular & Thoracic", value: "Thoracic" },
        { label: "Orthopedic & Spine", value: "Orthopedic" },
        { label: "ENT & Otolaryngology", value: "ENT" },
        { label: "Neurosurgery & Electrosurgery", value: "Neurosurgery" },
        { label: "Oral & Maxillofacial", value: "Oral" },
      ],
    },
    {
      id: "grade",
      title: "08 / Clinical Grade",
      countKey: "clinical_grade",
      searchKey: "grade",
      options: [
        { label: "Operating Room (OR Grade)", value: "operating_room" },
        { label: "Standard Surgical Ward", value: "ward_clinic" },
        { label: "Student / Training", value: "student_training" },
      ],
    },
    {
      id: "profile",
      title: "05 / Profile & Curvature",
      countKey: "profile",
      searchKey: "profile",
      options: [
        { label: "Straight", value: "Straight" },
        { label: "Curved", value: "Curved" },
        { label: "Bayonet", value: "Bayonet" },
        { label: "Self-Retaining Ratchet", value: "Self-Retaining" },
      ],
    },
    {
      id: "tip",
      title: "06 / Tip Configuration",
      countKey: "tip",
      searchKey: "tip",
      options: [
        { label: "1x2 Delicate Teeth", value: "1x2 Teeth" },
        { label: "Blunt / Blunt", value: "Blunt" },
        { label: "TC Gold Grip Inserts", value: "TC Gold" },
        { label: "Sharp / Blunt", value: "Sharp" },
        { label: "Serrated Atraumatic", value: "Serrated" },
      ],
    },
    {
      id: "material",
      title: "07 / Metallurgy & Alloy",
      countKey: "material",
      searchKey: "material",
      options: [
        { label: "German Stainless AISI 420/440", value: "German Stainless" },
        { label: "Japanese Stainless Steel", value: "Japanese Stainless" },
        { label: "Cantabra TiAlN Coated", value: "Cantabra" },
        { label: "Titanium Alloy", value: "Titanium" },
      ],
    },
    {
      id: "sterility",
      title: "09 / Sterility & Life Cycle",
      countKey: "reusable_or_single",
      searchKey: "sterility",
      options: [
        { label: "Reusable (Autoclavable 134°C)", value: "reusable" },
        { label: "Single-Use (Gamma Sterile SUSI)", value: "single_use" },
      ],
    },
    {
      id: "regulatory",
      title: "10 / Regulatory Certifications",
      countKey: "regulatory",
      searchKey: "regulatory",
      options: [
        { label: "CE MDR Class Ir Reusable", value: "CE Mark" },
        { label: "ISO 13485:2016 Certified", value: "ISO 13485" },
        { label: "UKCA Medical Device", value: "UKCA" },
        { label: "US FDA 510(k) Exempt", value: "FDA Device Listing" },
      ],
    },
  ];

  return (
    <aside
      aria-label="Product Catalog Filter Rail"
      className={`w-full space-y-4 rounded-sm border border-[var(--color-steel-200)] bg-white p-4 shadow-2xs ${className}`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--color-petrol-700)]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-950)] font-sans">
            Filters ({totalCount})
          </h2>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--color-steel-500)] hover:text-[var(--color-petrol-700)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Accordion 1: Categories (28 Authentic Categories) */}
      <div className="border-b border-[var(--color-steel-100)] pb-3">
        <button
          type="button"
          onClick={() => toggleSection("category")}
          aria-expanded={openSections.category}
          className="flex w-full items-center justify-between py-1.5 text-left text-xs font-semibold text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors focus-visible outline-none cursor-pointer"
        >
          <span className="font-mono text-[11px] text-[var(--color-petrol-700)]">
            01 / Surgical Category
          </span>
          {openSections.category ? (
            <ChevronUp className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
          )}
        </button>

        {openSections.category && (
          <div className="mt-2 space-y-1 max-h-56 overflow-y-auto pr-1 text-xs">
            {allCategories.map((cat) => {
              const isSelected = search.category === cat.slug;
              const count = facetCounts.category?.[cat.slug] ?? 0;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleToggleFilter("category", cat.slug)}
                  className={`flex w-full items-center justify-between px-2 py-1.5 rounded text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-semibold"
                      : "text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] hover:text-[var(--color-ink-950)]"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[var(--color-petrol-600)] border-[var(--color-petrol-600)] text-white"
                          : "border-[var(--color-steel-300)] bg-white"
                      }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--color-steel-500)] ml-2 shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Accordion 2: Length Range Slider / Brackets */}
      <div className="border-b border-[var(--color-steel-100)] pb-3">
        <button
          type="button"
          onClick={() => toggleSection("length")}
          aria-expanded={openSections.length}
          className="flex w-full items-center justify-between py-1.5 text-left text-xs font-semibold text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors focus-visible outline-none cursor-pointer"
        >
          <span className="font-mono text-[11px] text-[var(--color-petrol-700)]">
            04 / Instrument Length
          </span>
          {openSections.length ? (
            <ChevronUp className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
          )}
        </button>

        {openSections.length && (
          <div className="mt-2 space-y-1.5 text-xs">
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {[
                { label: "< 130 mm", min: 80, max: 130 },
                { label: "130–160 mm", min: 130, max: 160 },
                { label: "160–200 mm", min: 160, max: 200 },
                { label: "> 200 mm", min: 200, max: 360 },
              ].map((bracket) => {
                const isActive =
                  search.length_min === bracket.min && search.length_max === bracket.max;
                return (
                  <button
                    key={bracket.label}
                    type="button"
                    onClick={() => handleLengthBracket(bracket.min, bracket.max)}
                    className={`px-2 py-1 rounded text-center font-mono text-[11px] border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--color-petrol-600)] border-[var(--color-petrol-600)] text-white font-semibold"
                        : "border-[var(--color-steel-200)] bg-white text-[var(--color-steel-700)] hover:border-[var(--color-steel-400)]"
                    }`}
                  >
                    {bracket.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Accordions 3–11: Standard Filter Groups */}
      {facetGroups.map((group) => {
        const isOpen = openSections[group.id] ?? false;
        const currentSearchVal = search[group.searchKey];
        const countsDict = facetCounts[group.countKey] || {};

        return (
          <div key={group.id} className="border-b border-[var(--color-steel-100)] pb-3">
            <button
              type="button"
              onClick={() => toggleSection(group.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-1.5 text-left text-xs font-semibold text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors focus-visible outline-none cursor-pointer"
            >
              <span className="font-mono text-[11px] text-[var(--color-petrol-700)]">
                {group.title}
              </span>
              {isOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
              )}
            </button>

            {isOpen && (
              <div className="mt-2 space-y-1 text-xs">
                {group.options.map((opt) => {
                  const isSelected = currentSearchVal === opt.value;
                  const count = countsDict[opt.value] ?? countsDict[opt.label] ?? 0;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleToggleFilter(group.searchKey, opt.value)}
                      className={`flex w-full items-center justify-between px-2 py-1.5 rounded text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-semibold"
                          : "text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] hover:text-[var(--color-ink-950)]"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className={`w-3.5 h-3.5 rounded-2xs border flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "bg-[var(--color-petrol-600)] border-[var(--color-petrol-600)] text-white"
                              : "border-[var(--color-steel-300)] bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5" />}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </div>
                      <span className="font-mono text-[10px] text-[var(--color-steel-500)] ml-2 shrink-0">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </aside>
  );
}
