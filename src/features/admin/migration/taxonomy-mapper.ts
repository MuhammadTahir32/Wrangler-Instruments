/**
 * Surgical Taxonomy & Procurement Facets Mapper
 * Wrangler Surgical Instruments · P7-01
 * Matches TAXONOMY-AND-FACETS.md & data/taxonomy.json
 * Strict TypeScript: Zero `any` policy
 */

export interface CategoryDefinition {
  id: number;
  slug: string;
  name: string;
  column: number;
}

/**
 * The 28 Official Categories from data/taxonomy.json
 */
export const OFFICIAL_CATEGORIES: CategoryDefinition[] = [
  { id: 1, slug: "biopsy-instruments", name: "Biopsy Instruments", column: 1 },
  { id: 2, slug: "curettes", name: "Curettes", column: 1 },
  { id: 3, slug: "extractors", name: "Extractors", column: 1 },
  { id: 4, slug: "instrument-accessories", name: "Instrument Accessories", column: 1 },
  { id: 5, slug: "needle-holders", name: "Needle Holders", column: 1 },
  { id: 6, slug: "retractors", name: "Retractors", column: 1 },
  { id: 7, slug: "sounds", name: "Sounds", column: 1 },
  { id: 8, slug: "calipers", name: "Calipers", column: 2 },
  { id: 9, slug: "cutters-pliers", name: "Cutters & Pliers", column: 2 },
  { id: 10, slug: "forceps", name: "Forceps", column: 2 },
  { id: 11, slug: "knives-scalpel", name: "Knives & Scalpel", column: 2 },
  { id: 12, slug: "knives-blades", name: "Knives & Blades", column: 2 },
  { id: 13, slug: "probes", name: "Probes", column: 2 },
  { id: 14, slug: "rongeurs", name: "Rongeurs", column: 2 },
  { id: 15, slug: "chisel-osteotome", name: "Chisel & Osteotome", column: 3 },
  { id: 16, slug: "dilators", name: "Dilators", column: 3 },
  { id: 17, slug: "hammers-mallets", name: "Hammers & Mallets", column: 3 },
  { id: 18, slug: "lid-plate", name: "Lid Plate", column: 3 },
  { id: 19, slug: "punches-snare", name: "Punches & Snare", column: 3 },
  { id: 20, slug: "scalpel", name: "Scalpel", column: 3 },
  { id: 21, slug: "suction-tubes", name: "Suction Tubes", column: 3 },
  { id: 22, slug: "clamps", name: "Clamps", column: 4 },
  { id: 23, slug: "elevators", name: "Elevators", column: 4 },
  { id: 24, slug: "hooks", name: "Hooks", column: 4 },
  { id: 25, slug: "mirrors", name: "Mirrors", column: 4 },
  { id: 26, slug: "raspatory", name: "Raspatory", column: 4 },
  { id: 27, slug: "scissors-shears", name: "Scissors & Shears", column: 4 },
  { id: 28, slug: "tongue-depressor", name: "Tongue Depressor", column: 4 },
];

const CATEGORY_MAP = new Map<string, CategoryDefinition>();
for (const cat of OFFICIAL_CATEGORIES) {
  CATEGORY_MAP.set(cat.slug, cat);
  CATEGORY_MAP.set(cat.name.toLowerCase(), cat);
}

/**
 * Resolves legacy WooCommerce categories or breadcrumbs into one of the 28 official categories
 */
export function resolveOfficialCategory(
  rawCategoryString: string,
  instrumentName = ""
): CategoryDefinition {
  const combined = `${rawCategoryString} ${instrumentName}`.toLowerCase();

  // 1. Exact match on slug or name
  const cleanCat = rawCategoryString.trim().toLowerCase();
  const directMatch = CATEGORY_MAP.get(cleanCat);
  if (directMatch) return directMatch;

  // 2. Rule-based hierarchy mapping
  if (/needle\s*holder/i.test(combined)) {
    return CATEGORY_MAP.get("needle-holders")!;
  }
  if (/scissors|shears|tenotomy/i.test(combined)) {
    return CATEGORY_MAP.get("scissors-shears")!;
  }
  if (/retractor|weitlaner|speculum|wound\s*hook/i.test(combined)) {
    return CATEGORY_MAP.get("retractors")!;
  }
  if (/chisel|osteotome|gouge|mastoid\s*chisel/i.test(combined)) {
    return CATEGORY_MAP.get("chisel-osteotome")!;
  }
  if (/rongeur|bone\s*cutter|bone\s*holding/i.test(combined)) {
    return CATEGORY_MAP.get("rongeurs")!;
  }
  if (/elevator|periosteal|freer/i.test(combined)) {
    return CATEGORY_MAP.get("elevators")!;
  }
  if (/scalpel\s*blade|surgical\s*blade/i.test(combined)) {
    return CATEGORY_MAP.get("knives-blades")!;
  }
  if (/scalpel\s*handle|susi.*handle|knife.*handle/i.test(combined)) {
    return CATEGORY_MAP.get("knives-scalpel")!;
  }
  if (/\bscalpel\b/i.test(combined)) {
    return CATEGORY_MAP.get("scalpel")!;
  }
  if (/clamp|bulldog|hemostatic\s*clamp|towel\s*clamp/i.test(combined)) {
    return CATEGORY_MAP.get("clamps")!;
  }
  if (/forceps|tweezer|adson|hemostat|mosquito|babcock/i.test(combined)) {
    return CATEGORY_MAP.get("forceps")!;
  }
  if (/hammer|mallet/i.test(combined)) {
    return CATEGORY_MAP.get("hammers-mallets")!;
  }
  if (/curette|curet/i.test(combined)) {
    return CATEGORY_MAP.get("curettes")!;
  }
  if (/caliper|castroviejo/i.test(combined)) {
    return CATEGORY_MAP.get("calipers")!;
  }
  if (/cutter|pliers|wire\s*cutter|pin\s*cutter/i.test(combined)) {
    return CATEGORY_MAP.get("cutters-pliers")!;
  }
  if (/biopsy|punch\s*biopsy/i.test(combined)) {
    return CATEGORY_MAP.get("biopsy-instruments")!;
  }
  if (/probe|director/i.test(combined)) {
    return CATEGORY_MAP.get("probes")!;
  }
  if (/sound|uterine\s*sound|urethral\s*sound/i.test(combined)) {
    return CATEGORY_MAP.get("sounds")!;
  }
  if (/suction|frazier|yankauer|cannula/i.test(combined)) {
    return CATEGORY_MAP.get("suction-tubes")!;
  }
  if (/hook|nerve\s*hook|dura\s*hook/i.test(combined)) {
    return CATEGORY_MAP.get("hooks")!;
  }
  if (/mirror|laryngeal\s*mirror/i.test(combined)) {
    return CATEGORY_MAP.get("mirrors")!;
  }
  if (/raspatory/i.test(combined)) {
    return CATEGORY_MAP.get("raspatory")!;
  }
  if (/tongue\s*depressor/i.test(combined)) {
    return CATEGORY_MAP.get("tongue-depressor")!;
  }
  if (/dilator|hegar|cervical\s*dilator/i.test(combined)) {
    return CATEGORY_MAP.get("dilators")!;
  }
  if (/lid\s*plate/i.test(combined)) {
    return CATEGORY_MAP.get("lid-plate")!;
  }
  if (/punch|snare/i.test(combined)) {
    return CATEGORY_MAP.get("punches-snare")!;
  }
  if (/extractor/i.test(combined)) {
    return CATEGORY_MAP.get("extractors")!;
  }
  if (/accessories|accessory|tray|container|sterilization/i.test(combined)) {
    return CATEGORY_MAP.get("instrument-accessories")!;
  }

  // Default fallback: Forceps (most common general surgical classification)
  return CATEGORY_MAP.get("forceps")!;
}

/**
 * Extracts and classifies the 11 procurement facets from text and raw row data
 */
export function extractProcurementFacets(
  name: string,
  rawAttributes: Record<string, unknown> = {}
): {
  grade: string;
  material: string;
  sterility: string;
  application: string;
  style: string;
  tipStyle: string;
  tipType: string;
  brand: string;
} {
  const text = `${name} ${JSON.stringify(rawAttributes)}`.toLowerCase();

  // 1. Grade
  let grade = "Surgical";
  if (/single[- ]use|disposable|susi/i.test(text)) {
    grade = "Disposable Single Use";
  } else if (/triple[- ]forged|triple forged premium/i.test(text)) {
    grade = "Triple Forged Premium";
  } else if (/val or|super cut|black line/i.test(text)) {
    grade = "Val OR";
  } else if (/superior|gold line|tungsten|tc gold|\bgold\b/i.test(text)) {
    grade = "Superior";
  }

  // 2. Material
  let material = "German Stainless Steel (AISI 420/440)";
  if (/tialn|cantabra|coated/i.test(text)) {
    material = "Cantabra TiAlN Coated";
  } else if (/titanium|ti-6al-4v/i.test(text)) {
    material = "Titanium Alloy";
  } else if (/japanese|japan steel/i.test(text)) {
    material = "Japanese Stainless Steel";
  } else if (/standard|aisi 304/i.test(text)) {
    material = "Standard Surgical Stainless";
  }

  // 3. Sterility
  let sterility = "Non-sterile";
  if (/sterile pouch|sterile pack|gamma irradiated/i.test(text)) {
    sterility = "Sterile";
  } else if (/autoclave|sterilizable|steam/i.test(text)) {
    sterility = "Sterilizable Autoclave";
  }

  // 4. Clinical Application
  let application = "General Surgery";
  if (/plastic|reconstructive/i.test(text)) {
    application = "Plastic & Reconstructive Surgery";
  } else if (/cardio|vascular|thoracic/i.test(text)) {
    application = "Cardiovascular & Thoracic Surgery";
  } else if (/ortho|spine|bone|fracture/i.test(text)) {
    application = "Orthopedic & Spine Surgery";
  } else if (/ent|ear|nose|throat|mastoid/i.test(text)) {
    application = "ENT & Otology Surgery";
  } else if (/neuro|electrosurgery|brain/i.test(text)) {
    application = "Neurosurgery & Electrosurgery";
  } else if (/ophthalm|eye|corneal/i.test(text)) {
    application = "Ophthalmic Surgery";
  } else if (/oral|maxillo|dental/i.test(text)) {
    application = "Oral, Maxillofacial & ENT";
  } else if (/ob\/gyn|gynecol|obstetric|uterine/i.test(text)) {
    application = "OB/GYN & Women's Health";
  } else if (/urolog/i.test(text)) {
    application = "Urology Surgery";
  }

  // 5. Style
  let style = "Straight";
  if (/curved/i.test(text)) {
    style = "Curved";
  } else if (/bayonet/i.test(text)) {
    style = "Bayonet";
  } else if (/angled/i.test(text)) {
    style = "Angled";
  } else if (/double[- ]ended/i.test(text)) {
    style = "Straight Double-Ended";
  } else if (/self[- ]retaining|ratchet/i.test(text)) {
    style = "Self-Retaining Ratchet";
  }

  // 6. Tip Style
  let tipStyle = "Standard";
  if (/delicate/i.test(text)) {
    tipStyle = "Delicate";
  } else if (/blunt\/blunt|blunt/i.test(text)) {
    tipStyle = "Blunt/Blunt";
  } else if (/sharp\/blunt/i.test(text)) {
    tipStyle = "Sharp/Blunt";
  } else if (/sharp\/sharp|sharp/i.test(text)) {
    tipStyle = "Sharp/Sharp";
  } else if (/beveled/i.test(text)) {
    tipStyle = "Beveled";
  } else if (/serrated/i.test(text)) {
    tipStyle = "Serrated";
  } else if (/#3 fitment|#3 handle/i.test(text)) {
    tipStyle = "Standard #3 Fitment";
  } else if (/#4 fitment|#4 handle/i.test(text)) {
    tipStyle = "Standard #4 Fitment";
  }

  // 7. Tip Type
  let tipType = "Plain";
  if (/tc gold|tungsten carbide|tc insert/i.test(text)) {
    tipType = "TC Gold (Tungsten Carbide Inserts)";
  } else if (/1x2 teeth|1 x 2/i.test(text)) {
    tipType = "1x2 Teeth";
  } else if (/2x3 teeth|2 x 3/i.test(text)) {
    tipType = "2x3 Teeth";
  } else if (/cross[- ]serrated/i.test(text)) {
    tipType = "Cross-Serrated";
  } else if (/tialn|non[- ]stick/i.test(text)) {
    tipType = "Non-Stick TiAlN";
  } else if (/prongs|3x4/i.test(text)) {
    tipType = "3x4 Sharp/Blunt Prongs";
  }

  return {
    grade,
    material,
    sterility,
    application,
    style,
    tipStyle,
    tipType,
    brand: "Wrangler",
  };
}
