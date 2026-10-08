import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Clock,
  Grid,
  List,
  Search,
  Sparkles,
  Trash2,
  X,
  Layers,
  FileSpreadsheet,
} from "lucide-react";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";
import {
  buildPaginationUrls,
  DEFAULT_CATALOG_SEARCH,
} from "@/lib/search-params";
import { FacetRail } from "./FacetRail";
import { FilterChips } from "./FilterChips";
import { MobileFilterDrawer } from "./MobileFilterDrawer";
import { ProductGrid } from "./ProductGrid";
import { ProcurementTable } from "./ProcurementTable";
import { GridSkeleton, TableSkeleton } from "./CatalogSkeletons";
import { CatalogError } from "./CatalogError";
import {
  getRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
  POPULAR_SURGICAL_SEARCHES,
} from "@/components/layout/SearchCommandModal";

export interface SearchPageProps {
  search: CatalogSearch;
  data: CatalogSearchResult;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const FEATURED_CORRIDORS = [
  { name: "Surgical Forceps", query: "Forceps", desc: "Tissue, dressing, haemostatic & micro-forceps" },
  { name: "Surgical Scissors", query: "Scissors", desc: "Metzenbaum, Mayo, Iris & Castroviejo" },
  { name: "Needle Holders", query: "Needle Holder", desc: "Tungsten carbide jaw inserts & micro-ratchets" },
  { name: "Retractors & Hooks", query: "Retractor", desc: "Self-retaining & hand-held retractors" },
  { name: "Bone Rongeurs", query: "Rongeur", desc: "Dual-action orthopaedic bone cutting forceps" },
  { name: "Micro Surgery", query: "Micro", desc: "Calibrated 0.2mm - 0.4mm tips for neuro & vascular" },
];

export function SearchPage({
  search,
  data,
  isLoading = false,
  error = null,
  onRetry,
}: SearchPageProps): React.JSX.Element {
  const navigate = useNavigate({ from: "/search" });
  const [localQuery, setLocalQuery] = useState(search.q ?? "");
  const [tableDensity, setTableDensity] = useState<"comfortable" | "compact">("comfortable");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const { items, total_count, page, per_page, total_pages } = data;
  const pagination = buildPaginationUrls(search, total_pages, "/search");

  // Sync recent searches from localStorage
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Save query to recent searches if present on mount/update
  useEffect(() => {
    if (search.q && search.q.trim()) {
      const updated = saveRecentSearch(search.q.trim());
      setRecentSearches(updated);
    }
  }, [search.q]);

  // Sync local query input with URL search.q
  useEffect(() => {
    setLocalQuery(search.q ?? "");
  }, [search.q]);

  const handleSearchSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const clean = localQuery.trim();
    if (clean) {
      const updated = saveRecentSearch(clean);
      setRecentSearches(updated);
    }
    void navigate({
      search: (prev) => ({
        ...prev,
        q: clean || undefined,
        page: 1,
      }),
    });
  };

  const handleClearSearch = (): void => {
    setLocalQuery("");
    void navigate({
      search: (prev) => ({
        ...prev,
        q: undefined,
        page: 1,
      }),
    });
  };

  const handleApplyTerm = (term: string): void => {
    setLocalQuery(term);
    const updated = saveRecentSearch(term);
    setRecentSearches(updated);
    void navigate({
      search: (prev) => ({
        ...prev,
        q: term,
        page: 1,
      }),
    });
  };

  const handleClearRecent = (): void => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleSortChange = (newSort: string): void => {
    void navigate({
      search: (prev) => ({
        ...prev,
        sort: newSort as CatalogSearch["sort"],
        page: 1,
      }),
    });
  };

  const handleViewChange = (newView: "grid" | "table"): void => {
    void navigate({
      search: (prev) => ({
        ...prev,
        view: newView,
      }),
    });
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] pb-16">
      {/* 1. Master Search Header */}
      <section className="border-b border-[var(--color-steel-200)] bg-white">
        <div className="container-page py-6 sm:py-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-mono text-[var(--color-steel-600)]">
            <Link to="/" className="hover:text-[var(--color-petrol-600)] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              to="/search"
              search={DEFAULT_CATALOG_SEARCH}
              className={!search.q ? "text-[var(--color-ink-950)] font-semibold" : "hover:text-[var(--color-petrol-600)] transition-colors"}
            >
              Search
            </Link>
            {search.q && (
              <>
                <span>/</span>
                <span className="text-[var(--color-ink-950)] font-semibold truncate max-w-[200px]">
                  &ldquo;{search.q}&rdquo;
                </span>
              </>
            )}
          </nav>

          {/* Title & Technical Context */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div className="space-y-1.5 max-w-3xl">
              <div className="eyebrow text-[var(--color-petrol-700)] text-xs flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                CALIBRATED SEARCH & CLINICAL RETRIEVAL ENGINE
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--color-ink-950)]">
                {search.q
                  ? `Results for “${search.q}”`
                  : "Surgical Instrument Catalog Search"}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--color-steel-600)] leading-relaxed">
                Query precision-forged surgical instruments across 28 specialties by SKU, clinical name, alloy grade, or DIN EN ISO 7153-1 specification.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
              <div className="rounded border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] px-3 py-1.5 text-right font-mono">
                <span className="text-[10px] uppercase text-[var(--color-steel-500)] block">
                  Matched Instruments
                </span>
                <span className="text-sm sm:text-base font-semibold text-[var(--color-petrol-700)]">
                  {total_count} SKUs
                </span>
              </div>
            </div>
          </div>

          {/* Prominent Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-2xl">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-petrol-600)]" />
              <input
                type="search"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Search by SKU (e.g. WR-101), instrument name, alloy, or DIN specification..."
                aria-label="Search surgical instruments"
                className="w-full h-11 pl-10 pr-24 text-sm rounded border border-[var(--color-steel-300)] bg-white placeholder-[var(--color-steel-400)] text-[var(--color-ink-950)] focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)] outline-none shadow-xs transition-all"
              />
              {localQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="absolute right-20 top-1/2 -translate-y-1/2 p-1 text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-3.5 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Quick Assist Chips: Recent Searches & Popular Tags */}
          <div className="mt-4 pt-4 border-t border-[var(--color-steel-100)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            {/* Recent Searches (if available) */}
            {recentSearches.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Recent searches">
                <span className="text-[11px] font-mono text-[var(--color-steel-500)] flex items-center gap-1 shrink-0">
                  <Clock className="w-3 h-3 text-[var(--color-petrol-600)]" />
                  Recent:
                </span>
                {recentSearches.map((term) => (
                  <button
                    key={`search-recent-${term}`}
                    type="button"
                    onClick={() => handleApplyTerm(term)}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-[var(--color-ink-900)] transition-colors"
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearRecent}
                  aria-label="Clear recent searches history"
                  className="text-[10px] text-[var(--color-steel-400)] hover:text-[var(--color-steel-700)] ml-1 flex items-center gap-0.5"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                  Clear
                </button>
              </div>
            ) : (
              <div className="text-[11px] font-mono text-[var(--color-steel-500)]">
                Tip: Search by DIN model (e.g. WR-101), clinical family (Forceps), or alloy (AISI 420).
              </div>
            )}

            {/* Popular Surgical Tags */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Popular search tags">
              <span className="text-[11px] font-mono text-[var(--color-steel-500)] flex items-center gap-1 shrink-0">
                <Sparkles className="w-3 h-3 text-[var(--color-tungsten-500)]" />
                Popular:
              </span>
              {POPULAR_SURGICAL_SEARCHES.slice(0, 4).map((term) => (
                <button
                  key={`search-popular-${term}`}
                  type="button"
                  onClick={() => handleApplyTerm(term)}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] hover:bg-[var(--color-petrol-100)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] transition-colors"
                >
                  #{term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Controls & Filter Bar */}
      <div className="sticky top-[var(--header-h,4.5rem)] z-20 border-b border-[var(--color-steel-200)] bg-white/95 backdrop-blur-sm">
        <div className="container-page py-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Results indicator */}
            <div className="text-xs font-mono text-[var(--color-steel-600)]">
              {total_count} matching {total_count === 1 ? "instrument" : "instruments"}
            </div>

            {/* Sort & View Mode Switcher */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              {/* Sort Selector */}
              <div className="flex items-center gap-1.5 text-xs text-[var(--color-steel-600)]">
                <label htmlFor="search-sort" className="hidden sm:inline font-mono">
                  Sort:
                </label>
                <select
                  id="search-sort"
                  value={search.sort ?? "relevance"}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="h-10 px-2.5 text-xs font-mono rounded border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] focus:border-[var(--color-petrol-600)] outline-none cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="sku_asc">SKU (A–Z)</option>
                  <option value="sku_desc">SKU (Z–A)</option>
                  <option value="price_asc">Price (Low to High)</option>
                  <option value="price_desc">Price (High to Low)</option>
                </select>
              </div>

              {/* View Toggle */}
              <div
                role="group"
                aria-label="View layout switch"
                className="flex items-center rounded border border-[var(--color-steel-200)] p-0.5 bg-[var(--color-steel-50)]"
              >
                <button
                  type="button"
                  onClick={() => handleViewChange("grid")}
                  aria-pressed={search.view !== "table"}
                  aria-label="Grid mode"
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs transition-colors ${
                    search.view !== "table"
                      ? "bg-white font-medium text-[var(--color-petrol-700)] shadow-xs"
                      : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span className="hidden md:inline font-mono text-[11px]">Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleViewChange("table")}
                  aria-pressed={search.view === "table"}
                  aria-label="Table mode"
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs transition-colors ${
                    search.view === "table"
                      ? "bg-white font-medium text-[var(--color-petrol-700)] shadow-xs"
                      : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden md:inline font-mono text-[11px]">Table</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Search Results & Facet Rail */}
      <main className="container-page pt-6 sm:pt-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Desktop Left Sticky Facet Rail (280px) */}
          <div className="hidden lg:block w-[280px] shrink-0 sticky top-[calc(var(--header-h,4.5rem)+3.5rem)] self-start max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">
            <FacetRail
              search={search}
              facetCounts={data.facet_counts}
              totalCount={total_count}
            />
          </div>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0 w-full">
            {/* Active Filter Chips */}
            <FilterChips
              search={search}
              totalCount={total_count}
            />

            {/* Results Counter / Filter status */}
            <div className="mb-4 flex items-center justify-between text-xs font-mono text-[var(--color-steel-600)]">
              <div>
                Showing{" "}
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {total_count === 0 ? 0 : (page - 1) * per_page + 1}–
                  {Math.min(page * per_page, total_count)}
                </span>{" "}
                of <span className="font-semibold text-[var(--color-ink-950)]">{total_count}</span>{" "}
                instruments
              </div>
              {search.q && (
                <div className="flex items-center gap-1.5">
                  <span>Query:</span>
                  <span className="rounded bg-[var(--color-steel-100)] px-2 py-0.5 text-[var(--color-ink-950)] font-semibold">
                    &ldquo;{search.q}&rdquo;
                  </span>
                </div>
              )}
            </div>

            {/* Presentation View */}
            {error ? (
              <CatalogError message={error} onRetry={onRetry} />
            ) : isLoading ? (
              search.view === "table" ? (
                <TableSkeleton density={tableDensity} />
              ) : (
                <GridSkeleton />
              )
            ) : items.length === 0 ? (
              /* Empty States */
              search.q ? (
                /* No Results for Query State */
                <div className="rounded-sm border border-[var(--color-steel-200)] bg-white p-8 sm:p-12 text-center my-6">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-steel-100)] text-[var(--color-steel-600)] flex items-center justify-center mx-auto mb-4">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--color-ink-950)] mb-1">
                    No Instruments Matched &ldquo;{search.q}&rdquo;
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-lg mx-auto mb-6 leading-relaxed">
                    We could not find any active instruments matching your query. Verify the DIN code, or submit an institutional inquiry for custom fabrication.
                  </p>

                  <div className="flex flex-wrap justify-center gap-3">
                    <Link
                      to="/quote"
                      search={{ q: search.q }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-medium rounded bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-xs"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Request Custom Forged Quote for &ldquo;{search.q}&rdquo;</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="px-4 py-2 text-xs font-mono font-medium rounded border border-[var(--color-steel-300)] text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] transition-colors"
                    >
                      Clear Search Query
                    </button>
                    <Link
                      to="/products"
                      search={DEFAULT_CATALOG_SEARCH}
                      className="px-4 py-2 text-xs font-mono font-medium rounded border border-[var(--color-steel-300)] text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors"
                    >
                      Browse All 28 Specialties
                    </Link>
                  </div>
                </div>
              ) : (
                /* Blank Query Starter Prompt */
                <div className="rounded-sm border border-[var(--color-steel-200)] bg-white p-8 sm:p-12 text-center my-6">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center mx-auto mb-4">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--color-ink-950)] mb-1">
                    Explore Surgical Specialties & Categories
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-lg mx-auto mb-8 leading-relaxed">
                    Select a core clinical specialty below to begin browsing our calibrated surgical instruments inventory.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left max-w-3xl mx-auto">
                    {FEATURED_CORRIDORS.map((corridor) => (
                      <button
                        key={corridor.name}
                        type="button"
                        onClick={() => handleApplyTerm(corridor.query)}
                        className="p-3.5 rounded border border-[var(--color-steel-200)] hover:border-[var(--color-petrol-500)] hover:bg-[var(--color-petrol-50)]/50 transition-all text-left group"
                      >
                        <div className="text-xs font-bold text-[var(--color-ink-950)] group-hover:text-[var(--color-petrol-800)]">
                          {corridor.name}
                        </div>
                        <div className="text-[11px] text-[var(--color-steel-500)] mt-0.5 line-clamp-1">
                          {corridor.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            ) : search.view === "table" ? (
              <ProcurementTable
                items={items}
                density={tableDensity}
                onDensityChange={setTableDensity}
              />
            ) : (
              <ProductGrid items={items} />
            )}

            {/* Pagination Controls */}
            {!isLoading && items.length > 0 && total_pages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {pagination.prevUrl ? (
                  <Link
                    to="/search"
                    search={{ ...search, page: page - 1 }}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-mono rounded border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] transition-colors"
                  >
                    <span>Previous</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-1 px-3 py-2 text-xs font-mono rounded border border-[var(--color-steel-100)] bg-[var(--color-steel-50)] text-[var(--color-steel-400)] cursor-not-allowed">
                    <span>Previous</span>
                  </span>
                )}

                <div className="flex items-center gap-1 font-mono text-xs">
                  {pagination.pageUrls.map((p) => (
                    <Link
                      key={p.page}
                      to="/search"
                      search={{ ...search, page: p.page }}
                      className={`min-w-8 h-8 flex items-center justify-center rounded transition-colors ${
                        p.isCurrent
                          ? "bg-[var(--color-petrol-600)] text-white font-bold"
                          : "border border-[var(--color-steel-200)] bg-white text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)]"
                      }`}
                    >
                      {p.page}
                    </Link>
                  ))}
                </div>

                {pagination.nextUrl ? (
                  <Link
                    to="/search"
                    search={{ ...search, page: page + 1 }}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-mono rounded border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] transition-colors"
                  >
                    <span>Next</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-1 px-3 py-2 text-xs font-mono rounded border border-[var(--color-steel-100)] bg-[var(--color-steel-50)] text-[var(--color-steel-400)] cursor-not-allowed">
                    <span>Next</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 4. Mobile Filter Drawer */}
      <MobileFilterDrawer
        search={search}
        facetCounts={data.facet_counts}
        totalCount={total_count}
      />
    </div>
  );
}
