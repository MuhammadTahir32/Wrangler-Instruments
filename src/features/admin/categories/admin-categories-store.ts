/**
 * Admin Categories & Procurement Facets Reactive Store
 * Wrangler Surgical Instruments · P6-04
 * Matches HIFI-ADMIN-SPEC.md §3 & TAXONOMY-AND-FACETS.md
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo } from "react";
import taxonomyData from "../../../../data/taxonomy.json";
import { CATEGORIES_METADATA } from "../../../lib/categories";
import { loadAdminProducts } from "../products/admin-products-store";
import { queryClient, queryKeys } from "@/lib/query-client";
import { executeCachePurge } from "@/server/cache-purge";

export interface AdminCategory {
  id: number;
  slug: string;
  name: string;
  column: number; // 1 | 2 | 3 | 4 for 4-column mega-menu
  order: number;
  headline: string;
  shortDescription: string;
  clinicalIndications: string[];
  metallurgySpec: string;
  autoclaveReprocessing: string;
  siblingSlugs: string[];
  metaTitle: string;
  metaDescription: string;
  isActive: boolean;
}

export interface FacetDefinition {
  key: string;
  label: string;
  description: string;
  values: string[];
}

export const ADMIN_CATEGORIES_STORAGE_KEY = "wrangler_admin_categories_v1";
export const ADMIN_FACETS_STORAGE_KEY = "wrangler_admin_facets_v1";

const FACET_META: Record<string, { label: string; description: string }> = {
  grade: {
    label: "Surgical Grade",
    description: "Manufacturing tier, forging standard, and clinical operating environment.",
  },
  material: {
    label: "Raw Metallurgy Alloy",
    description: "Austenitic/Martensitic steel standard, DIN/AISI composition, and coatings.",
  },
  sterility: {
    label: "Sterility & Reprocessing",
    description: "Packaging delivery state and validated terminal autoclave readiness.",
  },
  application: {
    label: "Surgical Specialty",
    description: "Target anatomical discipline and surgical operating theater specialty.",
  },
  style: {
    label: "Curvature & Axis Profile",
    description: "Shaft geometry, articulation, and mechanical ratchet action.",
  },
  tip_style: {
    label: "Tip Profile & Blade Fitment",
    description: "Distal jaw acuity, shearing edges, and handle mount standards.",
  },
  tip_type: {
    label: "Jaw Serration & Tungsten Inserts",
    description: "Surface gripping geometry, tungsten carbide gold brazing, and atraumatic teeth.",
  },
  price_mode: {
    label: "Procurement Pricing Lane",
    description: "Commercial routing: Wholesale institutional RFQ vs domestic direct pricing.",
  },
};

/**
 * Deterministically constructs initial 28 authentic categories
 */
export function createInitialCategories(): AdminCategory[] {
  const rawCategories = taxonomyData.categories as Array<{
    id: number;
    slug: string;
    name: string;
    column: number;
  }>;

  return rawCategories.map((raw, index) => {
    const meta = CATEGORIES_METADATA[raw.slug] || {
      headline: `${raw.name} Surgical Instruments`,
      shortDescription: `Calibrated German-forged ${raw.name.toLowerCase()} engineered for high-precision theater operating.`,
      clinicalIndications: ["General Surgery", "Specialized Operating Procedures"],
      metallurgySpec: "German AISI 420 Martensitic Stainless Steel (Rockwell HRC 48–52)",
      autoclaveReprocessing: "Class B Pre-Vacuum Autoclave at 134°C (273°F) for 18 minutes.",
      siblingSlugs: [],
    };

    return {
      id: raw.id,
      slug: raw.slug,
      name: raw.name,
      column: raw.column,
      order: index + 1,
      headline: meta.headline,
      shortDescription: meta.shortDescription,
      clinicalIndications: [...meta.clinicalIndications],
      metallurgySpec: meta.metallurgySpec,
      autoclaveReprocessing: meta.autoclaveReprocessing,
      siblingSlugs: [...meta.siblingSlugs],
      metaTitle: `${raw.name} | Wrangler Surgical Instruments`,
      metaDescription: `Explore precision ${raw.name.toLowerCase()} manufactured in Sialkot, Pakistan. ISO 13485 & CE MDR certified.`,
      isActive: true,
    };
  });
}

/**
 * Deterministically constructs initial 11 facet dictionaries
 */
export function createInitialFacets(): FacetDefinition[] {
  const dicts = taxonomyData.facet_dictionaries as Record<string, string[]>;

  return Object.entries(dicts).map(([key, values]) => {
    const meta = FACET_META[key] || {
      label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      description: `Filtering criteria for ${key}.`,
    };

    return {
      key,
      label: meta.label,
      description: meta.description,
      values: [...values],
    };
  });
}

export function loadCategoriesFromStorage(): AdminCategory[] {
  if (typeof window === "undefined") {
    return createInitialCategories();
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_CATEGORIES_STORAGE_KEY);
    if (!stored) {
      const initial = createInitialCategories();
      window.localStorage.setItem(ADMIN_CATEGORIES_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored) as AdminCategory[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to parse categories from localStorage", err);
  }
  return createInitialCategories();
}

export function saveCategoriesToStorage(categories: AdminCategory[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error("Failed to save categories to localStorage", err);
  }
}

export function loadFacetsFromStorage(): FacetDefinition[] {
  if (typeof window === "undefined") {
    return createInitialFacets();
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_FACETS_STORAGE_KEY);
    if (!stored) {
      const initial = createInitialFacets();
      window.localStorage.setItem(ADMIN_FACETS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored) as FacetDefinition[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to parse facets from localStorage", err);
  }
  return createInitialFacets();
}

export function saveFacetsToStorage(facets: FacetDefinition[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_FACETS_STORAGE_KEY, JSON.stringify(facets));
  } catch (err) {
    console.error("Failed to save facets to localStorage", err);
  }
}

export interface UseAdminCategoriesReturn {
  categories: AdminCategory[];
  facets: FacetDefinition[];
  categoriesByColumn: Record<number, AdminCategory[]>;
  productCountsByCategory: Record<string, number>;
  productCountsByFacet: Record<string, Record<string, number>>;
  updateCategory: (slug: string, updates: Partial<AdminCategory>) => void;
  moveCategory: (slug: string, direction: "up" | "down") => void;
  reorderCategory: (sourceSlug: string, targetSlug: string) => void;
  setCategoryColumn: (slug: string, column: number) => void;
  toggleCategoryActive: (slug: string) => void;
  addCategory: (category: Omit<AdminCategory, "id" | "order">) => void;
  deleteCategory: (slug: string) => void;
  addFacetValue: (facetKey: string, newValue: string) => void;
  removeFacetValue: (facetKey: string, valueToRemove: string) => void;
  reorderFacetValue: (facetKey: string, fromIndex: number, toIndex: number) => void;
  resetToDefaultTaxonomy: () => void;
  exportTaxonomyJson: () => string;
}

export function useAdminCategoriesStore(): UseAdminCategoriesReturn {
  const [categories, setCategories] = useState<AdminCategory[]>(loadCategoriesFromStorage);
  const [facets, setFacets] = useState<FacetDefinition[]>(loadFacetsFromStorage);

  // Sync to storage on mutation
  const persistCategories = useCallback((updated: AdminCategory[]) => {
    setCategories(updated);
    saveCategoriesToStorage(updated);
  }, []);

  const persistFacets = useCallback((updated: FacetDefinition[]) => {
    setFacets(updated);
    saveFacetsToStorage(updated);
  }, []);

  // Compute live product counts dynamically from products store
  const { productCountsByCategory, productCountsByFacet } = useMemo(() => {
    const products = loadAdminProducts();
    const catCounts: Record<string, number> = {};
    const facetCounts: Record<string, Record<string, number>> = {};

    // Initialize facet counters
    facets.forEach((f) => {
      facetCounts[f.key] = {};
      f.values.forEach((val) => {
        const targetMap = facetCounts[f.key];
        if (targetMap) {
          targetMap[val] = 0;
        }
      });
    });

    products.forEach((prod) => {
      // Category count
      const catSlug = prod.category_slug;
      if (catSlug) {
        catCounts[catSlug] = (catCounts[catSlug] || 0) + 1;
      }

      // Facet counts
      if (prod.clinical_grade) {
        facetCounts.grade = facetCounts.grade || {};
        facetCounts.grade[prod.clinical_grade] = (facetCounts.grade[prod.clinical_grade] || 0) + 1;
      }
      if (prod.material) {
        facetCounts.material = facetCounts.material || {};
        facetCounts.material[prod.material] = (facetCounts.material[prod.material] || 0) + 1;
      }
      if (prod.tip_profile) {
        facetCounts.tip_style = facetCounts.tip_style || {};
        facetCounts.tip_style[prod.tip_profile] = (facetCounts.tip_style[prod.tip_profile] || 0) + 1;
      }
      if (prod.price_mode) {
        const mode = prod.price_mode === "public_pkr" ? "public" : "quote_only";
        facetCounts.price_mode = facetCounts.price_mode || {};
        facetCounts.price_mode[mode] = (facetCounts.price_mode[mode] || 0) + 1;
      }
    });

    return { productCountsByCategory: catCounts, productCountsByFacet: facetCounts };
  }, [facets]);

  // Group categories by column 1, 2, 3, 4 sorted by order
  const categoriesByColumn = useMemo(() => {
    const cols: Record<number, AdminCategory[]> = { 1: [], 2: [], 3: [], 4: [] };
    categories.forEach((cat) => {
      const colNum = cat.column >= 1 && cat.column <= 4 ? cat.column : 1;
      const targetCol = cols[colNum];
      if (targetCol) {
        targetCol.push(cat);
      }
    });
    // Sort each column by order
    Object.keys(cols).forEach((col) => {
      const colNum = Number(col);
      const targetCol = cols[colNum];
      if (targetCol) {
        targetCol.sort((a, b) => a.order - b.order);
      }
    });
    return cols;
  }, [categories]);

  const updateCategory = useCallback(
    (slug: string, updates: Partial<AdminCategory>) => {
      persistCategories(
        categories.map((c) => (c.slug === slug ? { ...c, ...updates } : c))
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      void executeCachePurge({ entityType: "category", slug });
    },
    [categories, persistCategories]
  );

  const moveCategory = useCallback(
    (slug: string, direction: "up" | "down") => {
      const target = categories.find((c) => c.slug === slug);
      if (!target) return;

      const columnItems = categories
        .filter((c) => c.column === target.column)
        .sort((a, b) => a.order - b.order);

      const currentIndex = columnItems.findIndex((c) => c.slug === slug);
      const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (swapIndex < 0 || swapIndex >= columnItems.length) return;

      const other = columnItems[swapIndex];
      if (!other) return;
      const targetOrder = target.order;
      const otherOrder = other.order;

      persistCategories(
        categories.map((c) => {
          if (c.slug === target.slug) return { ...c, order: otherOrder };
          if (c.slug === other.slug) return { ...c, order: targetOrder };
          return c;
        })
      );
    },
    [categories, persistCategories]
  );

  const reorderCategory = useCallback(
    (sourceSlug: string, targetSlug: string) => {
      if (sourceSlug === targetSlug) return;
      const source = categories.find((c) => c.slug === sourceSlug);
      const target = categories.find((c) => c.slug === targetSlug);
      if (!source || !target) return;

      const targetCol = target.column;
      const targetOrder = target.order;

      persistCategories(
        categories.map((c) => {
          if (c.slug === sourceSlug) {
            return { ...c, column: targetCol, order: targetOrder };
          }
          if (c.slug === targetSlug) {
            return { ...c, order: source.order };
          }
          return c;
        })
      );
    },
    [categories, persistCategories]
  );

  const setCategoryColumn = useCallback(
    (slug: string, column: number) => {
      if (column < 1 || column > 4) return;
      persistCategories(
        categories.map((c) => (c.slug === slug ? { ...c, column } : c))
      );
    },
    [categories, persistCategories]
  );

  const toggleCategoryActive = useCallback(
    (slug: string) => {
      persistCategories(
        categories.map((c) =>
          c.slug === slug ? { ...c, isActive: !c.isActive } : c
        )
      );
    },
    [categories, persistCategories]
  );

  const addCategory = useCallback(
    (category: Omit<AdminCategory, "id" | "order">) => {
      const nextId = Math.max(...categories.map((c) => c.id), 0) + 1;
      const nextOrder = categories.length + 1;
      const newCat: AdminCategory = {
        ...category,
        id: nextId,
        order: nextOrder,
      };
      persistCategories([...categories, newCat]);
    },
    [categories, persistCategories]
  );

  const deleteCategory = useCallback(
    (slug: string) => {
      const targetCat = categories.find((c) => c.slug === slug);
      if (!targetCat) return;

      const remaining = categories.filter((c) => c.slug !== slug);
      // Re-index order numbers in the same column
      const reindexed = remaining.map((c) => {
        if (c.column === targetCat.column && c.order > targetCat.order) {
          return { ...c, order: c.order - 1 };
        }
        return c;
      });

      persistCategories(reindexed);
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
      void executeCachePurge({ entityType: "category", slug });
    },
    [categories, persistCategories]
  );

  const addFacetValue = useCallback(
    (facetKey: string, newValue: string) => {
      const trimmed = newValue.trim();
      if (!trimmed) return;

      persistFacets(
        facets.map((f) => {
          if (f.key !== facetKey) return f;
          if (f.values.includes(trimmed)) return f;
          return { ...f, values: [...f.values, trimmed] };
        })
      );
    },
    [facets, persistFacets]
  );

  const removeFacetValue = useCallback(
    (facetKey: string, valueToRemove: string) => {
      persistFacets(
        facets.map((f) => {
          if (f.key !== facetKey) return f;
          return { ...f, values: f.values.filter((v) => v !== valueToRemove) };
        })
      );
    },
    [facets, persistFacets]
  );

  const reorderFacetValue = useCallback(
    (facetKey: string, fromIndex: number, toIndex: number) => {
      persistFacets(
        facets.map((f) => {
          if (f.key !== facetKey) return f;
          if (
            fromIndex < 0 ||
            fromIndex >= f.values.length ||
            toIndex < 0 ||
            toIndex >= f.values.length
          ) {
            return f;
          }
          const updated = [...f.values];
          const moved = updated.splice(fromIndex, 1)[0];
          if (typeof moved === "string") {
            updated.splice(toIndex, 0, moved);
          }
          return { ...f, values: updated };
        })
      );
    },
    [facets, persistFacets]
  );

  const resetToDefaultTaxonomy = useCallback(() => {
    const initialCategories = createInitialCategories();
    const initialFacets = createInitialFacets();
    persistCategories(initialCategories);
    persistFacets(initialFacets);
  }, [persistCategories, persistFacets]);

  const exportTaxonomyJson = useCallback((): string => {
    const exportData = {
      version: "2.0-admin",
      exportedAt: new Date().toISOString(),
      categoryCount: categories.length,
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        column: c.column,
        order: c.order,
        headline: c.headline,
        shortDescription: c.shortDescription,
        clinicalIndications: c.clinicalIndications,
        metallurgySpec: c.metallurgySpec,
        autoclaveReprocessing: c.autoclaveReprocessing,
        siblingSlugs: c.siblingSlugs,
        seo: {
          metaTitle: c.metaTitle,
          metaDescription: c.metaDescription,
        },
      })),
      facetDictionaries: facets.reduce<Record<string, string[]>>((acc, f) => {
        acc[f.key] = f.values;
        return acc;
      }, {}),
    };
    return JSON.stringify(exportData, null, 2);
  }, [categories, facets]);

  return {
    categories,
    facets,
    categoriesByColumn,
    productCountsByCategory,
    productCountsByFacet,
    updateCategory,
    moveCategory,
    reorderCategory,
    setCategoryColumn,
    toggleCategoryActive,
    addCategory,
    deleteCategory,
    addFacetValue,
    removeFacetValue,
    reorderFacetValue,
    resetToDefaultTaxonomy,
    exportTaxonomyJson,
  };
}
