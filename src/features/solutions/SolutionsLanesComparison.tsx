import React, { useState } from "react";
import { Check } from "lucide-react";
import { Eyebrow } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface SolutionLane {
  id: "susi" | "reusable" | "cantabra";
  name: string;
  badge: string;
  badgeColor: "petrol" | "tungsten" | "steel";
  tagline: string;
  metallurgy: string;
  sterility: string;
  mdrClassification: string;
  reprocessingLiability: string;
  traceability: string;
  cycleLifespan: string;
  clinicalSetting: string;
  procurementModel: string;
  recommendedFor: string[];
  notRecommendedFor: string[];
  ctaText: string;
  ctaHref: string;
}

export const SOLUTION_LANES: SolutionLane[] = [
  {
    id: "susi",
    name: "SUSI™ Single-Use Sterile",
    badge: "Class Is Sterile",
    badgeColor: "petrol",
    tagline: "Sterile individually pouched instruments eliminating autoclave decontamination liability.",
    metallurgy: "High-Grade Surgical Stainless (AISI 410 / 420)",
    sterility: "Terminally Sterile (ISO 11137 Gamma Radiation 25 kGy)",
    mdrClassification: "EU MDR 2017/745 Class Is (Sterile Measuring/Cutting)",
    reprocessingLiability: "Zero CSSD Reprocessing (Single-patient disposal)",
    traceability: "Individual GS1-128 DataMatrix Barcode on Peel Pouch",
    cycleLifespan: "1 Procedure (Guaranteed 100% factory-sharp edge)",
    clinicalSetting: "Outpatient surgery, emergency wards, field hospitals & day clinics",
    procurementModel: "High-volume bulk carton supply (50–500 units/box)",
    recommendedFor: [
      "Clinics without high-capacity steam autoclave CSSD",
      "Procedures with high transmissible prion / infectious liability",
      "Urgent suture packs and minor outpatient interventions",
      "Off-site surgical facilities and military/field medicine",
    ],
    notRecommendedFor: [
      "Ultra-heavy orthopaedic reaming or joint reconstruction",
      "Procedures demanding micro-tungsten carbide jaw inserts",
    ],
    ctaText: "Explore SUSI Catalog",
    ctaHref: "/products?grade=Disposable+Single+Use",
  },
  {
    id: "reusable",
    name: "Triple-Forged™ Reusable",
    badge: "Flagship Reusable",
    badgeColor: "tungsten",
    tagline: "Martensitic drop-forged instruments built for 500+ autoclave cycles at 134°C.",
    metallurgy: "German AISI 420 Martensitic Stainless Steel",
    sterility: "Supplied Non-Sterile (Validated for steam autoclaving)",
    mdrClassification: "EU MDR 2017/745 Class I & Class IIa Reusable",
    reprocessingLiability: "Standard Hospital CSSD Cleaning, Lapping & Sterilization",
    traceability: "Direct Fiber-Laser Annealed UDI (ASTM F1089 compliant)",
    cycleLifespan: "500+ Validated Autoclave Cycles (50–54 HRC)",
    clinicalSetting: "Main hospital operating theatres, cardiovascular & neurosurgery",
    procurementModel: "Institutional hospital procurement & custom set tenders",
    recommendedFor: [
      "Hospital surgical suites with accredited Central Sterile Supply (CSSD)",
      "High-precision specialty surgery (cardiac, vascular, neuro, plastic)",
      "Custom surgeon preference sets and hospital tray replenishment",
      "Institutions optimizing lowest cost-per-procedure over 5+ years",
    ],
    notRecommendedFor: [
      "Rapid outpatient environments lacking validated decontamination logs",
      "Single-procedure ambulatory centers without sterile processing staff",
    ],
    ctaText: "Explore Reusable Sets",
    ctaHref: "/products?grade=Triple+Forged+Premium",
  },
  {
    id: "cantabra",
    name: "Cantabra™ Electrosurgical",
    badge: "High-Frequency Tech",
    badgeColor: "steel",
    tagline: "Silver alloy heat-dissipation tips with TiAlN ceramic coating preventing tissue eschar adhesion.",
    metallurgy: "Conductive Alloy Core with TiAlN Ceramic Insulation",
    sterility: "Supplied Non-Sterile (Autoclavable up to 134°C)",
    mdrClassification: "EU MDR 2017/745 Class IIb Active Surgical Device",
    reprocessingLiability: "Dedicated electrosurgical cleaning protocol (Non-abrasive)",
    traceability: "High-contrast dielectric laser marking with lot tracking",
    cycleLifespan: "150+ Validated Coagulation Cycles (3 kV Dielectric test)",
    clinicalSetting: "Advanced laparoscopy, microsurgery & minimally invasive coagulation",
    procurementModel: "Surgeon-preference SKU ordering & OEM generator cord compatibility",
    recommendedFor: [
      "Minimally invasive diathermy with minimal lateral thermal spread",
      "Delicate neurosurgical and spinal micro-hemostasis",
      "Surgeons encountering tissue stick and eschar buildup with standard forceps",
      "Universal compatibility with Valleylab, Erbe, and Bovie generators",
    ],
    notRecommendedFor: [
      "Standard non-energized tissue dissection or basic suture removal",
      "Abrasive ultrasonic cleaning baths that damage dielectric coating",
    ],
    ctaText: "Explore Electrosurgery",
    ctaHref: "/solutions/electrosurgery",
  },
];

/**
 * SolutionsLanesComparison — Calibrated Procurement Lanes Matrix
 * Provides a side-by-side technical evaluation across SUSI, Reusable, and Electrosurgical lines.
 */
export function SolutionsLanesComparison(): React.JSX.Element {
  const [activeMobileLaneId, setActiveMobileLaneId] = useState<"susi" | "reusable" | "cantabra">("susi");

  const activeMobileLane =
    SOLUTION_LANES.find((l) => l.id === activeMobileLaneId) ?? SOLUTION_LANES[0]!;

  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="solutions-lanes-container">
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-3xl space-y-3 mb-10">
          <Eyebrow index="COMPARISON" variant="petrol">
            CLINICAL PROCUREMENT MATRIX
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            Compare Our Manufacturing Lanes.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            Every surgical environment balances sterilization infrastructure, infection liability, and procedural economics differently. Select the exact instrument architecture designed for your hospital.
          </p>
        </div>
      </Reveal>

      {/* Mobile / Tablet Tab Selector (hidden on xl screens) */}
      <div className="xl:hidden mb-8">
        <div className="flex border border-[var(--border-default)] bg-[var(--surface-muted)] p-1" role="tablist">
          {SOLUTION_LANES.map((lane) => {
            const isSelected = lane.id === activeMobileLaneId;
            return (
              <button
                key={lane.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveMobileLaneId(lane.id)}
                className={`flex-1 py-2 px-3 text-xs font-mono font-semibold uppercase tracking-wider text-center transition-all ${
                  isSelected
                    ? "bg-[var(--surface)] text-[var(--color-petrol-700)] shadow-sm border border-[var(--border-default)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {lane.id === "susi" ? "SUSI™" : lane.id === "reusable" ? "Reusable" : "Cantabra"}
              </button>
            );
          })}
        </div>

        {/* Mobile Single Card View */}
        <div className="mt-4 p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
              {activeMobileLane.badge}
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-600)]">
              {activeMobileLane.mdrClassification}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold font-heading text-[var(--text-primary)]">
              {activeMobileLane.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {activeMobileLane.tagline}
            </p>
          </div>

          {/* Technical Spec Stack */}
          <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)] text-xs font-mono">
            <div>
              <span className="text-[var(--text-muted)] block">Base Metallurgy:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeMobileLane.metallurgy}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Sterilization Status:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeMobileLane.sterility}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">CSSD Decontamination Liability:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeMobileLane.reprocessingLiability}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Lifespan / Performance:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeMobileLane.cycleLifespan}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Traceability & UDI:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeMobileLane.traceability}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
              Optimal Indications:
            </h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {activeMobileLane.recommendedFor.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--color-success-solid)] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4">
            <a
              href={activeMobileLane.ctaHref}
              className="block w-full text-center py-2.5 px-4 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors"
            >
              {activeMobileLane.ctaText}
            </a>
          </div>
        </div>
      </div>

      {/* Desktop 3-Column Calibrated Grid (xl screens) */}
      <div className="hidden xl:grid grid-cols-3 gap-6">
        {SOLUTION_LANES.map((lane) => {
          const isFeatured = lane.id === "susi";
          return (
            <div
              key={lane.id}
              className={`p-7 bg-[var(--surface)] border transition-all flex flex-col justify-between space-y-6 ${
                isFeatured
                  ? "border-[var(--color-petrol-500)] ring-1 ring-[var(--color-petrol-500)]/30 shadow-md"
                  : "border-[var(--border-default)] hover:border-[var(--color-petrol-400)]"
              }`}
            >
              <div className="space-y-6">
                {/* Header Badge */}
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                      lane.badgeColor === "petrol"
                        ? "bg-[var(--color-petrol-100)] text-[var(--color-petrol-800)]"
                        : lane.badgeColor === "tungsten"
                        ? "bg-[var(--color-tungsten-100)] text-[var(--color-tungsten-700)]"
                        : "bg-[var(--color-steel-100)] text-[var(--text-primary)]"
                    }`}
                  >
                    {lane.badge}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-steel-600)]">
                    {lane.id.toUpperCase()} LANE
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold font-heading text-[var(--text-primary)]">
                    {lane.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                    {lane.tagline}
                  </p>
                </div>

                {/* Technical Spec Matrix */}
                <div className="space-y-3.5 pt-4 border-t border-[var(--border-subtle)] text-xs font-mono">
                  <div>
                    <span className="text-[var(--text-muted)] block text-[11px]">METALLURGICAL BASE</span>
                    <span className="font-semibold text-[var(--text-primary)]">{lane.metallurgy}</span>
                  </div>

                  <div>
                    <span className="text-[var(--text-muted)] block text-[11px]">STERILITY PROTOCOL</span>
                    <span className="font-semibold text-[var(--text-primary)]">{lane.sterility}</span>
                  </div>

                  <div>
                    <span className="text-[var(--text-muted)] block text-[11px]">DECONTAMINATION IMPACT</span>
                    <span className="font-semibold text-[var(--text-primary)]">{lane.reprocessingLiability}</span>
                  </div>

                  <div>
                    <span className="text-[var(--text-muted)] block text-[11px]">VALIDATED LIFESPAN</span>
                    <span className="font-semibold text-[var(--text-primary)]">{lane.cycleLifespan}</span>
                  </div>

                  <div>
                    <span className="text-[var(--text-muted)] block text-[11px]">MDR 2017/745 CLASS</span>
                    <span className="font-semibold text-[var(--color-petrol-700)]">{lane.mdrClassification}</span>
                  </div>
                </div>

                {/* Recommended Clinical Indications */}
                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
                  <h4 className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
                    Optimal Clinical Indications:
                  </h4>
                  <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                    {lane.recommendedFor.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[var(--color-success-solid)] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-[var(--border-subtle)]">
                <a
                  href={lane.ctaHref}
                  className={`block w-full text-center py-2.5 px-4 text-xs font-mono uppercase tracking-wider font-semibold transition-colors ${
                    isFeatured
                      ? "bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white shadow-sm"
                      : "bg-[var(--surface-muted)] hover:bg-[var(--color-steel-200)] text-[var(--text-primary)] border border-[var(--border-default)]"
                  }`}
                >
                  {lane.ctaText}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
