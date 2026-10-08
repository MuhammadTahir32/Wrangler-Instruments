import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { CLINICAL_SPECIALTY_COLUMNS } from "./nav-data";
import { RESOURCE_ARTICLES } from "@/features/resources/data";
import sampleCatalog from "@/../data/sample-catalog.json";

export const RECENT_SEARCHES_KEY = "wrangler_recent_searches";
export const MAX_RECENT_SEARCHES = 6;

export const POPULAR_SURGICAL_SEARCHES = [
  "Titanium Forceps",
  "Metzenbaum Scissors",
  "Needle Holders",
  "Bone Rongeurs",
  "Micro Surgery",
  "Tungsten Carbide",
] as const;

export function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_SEARCHES) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(term: string): string[] {
  if (typeof window === "undefined") return [];
  const clean = term.trim();
  if (!clean) return getRecentSearches();
  try {
    const current = getRecentSearches().filter(
      (item) => item.toLowerCase() !== clean.toLowerCase()
    );
    const updated = [clean, ...current].slice(0, MAX_RECENT_SEARCHES);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // ignore
  }
}

export interface SearchCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  href: string;
  category: "category" | "product" | "guide" | "portal" | "all";
  icon: React.ComponentType<{ className?: string }>;
}

export function SearchCommandModal({
  isOpen,
  onClose,
}: SearchCommandModalProps): React.JSX.Element | null {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Sync recent searches when opened
  useEffect(() => {
    if (isOpen) {
      setRecentSearches(getRecentSearches());
    }
  }, [isOpen]);

  // Debounce query (150ms) to ensure smooth typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  // Auto-focus input when opened & reset state
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setDebouncedQuery("");
      setSelectedIndex(0);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Global escape key listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent): void {
      if (!isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Catalog search dataset
  const allSearchItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    // 1. Portals & Quick corridors
    items.push(
      {
        id: "portal-quote",
        title: "RFQ Dossier & Direct Quote Intake",
        subtitle: "Submit institutional inquiries, custom forged specs & volume estimates",
        badge: "RFQ",
        badgeColor: "bg-[var(--color-petrol-600)] text-white",
        href: "/quote",
        category: "portal",
        icon: FileSpreadsheet,
      },
      {
        id: "portal-cod",
        title: "Pakistani Domestic COD Orders",
        subtitle: "Direct cash-on-delivery surgical supply for Pakistani hospitals & clinics",
        badge: "DOMESTIC",
        badgeColor: "bg-[var(--color-tungsten-500)] text-[var(--color-ink-950)] font-bold",
        href: "/domestic-cod",
        category: "portal",
        icon: Truck,
      },
      {
        id: "portal-export",
        title: "Global Export Logistics & Air Corridors",
        subtitle: "Direct air-freight and sea-freight corridors from Sialkot Sambrial dry port",
        badge: "EXPORT",
        badgeColor: "bg-[var(--color-steel-700)] text-[var(--color-steel-100)]",
        href: "/export-logistics",
        category: "portal",
        icon: Globe,
      },
      {
        id: "portal-compliance",
        title: "Quality & Regulatory Certifications",
        subtitle: "ISO 13485:2016, CE MDR Class Ir/Is, and US FDA device compliance",
        badge: "AUDIT",
        badgeColor: "bg-[var(--color-petrol-800)] text-[var(--color-petrol-200)]",
        href: "/quality-certifications",
        category: "portal",
        icon: ShieldCheck,
      },
      {
        id: "portal-resources",
        title: "Surgical Knowledge & Metallurgical Guides",
        subtitle: "Clinical protocols, passivation procedures, and instrument care",
        badge: "LIBRARY",
        badgeColor: "bg-[var(--color-steel-800)] text-[var(--color-steel-200)]",
        href: "/resources",
        category: "portal",
        icon: BookOpen,
      }
    );

    // 2. 28 Surgical Categories
    for (const column of CLINICAL_SPECIALTY_COLUMNS) {
      for (const item of column.items) {
        items.push({
          id: `cat-${item.code}`,
          title: item.name,
          subtitle: `${column.title} · Code: ${item.code}`,
          badge: item.code,
          badgeColor: "bg-[var(--color-ink-800)] text-[var(--color-tungsten-300)] border border-[var(--color-ink-700)]",
          href: `/products?category=${encodeURIComponent(item.slug)}`,
          category: "category",
          icon: Layers,
        });
      }
    }

    // 3. Sample Products / SKUs
    for (const prod of sampleCatalog) {
      items.push({
        id: `sku-${prod.sku}`,
        title: prod.name,
        subtitle: `SKU: ${prod.sku} · ${prod.grade} · ${prod.family}`,
        badge: prod.sku,
        badgeColor: "bg-[var(--color-ink-800)] text-[var(--color-petrol-300)] border border-[var(--color-ink-700)]",
        href: `/products?q=${encodeURIComponent(prod.sku)}`,
        category: "product",
        icon: Tag,
      });
    }

    // 4. Clinical Guides
    for (const article of RESOURCE_ARTICLES) {
      items.push({
        id: `guide-${article.code}`,
        title: article.title,
        subtitle: `${article.code} · ${article.categoryLabel} · ${article.readTime}`,
        badge: article.code,
        badgeColor: "bg-[var(--color-ink-800)] text-[var(--color-steel-300)] border border-[var(--color-ink-700)]",
        href: `/resources/${article.slug}`,
        category: "guide",
        icon: BookOpen,
      });
    }

    return items;
  }, []);

  // Filtered items based on debounced query
  const filteredItems = useMemo<SearchResultItem[]>(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) {
      // Return featured suggestions when query is empty
      return allSearchItems.slice(0, 8);
    }

    const matches = allSearchItems.filter((item) => {
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });

    // Pinned action: View all results on dedicated /search page
    const viewAllAction: SearchResultItem = {
      id: "search-all-catalog",
      title: `View all matching instruments for "${debouncedQuery.trim()}"`,
      subtitle: "Open full catalog search with all 11 technical facets, DIN spec sheets & bulk table",
      badge: "CATALOG",
      badgeColor: "bg-[var(--color-petrol-600)] text-white font-bold",
      href: `/search?q=${encodeURIComponent(debouncedQuery.trim())}`,
      category: "all",
      icon: ExternalLink,
    };

    return [viewAllAction, ...matches];
  }, [allSearchItems, debouncedQuery]);

  // Adjust selection if out of bounds
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredItems]);

  const handleSelect = (href: string, termToSave?: string): void => {
    const term = termToSave || debouncedQuery.trim();
    if (term) {
      saveRecentSearch(term);
    }
    onClose();
    window.location.href = href;
  };

  const handleClearRecent = (e: React.MouseEvent): void => {
    e.stopPropagation();
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleApplyTerm = (term: string): void => {
    setQuery(term);
    setDebouncedQuery(term);
  };

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        const target = filteredItems[selectedIndex];
        handleSelect(target.href);
      } else if (query.trim()) {
        handleSelect(`/search?q=${encodeURIComponent(query.trim())}`, query.trim());
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search catalog and clinical documentation"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/80 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        className="relative w-full max-w-2xl bg-[var(--color-ink-950)] text-[var(--color-steel-100)] border border-[var(--color-ink-800)] rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10 animate-in fade-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--color-ink-800)] bg-[var(--color-ink-900)]">
          <Search className="w-5 h-5 text-[var(--color-petrol-400)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 28 specialties, instruments, SKUs (e.g. WR-101, Forceps), or guides..."
            aria-label="Search query"
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-[var(--color-steel-500)] focus:ring-0"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDebouncedQuery("");
              }}
              aria-label="Clear search query"
              className="p-1 text-[var(--color-steel-400)] hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline font-mono text-[10px] bg-[var(--color-ink-800)] px-1.5 py-0.5 rounded text-[var(--color-steel-400)] border border-[var(--color-ink-700)]">
              ESC
            </kbd>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="sm:hidden p-1 text-[var(--color-steel-400)] hover:text-white rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Assist Chips (Recent Searches & Popular Tags) when query is empty */}
        {!query && (
          <div className="px-4 py-3 border-b border-[var(--color-ink-800)]/80 bg-[var(--color-ink-900)]/40 space-y-3">
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-400)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[var(--color-petrol-400)]" />
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={handleClearRecent}
                    aria-label="Clear recent searches"
                    className="flex items-center gap-1 text-[var(--color-steel-500)] hover:text-[var(--color-steel-300)] transition-colors"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                    <span>Clear</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Recent search queries">
                  {recentSearches.map((term) => (
                    <button
                      key={`recent-${term}`}
                      type="button"
                      onClick={() => handleApplyTerm(term)}
                      className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-ink-800)] hover:bg-[var(--color-ink-700)] text-[var(--color-steel-200)] hover:text-white border border-[var(--color-ink-700)] transition-colors flex items-center gap-1"
                    >
                      <Search className="w-2.5 h-2.5 text-[var(--color-steel-400)]" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Searches */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-400)] mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[var(--color-tungsten-400)]" />
                Popular Surgical Tags
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Popular surgical searches">
                {POPULAR_SURGICAL_SEARCHES.map((term) => (
                  <button
                    key={`popular-${term}`}
                    type="button"
                    onClick={() => handleApplyTerm(term)}
                    className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-ink-800)]/80 hover:bg-[var(--color-petrol-900)] text-[var(--color-petrol-300)] hover:text-white border border-[var(--color-ink-700)] hover:border-[var(--color-petrol-700)] transition-colors"
                  >
                    #{term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results List */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Search suggestions"
          className="flex-1 overflow-y-auto p-2 divide-y divide-[var(--color-ink-900)]/60 max-h-[55vh]"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-3">
              <Search className="w-8 h-8 mx-auto text-[var(--color-steel-600)]" />
              <p className="text-sm font-medium text-[var(--color-steel-300)]">
                No instruments or documentation matching &ldquo;{debouncedQuery || query}&rdquo;
              </p>
              <p className="text-xs text-[var(--color-steel-500)] max-w-md mx-auto">
                Try searching by surgical category (e.g. Forceps, Scissors), instrument code (e.g. CAT-27), or model number (e.g. WR-101).
              </p>
              <div className="pt-2 flex items-center justify-center gap-2">
                <a
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={() => handleSelect(`/search?q=${encodeURIComponent(query)}`, query)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Search Full Catalog
                </a>
                <a
                  href={`/quote?q=${encodeURIComponent(query)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[var(--color-ink-800)] hover:bg-[var(--color-ink-700)] text-[var(--color-steel-200)] text-xs font-semibold uppercase tracking-wider transition-colors border border-[var(--color-ink-700)]"
                >
                  Request Quote
                </a>
              </div>
            </div>
          ) : (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-400)] flex items-center justify-between">
                <span>
                  {debouncedQuery
                    ? `Results (${filteredItems.length})`
                    : "Suggested Clinical Specialties & Quick Corridors"}
                </span>
                {debouncedQuery && (
                  <span className="text-[10px] text-[var(--color-petrol-400)]">
                    Press ↵ to view
                  </span>
                )}
              </div>

              {filteredItems.map((item, index) => {
                const isSelected = index === selectedIndex;
                const IconComponent = item.icon;

                return (
                  <div
                    key={item.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(item.href, debouncedQuery)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-sm cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[var(--color-ink-900)] text-white border-l-2 border-[var(--color-petrol-400)]"
                        : "text-[var(--color-steel-200)] hover:bg-[var(--color-ink-900)]/60"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-1.5 rounded shrink-0 ${
                          isSelected
                            ? "bg-[var(--color-petrol-900)] text-[var(--color-petrol-300)]"
                            : "bg-[var(--color-ink-900)] text-[var(--color-steel-400)]"
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate flex items-center gap-2">
                          <span>{item.title}</span>
                        </div>
                        <div className="text-[11px] text-[var(--color-steel-400)] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider ${item.badgeColor}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Technical Status Bar */}
        <div className="px-4 py-2 border-t border-[var(--color-ink-800)] bg-[var(--color-ink-900)]/80 flex items-center justify-between text-[11px] font-mono text-[var(--color-steel-400)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="bg-[var(--color-ink-800)] px-1 py-0.5 rounded text-[10px] text-[var(--color-steel-300)]">
                ↑
              </kbd>
              <kbd className="bg-[var(--color-ink-800)] px-1 py-0.5 rounded text-[10px] text-[var(--color-steel-300)]">
                ↓
              </kbd>
              <span>to navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="bg-[var(--color-ink-800)] px-1 py-0.5 rounded text-[10px] text-[var(--color-steel-300)]">
                ↵
              </kbd>
              <span>to open</span>
            </span>
          </div>
          <span className="hidden sm:inline text-[10px] text-[var(--color-tungsten-400)] font-semibold">
            CALIBRATED SURGICAL INDEX
          </span>
        </div>
      </div>
    </div>
  );
}
