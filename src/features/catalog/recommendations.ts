/**
 * Calibrated Surgical Recommendation & Affinity Engine
 * Wrangler Surgical Instruments Â· P5-12
 *
 * Provides:
 * 1. Multi-facet similarity matching (Category, Clinical Grade, Length Proximity, Curvature, Metallurgy)
 * 2. Pre-calibrated and query-backed "Frequently Requested Together" B2B affinity bundles
 * 3. Basket cross-sell complementary recommendations
 * 4. Supabase co-quoted query hydration with deterministic local fallback
 *
 * Strict TypeScript: Zero `any` policy.
 */

import type {
  CatalogProductView,
  ClinicalGrade,
  ReusableOrSingle,
} from "@/types/database";
import type { ProductDetailView } from "@/lib/catalog";
import type { BasketItem } from "@/features/basket/types";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface SimilarityTarget {
  sku: string;
  category_slug: string;
  category_name?: string;
  clinical_grade?: ClinicalGrade;
  length_mm?: number;
  curvature?: string;
  material_grade?: string;
  specialty_name?: string;
  reusable_or_single?: ReusableOrSingle;
  tip_config?: string;
}

export interface SimilarityScoreResult {
  score: number;
  reasons: string[];
}

export interface RelatedProductItem extends CatalogProductView {
  similarityScore: number;
  matchReasons: string[];
}

export interface CoQuotedItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category_name: string;
  category_slug: string;
  clinical_grade: ClinicalGrade;
  primary_image_url: string | null;
  length_mm?: number;
  price_pkr: number | null;
  price_usd: number | null;
  is_cod_eligible: boolean;
  is_quote_only: boolean;
  moq: number;
  pack_size: number;
  selected_size_label?: string;
  relationshipReason: string;
}

export interface CoQuotedBundle {
  anchorItem: CoQuotedItem;
  companionItems: CoQuotedItem[];
  bundleTitle: string;
  bundleDescription: string;
  procedureCategory: string;
  totalItemsCount: number;
  allCodEligible: boolean;
  totalPricePkr: number | null;
  totalPriceUsd: number | null;
  hasQuoteOnlyItems: boolean;
}

/**
 * Procedural affinity configuration for authentic surgical tray pairings
 */
interface ClinicalAffinityEntry {
  procedureTitle: string;
  procedureCategory: string;
  description: string;
  companionSkus: Array<{
    sku: string;
    reason: string;
  }>;
}

/**
 * Pre-calibrated surgical pairings for core catalog items
 */
const CLINICAL_AFFINITY_DICTIONARY: Record<string, ClinicalAffinityEntry> = {
  // WR-TF-001: Adson Tissue Forceps 120mm (1x2 Teeth)
  "WR-TF-001": {
    procedureTitle: "Tissue Dissection & Primary Wound Closure Suite",
    procedureCategory: "Plastic, ENT & Reconstructive Surgery",
    description:
      "Gold-standard 3-instrument clinical tray pairing micro-toothed tissue grasping with curved soft-tissue dissection and TC-reinforced needle drive.",
    companionSkus: [
      {
        sku: "WR-SS-001",
        reason: "Primary Dissection: Curved Metzenbaum Dissecting Scissors 145mm",
      },
      {
        sku: "WR-NH-001",
        reason: "Precision Closure: Mayo-Hegar Needle Holder 180mm TC Gold",
      },
    ],
  },

  // WR-SS-001: Metzenbaum Dissecting Scissors 145mm Curved
  "WR-SS-001": {
    procedureTitle: "General Soft-Tissue Dissection & Ligation Set",
    procedureCategory: "General, Gynecological & Thoracic Surgery",
    description:
      "Triple-forged curved dissecting scissors paired with calibrated 1x2 tissue forceps and heavy needle holder for deep cavity dissection.",
    companionSkus: [
      {
        sku: "WR-TF-001",
        reason: "Counter-Traction: Adson Tissue Forceps 120mm (1x2 Teeth)",
      },
      {
        sku: "WR-NH-001",
        reason: "Cavity Closure: Mayo-Hegar Needle Holder 180mm TC Gold",
      },
    ],
  },

  // WR-NH-001: Mayo-Hegar Needle Holder 180mm TC Gold
  "WR-NH-001": {
    procedureTitle: "Operating Theatre Suture & Ligation Station",
    procedureCategory: "Cardiovascular, General & Orthopedic Surgery",
    description:
      "Tungsten carbide reinforced needle driver paired with tissue forceps and curved surgical shears for secure continuous and interrupted suturing.",
    companionSkus: [
      {
        sku: "WR-TF-001",
        reason: "Tissue Alignment: Adson Tissue Forceps 120mm",
      },
      {
        sku: "WR-SS-001",
        reason: "Suture Trimming: Metzenbaum Dissecting Scissors 145mm",
      },
    ],
  },

  // WR-CO-001: Alexander Mastoid Chisel 180mm (6mm Width)
  "WR-CO-001": {
    procedureTitle: "Orthopedic Osteotomy & Bone Exposure Suite",
    procedureCategory: "Orthopedic, Spine & ENT Mastoidectomy",
    description:
      "Calibrated 6mm mastoid chisel paired with double-ended Freer periosteal elevator and self-retaining 3x4 retractor for controlled bone sculpting.",
    companionSkus: [
      {
        sku: "WR-PE-001",
        reason: "Periosteal Reflection: Freer Periosteal Elevator 180mm",
      },
      {
        sku: "WR-SR-001",
        reason: "Surgical Retraction: Weitlaner Self-Retaining Retractor 130mm",
      },
    ],
  },

  // WR-IA-001: Cantabra TiAlN Coated Bipolar Forceps 200mm Bayonet
  "WR-IA-001": {
    procedureTitle: "Neurosurgical Micro-Hemostasis Suite",
    procedureCategory: "Neurosurgery & Cranial Micro-Intervention",
    description:
      "Non-stick TiAlN coagulation bayonet forceps combined with micro tissue forceps and calibrated scalpel handle for precision deep dissection.",
    companionSkus: [
      {
        sku: "WR-TF-001",
        reason: "Micro Manipulation: Adson Tissue Forceps 120mm",
      },
      {
        sku: "WR-SC-001",
        reason: "Incision Planning: SUSI Scalpel Handle #3 with Ruler",
      },
    ],
  },

  // WR-SC-001: SUSI Single-Use Surgical Scalpel Handle #3
  "WR-SC-001": {
    procedureTitle: "Outpatient Minor Surgery & Excision Set",
    procedureCategory: "Emergency, Dermatology & OPD Minor Surgery",
    description:
      "Gamma-sterile scalpel handle with metric millimeter ruler paired with tissue grasping forceps and dissecting shears for sterile excision.",
    companionSkus: [
      {
        sku: "WR-TF-001",
        reason: "Skin Flap Eversion: Adson Tissue Forceps 120mm",
      },
      {
        sku: "WR-SS-001",
        reason: "Undermining Margin: Metzenbaum Dissecting Scissors 145mm",
      },
    ],
  },

  // WR-SR-001: Weitlaner Self-Retaining Retractor 130mm (3x4 Blunt)
  "WR-SR-001": {
    procedureTitle: "Deep Cavity Exposure & Surgical Field Retraction",
    procedureCategory: "Spine, Vascular & Orthopedic Surgery",
    description:
      "Self-retaining ratchet retractor paired with curved dissecting scissors and bone chisel for hands-free operative visualization.",
    companionSkus: [
      {
        sku: "WR-SS-001",
        reason: "Tissue Cleavage: Metzenbaum Dissecting Scissors 145mm",
      },
      {
        sku: "WR-CO-001",
        reason: "Bone Preparation: Alexander Mastoid Chisel 180mm",
      },
    ],
  },

  // WR-PE-001: Freer Periosteal Elevator 180mm Double-Ended
  "WR-PE-001": {
    procedureTitle: "Subperiosteal Preparation & Exposure Station",
    procedureCategory: "Oral, Maxillofacial & Orthopedic Surgery",
    description:
      "Double-ended sharp/blunt Freer periosteal elevator paired with mastoid osteotome chisel and self-retaining retractor for atraumatic flap raising.",
    companionSkus: [
      {
        sku: "WR-CO-001",
        reason: "Cortical Resection: Alexander Mastoid Chisel 180mm",
      },
      {
        sku: "WR-SR-001",
        reason: "Tissue Field Clearance: Weitlaner Retractor 130mm",
      },
    ],
  },
};

/**
 * Complementary category mapping for dynamic procedural bundles
 */
const COMPLEMENTARY_CATEGORIES_MAP: Record<string, string[]> = {
  forceps: ["scissors-shears", "needle-holders"],
  "scissors-shears": ["forceps", "needle-holders"],
  "needle-holders": ["forceps", "scissors-shears"],
  retractors: ["forceps", "scissors-shears"],
  "chisel-osteotome": ["elevators", "retractors"],
  elevators: ["chisel-osteotome", "retractors"],
  "knives-scalpel": ["forceps", "scissors-shears"],
  rongeurs: ["curettes", "elevators"],
  curettes: ["rongeurs", "elevators"],
  "clamps-vascular": ["scissors-shears", "needle-holders"],
  "hook-probe": ["forceps", "scissors-shears"],
  "suction-tubes": ["forceps", "retractors"],
  "specula-dilators": ["forceps", "scissors-shears"],
};

/**
 * Evaluates similarity between two surgical instruments based on 5 calibrated facets
 */
export function calculateSimilarityScore(
  target: SimilarityTarget,
  candidate: CatalogProductView,
): SimilarityScoreResult {
  if (candidate.sku.toLowerCase() === target.sku.toLowerCase()) {
    return { score: 0, reasons: [] };
  }

  let score = 0;
  const reasons: string[] = [];

  // 1. Surgical Category & Specialty (Max 35 pts)
  const isExactCategory =
    candidate.category_slug.toLowerCase() === target.category_slug.toLowerCase();
  if (isExactCategory) {
    score += 35;
    reasons.push(`Same Surgical Category (${candidate.category_name})`);
  } else if (
    target.specialty_name &&
    candidate.specialty_name &&
    candidate.specialty_name.toLowerCase() === target.specialty_name.toLowerCase()
  ) {
    score += 18;
    reasons.push(`Matching Specialty (${candidate.specialty_name})`);
  }

  // 2. Clinical Grade Compatibility (Max 20 pts)
  if (target.clinical_grade && candidate.clinical_grade === target.clinical_grade) {
    score += 20;
    const gradeLabel =
      candidate.clinical_grade === "operating_room"
        ? "Operating Room (OR Grade)"
        : candidate.clinical_grade === "ward_clinic"
        ? "Ward & Clinic Grade"
        : "Training Grade";
    reasons.push(`Matching Clinical Grade (${gradeLabel})`);
  }

  // 3. Calibrated Length Proximity (Max 20 pts)
  if (target.length_mm != null && candidate.length_mm != null) {
    const diff = Math.abs(candidate.length_mm - target.length_mm);
    if (diff <= 15) {
      score += 20;
      reasons.push(`Close Length Dimension (Â±${diff} mm)`);
    } else if (diff <= 35) {
      score += 12;
      reasons.push(`Length Proximity (Â±${diff} mm)`);
    } else {
      const targetBracket =
        target.length_mm <= 130 ? "compact" : target.length_mm <= 180 ? "mid" : "long";
      const candBracket =
        candidate.length_mm <= 130 ? "compact" : candidate.length_mm <= 180 ? "mid" : "long";
      if (targetBracket === candBracket) {
        score += 6;
        reasons.push("Compatible Length Bracket");
      }
    }
  }

  // 4. Curvature & Profile Compatibility (Max 10 pts)
  if (
    target.curvature &&
    candidate.curvature &&
    target.curvature.toLowerCase() === candidate.curvature.toLowerCase()
  ) {
    score += 10;
    reasons.push(`Matching Profile (${candidate.curvature})`);
  }

  // 5. Metallurgy Standard (Max 10 pts)
  if (target.material_grade && candidate.material_grade) {
    const targetMat = target.material_grade.toLowerCase();
    const candMat = candidate.material_grade.toLowerCase();
    const commonAlloys = ["420", "440", "japanese", "tialn", "stainless", "titanium"];
    const matchedAlloy = commonAlloys.find(
      (alloy) => targetMat.includes(alloy) && candMat.includes(alloy),
    );
    if (matchedAlloy) {
      score += 10;
      reasons.push("Compatible Metallurgy Standard");
    }
  }

  // 6. Sterility & Reprocessing (Max 5 pts)
  if (
    target.reusable_or_single &&
    candidate.reusable_or_single &&
    target.reusable_or_single === candidate.reusable_or_single
  ) {
    score += 5;
    reasons.push(
      candidate.reusable_or_single === "reusable"
        ? "Autoclavable Reusable"
        : "Sterile Single-Use",
    );
  }

  return {
    score: Math.min(100, score),
    reasons,
  };
}

/**
 * Returns products ranked by facet similarity score
 */
export function getRelatedProductsByFacets(
  target: SimilarityTarget,
  allProducts: CatalogProductView[],
  limit = 4,
): RelatedProductItem[] {
  const scored = allProducts
    .filter((p) => p.sku.toLowerCase() !== target.sku.toLowerCase())
    .map((candidate) => {
      const { score, reasons } = calculateSimilarityScore(target, candidate);
      return {
        ...candidate,
        similarityScore: score,
        matchReasons: reasons,
      };
    });

  // Sort descending by similarityScore, then category match, then SKU
  scored.sort((a, b) => {
    if (b.similarityScore !== a.similarityScore) {
      return b.similarityScore - a.similarityScore;
    }
    const aSameCat = a.category_slug.toLowerCase() === target.category_slug.toLowerCase();
    const bSameCat = b.category_slug.toLowerCase() === target.category_slug.toLowerCase();
    if (aSameCat !== bSameCat) {
      return aSameCat ? -1 : 1;
    }
    return a.sku.localeCompare(b.sku);
  });

  return scored.slice(0, limit);
}

export type CoQuotedSourceItem =
  | CatalogProductView
  | ProductDetailView
  | BasketItem;

/**
 * Normalizes a product into a bundle co-quoted item
 */
function toCoQuotedItem(
  product: CoQuotedSourceItem,
  relationshipReason = "Primary Selected Instrument",
): CoQuotedItem {
  const isCod =
    "is_cod_eligible" in product
      ? Boolean(product.is_cod_eligible)
      : Boolean(
          "min_price_pkr" in product &&
            product.min_price_pkr != null &&
            product.min_price_pkr > 0,
        );
  const isQuoteOnly =
    "is_quote_only" in product ? Boolean(product.is_quote_only) : !isCod;

  const pricePkr =
    "min_price_pkr" in product
      ? product.min_price_pkr
      : "price_pkr" in product
      ? product.price_pkr
      : null;

  const priceUsd =
    "min_price_usd" in product
      ? product.min_price_usd
      : "price_usd" in product
      ? product.price_usd
      : 12;

  const moqVal = "moq" in product && typeof product.moq === "number" ? product.moq : 1;
  const packVal =
    "pack_size" in product && typeof product.pack_size === "number"
      ? product.pack_size
      : 1;

  return {
    id: `co-${product.sku}`,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    category_name: product.category_name,
    category_slug: product.category_slug,
    clinical_grade: product.clinical_grade,
    primary_image_url: product.primary_image_url,
    length_mm: product.length_mm,
    price_pkr: pricePkr ?? null,
    price_usd: priceUsd ?? 12,
    is_cod_eligible: isCod,
    is_quote_only: isQuoteOnly,
    moq: moqVal,
    pack_size: packVal,
    selected_size_label: product.length_mm ? `${product.length_mm} mm` : "Standard",
    relationshipReason,
  };
}

/**
 * Generates or retrieves the co-quoted affinity bundle for a surgical instrument
 */
export function getCoQuotedBundle(
  product: CoQuotedSourceItem,
  allProducts: CatalogProductView[],
): CoQuotedBundle {
  const anchorItem = toCoQuotedItem(product, "Primary Surgical Instrument");
  const affinityEntry = CLINICAL_AFFINITY_DICTIONARY[product.sku];

  let companionItems: CoQuotedItem[] = [];
  let bundleTitle = "Complementary Surgical Tray Set";
  let bundleDescription =
    "Frequently co-quoted procedural instruments configured to match operating theatre workflows.";
  const specialtyName = "specialty_name" in product ? product.specialty_name : undefined;
  let procedureCategory = specialtyName || product.category_name;

  if (affinityEntry) {
    bundleTitle = affinityEntry.procedureTitle;
    bundleDescription = affinityEntry.description;
    procedureCategory = affinityEntry.procedureCategory;

    // Locate matching products in catalog
    companionItems = affinityEntry.companionSkus
      .map(({ sku, reason }) => {
        const found = allProducts.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
        if (!found) return null;
        return toCoQuotedItem(found, reason);
      })
      .filter((item): item is CoQuotedItem => item !== null);
  }

  // Dynamic procedural fallback if dictionary entry is missing or companions not found
  if (companionItems.length === 0) {
    const complementCats = COMPLEMENTARY_CATEGORIES_MAP[product.category_slug] || [];
    const candidates: CatalogProductView[] = [];

    // Search complementary categories first
    for (const catSlug of complementCats) {
      const match = allProducts.find(
        (p) =>
          p.sku.toLowerCase() !== product.sku.toLowerCase() &&
          p.category_slug.toLowerCase() === catSlug.toLowerCase(),
      );
      if (match && !candidates.some((c) => c.sku === match.sku)) {
        candidates.push(match);
      }
      if (candidates.length >= 2) break;
    }

    // If still need items, take highest scoring from related facets
    if (candidates.length < 2) {
      const related = getRelatedProductsByFacets(product, allProducts, 4);
      for (const rel of related) {
        if (!candidates.some((c) => c.sku === rel.sku)) {
          candidates.push(rel);
        }
        if (candidates.length >= 2) break;
      }
    }

    companionItems = candidates.map((cand, idx) =>
      toCoQuotedItem(
        cand,
        idx === 0
          ? `Procedural Complement: ${cand.category_name}`
          : `Secondary Accessory: ${cand.category_name}`,
      ),
    );

    bundleTitle = `${product.category_name} Procedural Companion Set`;
    bundleDescription = `Clinically calibrated companion instruments commonly ordered together for ${product.category_name} procedures.`;
  }

  // Calculate bundle finances
  const allItems = [anchorItem, ...companionItems];
  const allCodEligible = allItems.every((it) => it.is_cod_eligible && it.price_pkr != null);
  const totalPricePkr = allCodEligible
    ? allItems.reduce((acc, it) => acc + (it.price_pkr || 0), 0)
    : null;
  const totalPriceUsd = allItems.reduce((acc, it) => acc + (it.price_usd || 0), 0);
  const hasQuoteOnlyItems = allItems.some((it) => it.is_quote_only);

  return {
    anchorItem,
    companionItems,
    bundleTitle,
    bundleDescription,
    procedureCategory,
    totalItemsCount: allItems.length,
    allCodEligible,
    totalPricePkr,
    totalPriceUsd,
    hasQuoteOnlyItems,
  };
}

/**
 * Returns complementary instrument recommendations based on current basket contents
 */
export function getComplementarySuggestions(
  basketItems: BasketItem[],
  allProducts: CatalogProductView[],
  limit = 2,
): CoQuotedItem[] {
  if (basketItems.length === 0 || allProducts.length === 0) {
    return [];
  }

  const existingSkus = new Set(basketItems.map((b) => b.sku.toLowerCase()));
  const suggestions: CoQuotedItem[] = [];

  for (const item of basketItems) {
    const bundle = getCoQuotedBundle(item, allProducts);
    for (const companion of bundle.companionItems) {
      if (
        !existingSkus.has(companion.sku.toLowerCase()) &&
        !suggestions.some((s) => s.sku.toLowerCase() === companion.sku.toLowerCase())
      ) {
        suggestions.push(companion);
      }
      if (suggestions.length >= limit) {
        return suggestions;
      }
    }
  }

  // If still need suggestions, find related to first basket item
  if (suggestions.length < limit && basketItems[0]) {
    const first = basketItems[0];
    const target: SimilarityTarget = {
      sku: first.sku,
      category_slug: first.category_slug,
      category_name: first.category_name,
      clinical_grade: first.clinical_grade,
      length_mm: first.length_mm,
    };
    const related = getRelatedProductsByFacets(target, allProducts, 6);
    for (const rel of related) {
      if (
        !existingSkus.has(rel.sku.toLowerCase()) &&
        !suggestions.some((s) => s.sku.toLowerCase() === rel.sku.toLowerCase())
      ) {
        suggestions.push(
          toCoQuotedItem(rel, `Recommended Match for ${basketItems[0].name}`),
        );
      }
      if (suggestions.length >= limit) {
        break;
      }
    }
  }

  return suggestions.slice(0, limit);
}

/**
 * Queries Supabase database for real co-quoted product occurrences.
 * Falls back safely to null if Supabase is offline or unconfigured.
 */
export async function fetchCoQuotedProductsFromSupabase(
  skuOrId: string,
  limit = 4,
): Promise<CatalogProductView[] | null> {
  if (!isSupabaseConfigured() || !supabase) {
    return null;
  }

  const queryPromise = (async (): Promise<CatalogProductView[] | null> => {
    try {
      // 1. Fetch quote_ids containing this instrument SKU
      const { data: quoteRows, error: quoteErr } = await supabase
        .from("quote_items")
        .select("quote_id")
        .eq("sku", skuOrId);

      if (quoteErr || !quoteRows || quoteRows.length === 0) {
        return null;
      }

      const quoteIds = Array.from(
        new Set(
          quoteRows
            .map((r: { quote_id: string }) => r.quote_id)
            .filter((id: string) => Boolean(id)),
        ),
      );

      if (quoteIds.length === 0) {
        return null;
      }

      // 2. Fetch other instruments in those same quote dossiers
      const { data: companionRows, error: compErr } = await supabase
        .from("quote_items")
        .select("sku")
        .in("quote_id", quoteIds)
        .neq("sku", skuOrId);

      if (compErr || !companionRows || companionRows.length === 0) {
        return null;
      }

      // Count frequency of each companion SKU
      const frequencies: Record<string, number> = {};
      for (const row of companionRows as Array<{ sku: string }>) {
        frequencies[row.sku] = (frequencies[row.sku] || 0) + 1;
      }

      // Sort by frequency descending
      const sortedSkus = Object.keys(frequencies)
        .sort((a, b) => (frequencies[b] ?? 0) - (frequencies[a] ?? 0))
        .slice(0, limit);

      if (sortedSkus.length === 0) {
        return null;
      }

      // 3. Hydrate against products table
      const { data: productsData, error: prodErr } = await supabase
        .from("catalog_search_view")
        .select("*")
        .in("sku", sortedSkus);

      if (prodErr || !productsData || productsData.length === 0) {
        return null;
      }

      return productsData as unknown as CatalogProductView[];
    } catch (err) {
      console.warn("fetchCoQuotedProductsFromSupabase failed, falling back to local affinity:", err);
      return null;
    }
  })();

  const timeoutPromise = new Promise<null>((resolve) =>
    setTimeout(() => resolve(null), 1500)
  );

  return Promise.race([queryPromise, timeoutPromise]);
}

