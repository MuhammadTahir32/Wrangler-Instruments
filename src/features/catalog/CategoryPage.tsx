import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Grid,
  List,
  Search,
  X,
} from "lucide-react";
import type { CatalogProductView, CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";
import { useBasket } from "@/features/basket/BasketContext";
import {
  buildPaginationUrls,
  DEFAULT_CATALOG_SEARCH,
} from "@/lib/search-params";
import type { CategoryMetadata } from "@/lib/categories";
import { CategoryHeader } from "./CategoryHeader";
import { FacetRail } from "./FacetRail";
import { FilterChips } from "./FilterChips";
import { MobileFilterDrawer } from "./MobileFilterDrawer";
import { ProductGrid } from "./ProductGrid";
import { ProcurementTable } from "./ProcurementTable";
import { GridSkeleton, TableSkeleton } from "./CatalogSkeletons";
import { CatalogError } from "./CatalogError";

export interface CategoryPageProps {
  category: CategoryMetadata;
  search: CatalogSearch;
  data: CatalogSearchResult;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function CategoryPage({
  category,
  search,
  data,
  isLoading = false,
  error = null,
  onRetry,
}: CategoryPageProps): React.JSX.Element {
  const navigate = useNavigate({ from: "/categories/$slug" });
  const [localQuery, setLocalQuery] = useState(search.q ?? "");
  const [tableDensity, setTableDensity] = useState<"comfortable" | "compact">("comfortable");

  const { items, total_count, page, per_page, total_pages } = data;

  const pagination = buildPaginationUrls(search, total_pages, `/categories/${category.slug}`);

  const handleSearchSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    void navigate({
      search: (prev) => ({
        ...prev,
        q: localQuery.trim() || undefined,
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

  let basket: ReturnType<typeof useBasket> | null = null;
  try {
    basket = useBasket();
  } catch {
    // In test environment without BasketProvider
  }

  const handleAddToCart = (item: CatalogProductView, quantity: number): void => {
    if (basket) {
      basket.addItem({
        sku: item.sku,
        slug: item.slug,
        name: item.name,
        category_name: item.category_name,
        category_slug: item.category_slug,
        clinical_grade: item.clinical_grade,
        primary_image_url: item.primary_image_url,
        length_mm: item.length_mm ?? 140,
        quantity,
        moq: item.min_price_pkr != null ? 1 : 10,
        pack_size: 1,
        price_pkr: item.min_price_pkr,
        price_usd: item.min_price_usd,
        is_cod_eligible: item.min_price_pkr != null,
        is_quote_only: item.min_price_pkr == null,
      });
    }
  };

  const handleAddBulkToCart = (bulkItems: { item: CatalogProductView; quantity: number }[]): void => {
    if (basket) {
      bulkItems.forEach(({ item, quantity }, index) => {
        basket.addItem(
          {
            sku: item.sku,
            slug: item.slug,
            name: item.name,
            category_name: item.category_name,
            category_slug: item.category_slug,
            clinical_grade: item.clinical_grade,
            primary_image_url: item.primary_image_url,
            length_mm: item.length_mm ?? 140,
            quantity,
            moq: item.min_price_pkr != null ? 1 : 10,
            pack_size: 1,
            price_pkr: item.min_price_pkr,
            price_usd: item.min_price_usd,
            is_cod_eligible: item.min_price_pkr != null,
            is_quote_only: item.min_price_pkr == null,
          },
          index === bulkItems.length - 1,
        );
      });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] pb-16">
      {/* 1. Category Master Header with Specs & Siblings */}
      <CategoryHeader category={category} totalCount={total_count} />

      {/* 2. Controls & Search Toolbar */}
      <div className="sticky top-[var(--header-h,4.5rem)] z-20 border-b border-[var(--color-steel-200)] bg-white/95 backdrop-blur-sm">
        <div className="container-page py-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input within Category */}
            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-steel-400)]" />
              <input
                type="search"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder={`Search within ${category.name}...`}
                aria-label={`Search within ${category.name}`}
                className="w-full h-10 pl-9 pr-8 text-xs sm:text-sm rounded border border-[var(--color-steel-200)] bg-white placeholder-[var(--color-steel-400)] text-[var(--color-ink-950)] focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)] outline-none transition-all"
              />
              {localQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Sort & View Mode Switcher */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <div className="flex items-center gap-1.5 text-xs text-[var(--color-steel-600)]">
                <label htmlFor="category-sort" className="hidden sm:inline font-mono">
                  Sort:
                </label>
                <select
                  id="category-sort"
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
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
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
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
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

      {/* 3. Main Catalog Viewport */}
      <main className="container-page pt-6 sm:pt-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Desktop Left Sticky Facet Rail (280px) */}
          <div className="hidden lg:block w-[280px] shrink-0 sticky top-[calc(var(--header-h,4.5rem)+3.5rem)] self-start max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">
            <FacetRail
              search={{ ...search, category: category.slug }}
              facetCounts={data.facet_counts}
              totalCount={total_count}
            />
          </div>

          {/* Right Content Area: Chips + Items + Pagination */}
          <div className="flex-1 min-w-0 w-full">
            {/* Active Filter Chips */}
            <FilterChips
              search={{ ...search, category: category.slug }}
              totalCount={total_count}
            />

            {/* Counter */}
            <div className="mb-4 flex items-center justify-between text-xs font-mono text-[var(--color-steel-600)]">
              <div>
                Showing{" "}
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {total_count === 0 ? 0 : (page - 1) * per_page + 1}–
                  {Math.min(page * per_page, total_count)}
                </span>{" "}
                of <span className="font-semibold text-[var(--color-ink-950)]">{total_count}</span>{" "}
                instruments in {category.name}
              </div>
              {search.q && (
                <div className="flex items-center gap-1.5">
                  <span>Keyword:</span>
                  <span className="rounded bg-[var(--color-steel-100)] px-2 py-0.5 text-[var(--color-ink-950)] font-semibold">
                    "{search.q}"
                  </span>
                </div>
              )}
            </div>

            {/* Main Products Presentation View */}
            {error ? (
              <CatalogError message={error} onRetry={onRetry} />
            ) : isLoading ? (
              search.view === "table" ? (
                <TableSkeleton density={tableDensity} />
              ) : (
                <GridSkeleton />
              )
            ) : items.length === 0 ? (
              <div className="rounded-sm border border-[var(--color-steel-200)] bg-white p-12 text-center my-8 shadow-2xs">
                <Filter className="mx-auto w-10 h-10 text-[var(--color-steel-400)] mb-3" />
                <h3 className="text-base font-semibold text-[var(--color-ink-950)] mb-1">
                  No {category.name} Instruments Found
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-md mx-auto mb-6">
                  No instruments in {category.name} match your current filter parameters. Try resetting your search or exploring other categories.
                </p>
                <div className="flex justify-center gap-3">
                  <Link
                    to="/categories/$slug"
                    params={{ slug: category.slug }}
                    search={DEFAULT_CATALOG_SEARCH}
                    className="px-4 py-2 text-xs font-mono font-medium rounded bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors cursor-pointer"
                  >
                    Reset Category Filters
                  </Link>
                </div>
              </div>
            ) : search.view === "table" ? (
              <ProcurementTable
                items={items}
                density={tableDensity}
                onDensityChange={setTableDensity}
                onAddToCart={handleAddToCart}
                onAddBulkToCart={handleAddBulkToCart}
              />
            ) : (
              <ProductGrid items={items} onAddToCart={handleAddToCart} />
            )}

            {/* Pagination Controls */}
            {total_pages > 1 && (
              <nav
                aria-label="Pagination Navigation"
                className="mt-12 pt-6 border-t border-[var(--color-steel-200)] flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="text-xs font-mono text-[var(--color-steel-600)]">
                  Page <span className="font-semibold text-[var(--color-ink-950)]">{page}</span> of{" "}
                  <span className="font-semibold text-[var(--color-ink-950)]">{total_pages}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {pagination.prevUrl ? (
                    <Link
                      to={pagination.prevUrl}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:border-[var(--color-petrol-600)] transition-colors"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </Link>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-400)] cursor-not-allowed"
                      aria-disabled="true"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </span>
                  )}

                  {pagination.pageUrls.map((p) => (
                    <Link
                      key={p.page}
                      to={p.url}
                      aria-current={p.isCurrent ? "page" : undefined}
                      className={`min-w-8 h-8 px-2 inline-flex items-center justify-center rounded text-xs font-mono transition-colors ${
                        p.isCurrent
                          ? "bg-[var(--color-petrol-600)] text-white font-bold"
                          : "border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:border-[var(--color-petrol-600)]"
                      }`}
                    >
                      {p.page}
                    </Link>
                  ))}

                  {pagination.nextUrl ? (
                    <Link
                      to={pagination.nextUrl}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono border border-[var(--color-steel-200)] bg-white text-[var(--color-ink-950)] hover:border-[var(--color-petrol-600)] transition-colors"
                      aria-label="Next page"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-[var(--color-steel-400)] cursor-not-allowed"
                      aria-disabled="true"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </nav>
            )}
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        <MobileFilterDrawer
          search={{ ...search, category: category.slug }}
          facetCounts={data.facet_counts}
          totalCount={total_count}
        />
      </main>
    </div>
  );
}
