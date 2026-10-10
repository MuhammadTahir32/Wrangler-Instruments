/**
 * 30-SKU Hero Instrument Spot-Check Verification Matrix
 * Wrangler Surgical Instruments · P7-03
 * Matches PHOTOGRAPHY-AND-SHOOT-LIST.md §4
 * Strict TypeScript: Zero `any` policy
 */

import { NormalizedProductRecord } from "./importer-types";
import { SpotCheckInstrument } from "./qa-types";

/**
 * Definition of the 30 priority hero instruments defined in PHOTOGRAPHY-AND-SHOOT-LIST.md §4
 */
export const HERO_30_SPECIFICATIONS: Omit<SpotCheckInstrument, "status" | "checks">[] = [
  // A. Cutting & Dissecting (8 SKUs)
  {
    sku: "WR-SC-001",
    name: "Metzenbaum Scissors 145mm Curved",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 145,
    isHero: true,
  },
  {
    sku: "WR-SC-002",
    name: "Mayo Dissecting Scissors 170mm Straight",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 170,
    isHero: true,
  },
  {
    sku: "WR-SC-003",
    name: "Iris Micro-Scissors 115mm Curved",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 115,
    isHero: true,
  },
  {
    sku: "WR-SC-004",
    name: "Lister Bandage Scissors 180mm",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-SC-005",
    name: "SUSI Single-Use Scalpel Handle #3 with Metric Ruler",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 140,
    isHero: true,
  },
  {
    sku: "WR-SC-006",
    name: "Alexander Mastoid Chisel 180mm (6mm)",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-SC-007",
    name: "Kerrison Bone Rongeur 200mm (3mm up-cut 40°)",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 200,
    isHero: true,
  },
  {
    sku: "WR-SC-008",
    name: "Liston Bone Cutting Forceps 190mm Straight",
    specialty: "Cutting & Dissecting",
    expectedLengthMm: 190,
    isHero: true,
  },

  // B. Holding & Clamping (8 SKUs)
  {
    sku: "WR-FC-001",
    name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
    specialty: "Holding & Clamping",
    expectedLengthMm: 120,
    isHero: true,
  },
  {
    sku: "WR-FC-002",
    name: "Adson Micro-Dressing Forceps 120mm (Plain Serrated)",
    specialty: "Holding & Clamping",
    expectedLengthMm: 120,
    isHero: true,
  },
  {
    sku: "WR-FC-003",
    name: "DeBakey Atraumatic Vascular Forceps 200mm (2.0mm tip)",
    specialty: "Holding & Clamping",
    expectedLengthMm: 200,
    isHero: true,
  },
  {
    sku: "WR-FC-004",
    name: "Mayo-Hegar Needle Holder 180mm TC Gold",
    specialty: "Holding & Clamping",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-FC-005",
    name: "Castroviejo Micro Needle Holder 140mm Curved with Lock",
    specialty: "Holding & Clamping",
    expectedLengthMm: 140,
    isHero: true,
  },
  {
    sku: "WR-FC-006",
    name: "Halsted Mosquito Hemostatic Forceps 125mm Curved",
    specialty: "Holding & Clamping",
    expectedLengthMm: 125,
    isHero: true,
  },
  {
    sku: "WR-FC-007",
    name: "Kelly Hemostatic Forceps 140mm Straight",
    specialty: "Holding & Clamping",
    expectedLengthMm: 140,
    isHero: true,
  },
  {
    sku: "WR-FC-008",
    name: "Allis Intestinal Tissue Forceps 150mm (4x5 Teeth)",
    specialty: "Holding & Clamping",
    expectedLengthMm: 150,
    isHero: true,
  },

  // C. Exposure & Access (7 SKUs)
  {
    sku: "WR-RT-001",
    name: "Weitlaner Self-Retaining Retractor 130mm (3x4 Blunt Prongs)",
    specialty: "Exposure & Access",
    expectedLengthMm: 130,
    isHero: true,
  },
  {
    sku: "WR-RT-002",
    name: "Gelpi Spine Retractor 175mm Sharp",
    specialty: "Exposure & Access",
    expectedLengthMm: 175,
    isHero: true,
  },
  {
    sku: "WR-RT-003",
    name: "Senn-Miller Retractor 160mm Double-Ended (3 Prongs / Blunt Blade)",
    specialty: "Exposure & Access",
    expectedLengthMm: 160,
    isHero: true,
  },
  {
    sku: "WR-RT-004",
    name: "Freer Periosteal Elevator 180mm Double-Ended (Sharp/Blunt)",
    specialty: "Exposure & Access",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-RT-005",
    name: "Yankauer Suction Tube 270mm with Removable Tip",
    specialty: "Exposure & Access",
    expectedLengthMm: 270,
    isHero: true,
  },
  {
    sku: "WR-RT-006",
    name: "Frazier Suction Cannula 180mm (10 French with Finger Cutoff)",
    specialty: "Exposure & Access",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-RT-007",
    name: "Cushing Brain Spatula / Retractor 200mm (Flexible)",
    specialty: "Exposure & Access",
    expectedLengthMm: 200,
    isHero: true,
  },

  // D. Electrosurgery & Advanced Solutions (4 SKUs)
  {
    sku: "WR-ES-001",
    name: "Cantabra TiAlN Coated Bipolar Forceps 200mm Bayonet",
    specialty: "Electrosurgery & Advanced",
    expectedLengthMm: 200,
    isHero: true,
  },
  {
    sku: "WR-ES-002",
    name: "Non-Stick Bipolar Forceps 180mm Straight (Jeweler 0.5mm tip)",
    specialty: "Electrosurgery & Advanced",
    expectedLengthMm: 180,
    isHero: true,
  },
  {
    sku: "WR-ES-003",
    name: "Monopolar Electrosurgical Knife Electrode (Hex lock, standard)",
    specialty: "Electrosurgery & Advanced",
    expectedLengthMm: 165,
    isHero: true,
  },
  {
    sku: "WR-ES-004",
    name: "Triple-Forged SUSI Procedure Pack Scissors (Sterile pouch)",
    specialty: "Electrosurgery & Advanced",
    expectedLengthMm: 145,
    isHero: true,
  },

  // E. Probing & Diagnostic (3 SKUs)
  {
    sku: "WR-PD-001",
    name: "Castroviejo Surgical Caliper 85mm (0–20mm scale)",
    specialty: "Probing & Diagnostic",
    expectedLengthMm: 85,
    isHero: true,
  },
  {
    sku: "WR-PD-002",
    name: "Bowman Lacrimal Probe 130mm Double-Ended",
    specialty: "Probing & Diagnostic",
    expectedLengthMm: 130,
    isHero: true,
  },
  {
    sku: "WR-PD-003",
    name: "Cottle Bone Mallet 190mm (Lead filled, 300g)",
    specialty: "Probing & Diagnostic",
    expectedLengthMm: 190,
    isHero: true,
  },
];

/**
 * Executes systematic audit of the 30 priority hero instruments against imported records
 */
export function executeSpotCheck(records: NormalizedProductRecord[]): SpotCheckInstrument[] {
  return HERO_30_SPECIFICATIONS.map((spec) => {
    // Attempt matching by exact SKU, normalized SKU, or name eponym similarity
    const matched = records.find((r) => {
      if (r.sku.toUpperCase() === spec.sku.toUpperCase()) return true;
      // Match by root words (e.g., "Metzenbaum" + "145")
      const lowerRecName = r.name.toLowerCase();
      const lowerSpecName = spec.name.toLowerCase();
      const specKeywords = lowerSpecName.split(" ").filter((w) => w.length > 3);
      const matchesKeyword = specKeywords.some((kw) => lowerRecName.includes(kw));
      return matchesKeyword && (!spec.expectedLengthMm || r.lengthMm === spec.expectedLengthMm);
    });

    const hasValidSku = Boolean(matched && matched.sku.trim().length >= 3);
    const hasTitle = Boolean(matched && matched.name.trim().length >= 5);
    const hasCategory = Boolean(matched && matched.categorySlug && matched.categorySlug.length > 0);
    const hasDimension = Boolean(matched && (matched.lengthMm || matched.lengthInch));
    const hasImage = Boolean(matched && matched.imageUrls && matched.imageUrls.length > 0);
    const hasCertification = Boolean(matched && matched.certifications && matched.certifications.length > 0);

    const checkCount = [
      hasValidSku,
      hasTitle,
      hasCategory,
      hasDimension,
      hasImage,
      hasCertification,
    ].filter(Boolean).length;

    let status: "passed" | "warning" | "failed" = "passed";
    let notes = "Verified against master clinical spec";

    if (!matched) {
      status = "failed";
      notes = "Item missing from import dataset";
    } else if (checkCount < 4) {
      status = "failed";
      notes = "Multiple mandatory clinical fields missing";
    } else if (checkCount < 6) {
      status = "warning";
      notes = "Missing non-critical fields (e.g. image or certificate)";
    }

    return {
      sku: spec.sku,
      name: spec.name,
      specialty: spec.specialty,
      expectedLengthMm: spec.expectedLengthMm,
      isHero: spec.isHero,
      status,
      checks: {
        hasValidSku,
        hasTitle,
        hasCategory,
        hasDimension,
        hasImage,
        hasCertification,
      },
      matchedRecordSku: matched?.sku,
      notes,
    };
  });
}
