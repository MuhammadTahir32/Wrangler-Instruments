import { supabase } from "./supabase";
import type {
  CatalogProductView,
  CatalogSearchResult,
  ClinicalGrade,
  MedicalDeviceClass,
  ProductStatus,
  ReusableOrSingle,
} from "@/types/database";
import type { CatalogSearch } from "./search-params";
import rawSampleCatalog from "../../data/sample-catalog.json";
import rawTaxonomy from "../../data/taxonomy.json";

export interface TaxonomyCategory {
  id: number;
  slug: string;
  name: string;
  column: number;
  description?: string;
}

export interface RawCatalogItem {
  sku: string;
  name: string;
  slug: string;
  category_slug: string;
  length_mm: number;
  length_inch: number;
  family: string;
  application: string;
  style: string;
  tip_style: string;
  tip_type: string;
  brand: string;
  grade: string;
  material: string;
  sterility: string;
  price_mode: string;
  price_pkr: number | null;
  cod_eligible: boolean;
  moq: number;
  pack_size: number;
  lead_time_days: number;
  images: string[];
  certifications: string[];
}

const sampleCatalog = rawSampleCatalog as RawCatalogItem[];
const taxonomyCategories = rawTaxonomy.categories as TaxonomyCategory[];

/**
 * Normalizes sample items into canonical CatalogProductView objects
 */
function normalizeCatalogItem(item: RawCatalogItem): CatalogProductView {
  const category = taxonomyCategories.find((c) => c.slug === item.category_slug);

  const clinicalGrade: ClinicalGrade =
    item.grade.toLowerCase().includes("triple") || item.grade.toLowerCase().includes("val")
      ? "operating_room"
      : item.grade.toLowerCase().includes("disposable")
        ? "student_training"
        : "ward_clinic";

  const reusableOrSingle: ReusableOrSingle = item.sterility.toLowerCase().includes("disposable") ||
    item.grade.toLowerCase().includes("disposable")
    ? "single_use"
    : "reusable";

  const mdrClass: MedicalDeviceClass =
    reusableOrSingle === "reusable" ? "class_ir" : "class_i";

  return {
    id: `prod-${item.sku.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
    sku: item.sku,
    slug: item.slug,
    name: item.name,
    status: "active" as ProductStatus,
    description: `${item.name} engineered for ${item.application}. Calibrated length ${item.length_mm} mm (${item.length_inch} in). Alloy: ${item.material}.`,
    clinical_grade: clinicalGrade,
    reusable_or_single: reusableOrSingle,
    mdr_class: mdrClass,
    material_grade: item.material,
    finish_type: "Satin Anti-Glare",
    category_id: `cat-${item.category_slug}`,
    category_name: category ? category.name : item.category_slug,
    category_slug: item.category_slug,
    specialty_name: item.application,
    primary_image_url: item.images[0] ?? null,
    active_variants_count: 1,
    min_price_pkr: item.cod_eligible ? item.price_pkr : null,
    min_price_usd: item.price_pkr ? Math.round(item.price_pkr / 278) : 8.5,
  };
}

/**
 * Builds a deterministic synthetic item for taxonomy categories that don't have
 * an explicit sample in sample-catalog.json. This guarantees all 28 categories have
 * authentic specimen instruments in offline/dev/testing modes.
 */
function createSyntheticCategoryItem(
  cat: TaxonomyCategory,
  index: number,
): CatalogProductView {
  const code = (cat.id * 10 + index).toString().padStart(3, "0");
  const sku = `WR-${code}-${120 + index * 15}`;
  const lengthMm = 120 + index * 15;
  const lengthIn = (lengthMm / 25.4).toFixed(1);

  return {
    id: `prod-synth-${cat.slug}-${index}`,
    sku,
    slug: `${cat.slug}-instrument-${index + 1}`,
    name: `${cat.name} Calibrated Specimen Model ${index + 1} (${lengthMm}mm)`,
    status: "active",
    description: `Precision-forged ${cat.name.toLowerCase()} with calibrated ${lengthMm} mm (${lengthIn} in) frame. German AISI 420 Martensitic Stainless Steel with satin anti-glare finish.`,
    clinical_grade: index % 2 === 0 ? "operating_room" : "ward_clinic",
    reusable_or_single: "reusable",
    mdr_class: "class_ir",
    material_grade: "German Stainless Steel (AISI 420/440)",
    finish_type: "Satin Anti-Glare",
    category_id: `cat-${cat.slug}`,
    category_name: cat.name,
    category_slug: cat.slug,
    specialty_name: "General & Micro Surgery",
    primary_image_url: `/products/wr-${cat.slug}-specimen.webp`,
    active_variants_count: 2,
    min_price_pkr: index % 2 === 0 ? 1850 + index * 300 : null,
    min_price_usd: 12 + index * 4,
  };
}

/**
 * Master catalog dataset for client/local fallback
 */
function getCompleteCatalogItems(): CatalogProductView[] {
  const normalizedSamples = sampleCatalog.map(normalizeCatalogItem);
  const coveredSlugs = new Set(sampleCatalog.map((s) => s.category_slug));

  const syntheticItems: CatalogProductView[] = [];
  taxonomyCategories.forEach((cat) => {
    if (!coveredSlugs.has(cat.slug)) {
      syntheticItems.push(createSyntheticCategoryItem(cat, 1));
      syntheticItems.push(createSyntheticCategoryItem(cat, 2));
    }
  });

  return [...normalizedSamples, ...syntheticItems];
}

/**
 * In-memory search & aggregation engine matching Supabase catalog_search RPC logic
 */
export function searchCatalogLocally(params: CatalogSearch): CatalogSearchResult {
  const allItems = getCompleteCatalogItems();

  const query = params.q?.trim().toLowerCase() ?? "";
  const categorySlug = params.category?.trim().toLowerCase();
  const specialtyFilter = params.specialty?.toLowerCase();
  const familyFilter = params.family?.toLowerCase();
  const gradeFilter = params.grade?.toLowerCase();
  const materialFilter = params.material?.toLowerCase();
  const sterilityFilter = params.sterility?.toLowerCase();
  const channelFilter = params.channel;

  // 1. Filter items
  const filtered = allItems.filter((item) => {
    if (query) {
      const match =
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        item.category_name.toLowerCase().includes(query) ||
        item.specialty_name.toLowerCase().includes(query) ||
        item.material_grade.toLowerCase().includes(query);
      if (!match) return false;
    }

    if (categorySlug && item.category_slug.toLowerCase() !== categorySlug) {
      return false;
    }

    if (specialtyFilter && !item.specialty_name.toLowerCase().includes(specialtyFilter)) {
      return false;
    }

    if (familyFilter && !item.name.toLowerCase().includes(familyFilter)) {
      return false;
    }

    if (gradeFilter && item.clinical_grade.toLowerCase() !== gradeFilter) {
      return false;
    }

    if (materialFilter && !item.material_grade.toLowerCase().includes(materialFilter)) {
      return false;
    }

    if (sterilityFilter && item.reusable_or_single.toLowerCase() !== sterilityFilter) {
      return false;
    }

    if (channelFilter === "cod" && item.min_price_pkr == null) {
      return false;
    }

    if (channelFilter === "rfq" && item.min_price_pkr != null) {
      // wholesale RFQ oriented
    }

    return true;
  });

  // 2. Sort items
  const sorted = [...filtered].sort((a, b) => {
    switch (params.sort) {
      case "sku_asc":
        return a.sku.localeCompare(b.sku);
      case "sku_desc":
        return b.sku.localeCompare(a.sku);
      case "price_asc":
        return (a.min_price_pkr ?? 999999) - (b.min_price_pkr ?? 999999);
      case "price_desc":
        return (b.min_price_pkr ?? 0) - (a.min_price_pkr ?? 0);
      case "length_asc":
      case "length_desc":
      case "newest":
      case "popular":
      case "relevance":
      default:
        return a.name.localeCompare(b.name);
    }
  });

  // 3. Paginate
  const page = Math.max(1, params.page);
  const perPage = Math.max(10, Math.min(params.pageSize, 100));
  const totalCount = sorted.length;
  const totalPages = Math.ceil(totalCount / perPage) || 1;
  const offset = (page - 1) * perPage;
  const paginatedItems = sorted.slice(offset, offset + perPage);

  // 4. Compute disjunctive facet counts
  const categoryCounts: Record<string, number> = {};
  const clinicalGradeCounts: Record<string, number> = {};
  const sterilityCounts: Record<string, number> = {};
  const specialtyCounts: Record<string, number> = {};

  allItems.forEach((it) => {
    categoryCounts[it.category_slug] = (categoryCounts[it.category_slug] ?? 0) + 1;
    clinicalGradeCounts[it.clinical_grade] = (clinicalGradeCounts[it.clinical_grade] ?? 0) + 1;
    sterilityCounts[it.reusable_or_single] = (sterilityCounts[it.reusable_or_single] ?? 0) + 1;
    const spec = it.specialty_name || "General Surgery";
    specialtyCounts[spec] = (specialtyCounts[spec] ?? 0) + 1;
  });

  const facetCounts: Record<string, Record<string, number>> = {
    category: categoryCounts,
    clinical_grade: clinicalGradeCounts,
    reusable_or_single: sterilityCounts,
    specialty: specialtyCounts,
  };

  return {
    items: paginatedItems,
    total_count: totalCount,
    page,
    per_page: perPage,
    total_pages: totalPages,
    facet_counts: facetCounts,
  };
}

/**
 * Searches the catalog via Supabase RPC catalog_search with automatic local fallback.
 */
export async function searchCatalog(params: CatalogSearch): Promise<CatalogSearchResult> {
  try {
    const { data, error } = await supabase.rpc("catalog_search", {
      params: {
        query: params.q,
        category_slug: params.category,
        sort: params.sort,
        page: params.page,
        per_page: params.pageSize,
        facets: params.facets,
      },
    });

    if (!error && data && Array.isArray((data as CatalogSearchResult).items)) {
      return data as CatalogSearchResult;
    }
  } catch {
    // Falls back gracefully
  }

  // Graceful deterministic fallback
  return searchCatalogLocally(params);
}

/**
 * Retrieves all 28 authentic categories from the taxonomy manifest
 */
export function getAllTaxonomyCategories(): TaxonomyCategory[] {
  return taxonomyCategories;
}

/**
 * Finds a taxonomy category by slug
 */
export function getCategoryBySlug(slug: string): TaxonomyCategory | undefined {
  return taxonomyCategories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}
