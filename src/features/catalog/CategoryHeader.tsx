import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CheckCircle2,
  Thermometer,
  Layers,
  ArrowRight,
} from "lucide-react";
import type { CategoryMetadata } from "@/lib/categories";
import { getCategoryBySlug } from "@/lib/categories";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";

export interface CategoryHeaderProps {
  category: CategoryMetadata;
  totalCount: number;
}

export function CategoryHeader({
  category,
  totalCount,
}: CategoryHeaderProps): React.JSX.Element {
  const [isSpecsExpanded, setIsSpecsExpanded] = useState<boolean>(false);

  const siblingCategories = category.siblingSlugs.map((slug) => getCategoryBySlug(slug));

  return (
    <section className="border-b border-[var(--color-steel-200)] bg-white">
      <div className="container-page py-6 sm:py-8">
        {/* 1. Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-mono text-[var(--color-steel-600)]"
        >
          <Link to="/" className="hover:text-[var(--color-petrol-600)] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            to="/products"
            search={DEFAULT_CATALOG_SEARCH}
            className="hover:text-[var(--color-petrol-600)] transition-colors"
          >
            Catalog
          </Link>
          <span>/</span>
          <span className="text-[var(--color-ink-950)] font-semibold">{category.name}</span>
        </nav>

        {/* 2. Category Title & SKU Count Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="eyebrow text-[var(--color-petrol-700)] text-xs font-mono">
              SIALKOT FORGING FACILITY · DIN EN ISO 7153-1 COMPLIANCE
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--color-ink-950)]">
              {category.name} Surgical Instruments
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-steel-600)] leading-relaxed">
              {category.shortDescription}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
            <div className="rounded border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] px-3 py-1.5 text-right font-mono">
              <span className="text-[10px] uppercase text-[var(--color-steel-500)] block">
                Active Instruments
              </span>
              <span className="text-sm sm:text-base font-semibold text-[var(--color-petrol-700)]">
                {totalCount} SKUs
              </span>
            </div>
          </div>
        </div>

        {/* 3. Collapsible Technical & Reprocessing Specs Disclosure */}
        <div className="mt-4 pt-4 border-t border-[var(--color-steel-100)]">
          <button
            type="button"
            onClick={() => setIsSpecsExpanded((prev) => !prev)}
            aria-expanded={isSpecsExpanded}
            aria-controls="category-technical-specs"
            className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-800)] transition-colors cursor-pointer"
          >
            {isSpecsExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Hide Clinical & Metallurgy Specifications</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>View Clinical Indications, Metallurgy & Autoclave Specifications</span>
              </>
            )}
          </button>

          {isSpecsExpanded && (
            <div
              id="category-technical-specs"
              className="mt-4 p-4 sm:p-5 rounded-sm border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] animate-in fade-in duration-200 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Clinical Indications */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--color-ink-950)] uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    <span>Indications & Specialties</span>
                  </div>
                  <ul className="space-y-1 text-[var(--color-steel-700)] list-disc list-inside text-[11px] leading-relaxed">
                    {category.clinicalIndications.map((ind, i) => (
                      <li key={i}>{ind}</li>
                    ))}
                  </ul>
                </div>

                {/* Metallurgy & Alloy Composition */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--color-ink-950)] uppercase">
                    <Layers className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    <span>Metallurgical Grade</span>
                  </div>
                  <p className="text-[11px] text-[var(--color-steel-700)] leading-relaxed">
                    {category.metallurgySpec}
                  </p>
                  <div className="text-[10px] font-mono text-[var(--color-steel-500)]">
                    Standard: DIN EN ISO 7153-1 · Corrosion Resistance Passivated
                  </div>
                </div>

                {/* Autoclave Reprocessing */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--color-ink-950)] uppercase">
                    <Thermometer className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    <span>Autoclave & Reprocessing</span>
                  </div>
                  <p className="text-[11px] text-[var(--color-steel-700)] leading-relaxed">
                    {category.autoclaveReprocessing}
                  </p>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--color-petrol-700)]">
                    <ShieldCheck className="w-3 h-3 text-[var(--color-petrol-600)]" />
                    <span>CE MDR Class Ir Autoclave Verified</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Sibling Categories Lateral Navigation Rail */}
        {siblingCategories.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[var(--color-steel-100)] flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase text-[var(--color-steel-500)] mr-1">
              Related Categories:
            </span>
            {siblingCategories.map((sib) => (
              <Link
                key={sib.slug}
                to="/categories/$slug"
                params={{ slug: sib.slug }}
                search={DEFAULT_CATALOG_SEARCH}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:border-[var(--color-petrol-600)] hover:text-[var(--color-petrol-700)] hover:bg-[var(--color-steel-50)] transition-all cursor-pointer shadow-2xs"
              >
                <span>{sib.name}</span>
                <ArrowRight className="w-2.5 h-2.5 text-[var(--color-steel-400)]" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
