import React, { useState } from "react";
import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";
import { Eyebrow, Plate, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const SOLUTIONS_DATA = [
  {
    id: "susi",
    name: "Single-Use (SUSI) Sterile Sets",
    tagline: "Pre-Sterilized · Zero Reprocessing Cost",
    deviceClass: "MDR Class Is (Sterile)",
    alloy: "AISI 410 / 420 Surgical Stainless",
    sterilization: "ISO 11137 Gamma / EO Gas",
    cycles: "Single-Use (Immediate Theatre Ready)",
    liability: "Zero Cross-Contamination Liability",
    target: "Outpatient Clinics, A&E Units, Ambulatory Surgery",
    sku: "WS-SUSI-PACK",
    dimension: "140 mm – 200 mm",
    ctaLink: "/products?grade=Disposable+Single+Use",
  },
  {
    id: "reusable",
    name: "Triple-Forged Reusable Sets",
    tagline: "Class Ir · 500+ Autoclave Lifetime",
    deviceClass: "MDR Class Ir (Reusable Surgical)",
    alloy: "German AISI 420 Martensitic Steel",
    sterilization: "Steam Autoclave 134°C / Chemiclave",
    cycles: "500+ Validated Reprocessing Cycles",
    liability: "Backed by Lifetime Joint Guarantee",
    target: "Hospital Theatres, NHS Procurement, University Centers",
    sku: "WS-FORGED-SET",
    dimension: "115 mm – 310 mm",
    ctaLink: "/products?grade=Triple+Forged+Premium",
  },
  {
    id: "electrosurgery",
    name: "Cantabra Electrosurgery Series",
    tagline: "Non-Stick High-Frequency Coagulation",
    deviceClass: "MDR Class IIb (Active Device)",
    alloy: "TiAlN Ceramic Coated Titanium Alloy",
    sterilization: "Autoclave Compatible (3kV Insulated)",
    cycles: "Non-Stick Silver Alloy Thermal Core",
    liability: "Zero Charring / Minimum Eschar Build-up",
    target: "Neurosurgery, Plastic Surgery, Cardiovascular",
    sku: "WS-CANT-BIPOLAR",
    dimension: "160 mm – 220 mm",
    ctaLink: "/solutions/electrosurgery",
  },
];

const DEFAULT_LANE = SOLUTIONS_DATA[1]!;

/**
 * Section 05: Solutions Comparison Lanes
 * Allows hospital procurement teams to compare Single-Use, Reusable, and Electrosurgery.
 */
export function SolutionsSection(): React.JSX.Element {
  const [activeLaneId, setActiveLaneId] = useState("reusable");
  const activeLane =
    SOLUTIONS_DATA.find((l) => l.id === activeLaneId) ?? DEFAULT_LANE;

  return (
    <SectionFrame
      id="solutions"
      surface="light"
      indexNumber="05 / 08"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="05" variant="petrol">
            CLINICAL PROCUREMENT LANES
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
          <div>Domestic COD in Pakistan · Global Sea/Air Freight for Hospitals</div>
          <a
            href="/solutions"
            className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Compare Technical Performance Matrix</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-8">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Engineered for Every Clinical Theatre.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Whether your facility requires sterile disposable kits to bypass central decontamination or heavy-duty reusable sets for trauma theaters.
            </p>
          </div>
        </Reveal>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-default)] pb-4">
          {SOLUTIONS_DATA.map((lane) => {
            const isSelected = lane.id === activeLaneId;
            return (
              <button
                key={lane.id}
                type="button"
                onClick={() => setActiveLaneId(lane.id)}
                className={`px-4 py-2.5 rounded-sm text-xs font-semibold tracking-wide uppercase transition-all ${
                  isSelected
                    ? "bg-[var(--color-petrol-600)] text-white shadow-sm"
                    : "bg-[var(--color-steel-100)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--color-steel-200)]"
                }`}
              >
                {lane.name}
              </button>
            );
          })}
        </div>

        {/* Active Lane Presentation (Split Comparison Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[var(--surface)] p-6 sm:p-8 border border-[var(--border-default)] rounded-none shadow-sm">
          {/* Specimen Plate on the Left (5 cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm">
              <Plate
                aspectRatio="4/5"
                sku={activeLane.sku}
                dimension={activeLane.dimension}
                className="bg-[var(--color-steel-50)] border-[var(--border-default)]"
              >
                <div className="flex flex-col items-center justify-center p-4 text-center space-y-3">
                  <div className="w-24 h-24 rounded-full bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center">
                    {activeLane.id === "electrosurgery" ? (
                      <Zap className="w-10 h-10 text-[var(--color-tungsten-700)]" />
                    ) : (
                      <Sparkles className="w-10 h-10 text-[var(--color-petrol-600)]" />
                    )}
                  </div>
                  <h4 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                    {activeLane.name}
                  </h4>
                  <p className="text-xs font-mono text-[var(--color-petrol-600)]">
                    {activeLane.tagline}
                  </p>
                </div>
              </Plate>
            </div>
          </div>

          {/* Technical Specifications Table on the Right (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="eyebrow text-[var(--color-tungsten-700)] text-xs mb-1">
                LANE METRICS & COMPLIANCE
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-heading text-[var(--text-primary)]">
                {activeLane.name}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Recommended for: {activeLane.target}
              </p>
            </div>

            {/* Spec Matrix List */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div className="spec-row">
                <span className="font-mono text-[var(--text-muted)]">REGULATORY DEVICE CLASS</span>
                <span className="font-semibold text-[var(--text-primary)]">{activeLane.deviceClass}</span>
              </div>
              <div className="spec-row">
                <span className="font-mono text-[var(--text-muted)]">METALLURGY ALLOY</span>
                <span className="font-semibold text-[var(--text-primary)]">{activeLane.alloy}</span>
              </div>
              <div className="spec-row">
                <span className="font-mono text-[var(--text-muted)]">STERILIZATION PROTOCOL</span>
                <span className="font-semibold text-[var(--text-primary)]">{activeLane.sterilization}</span>
              </div>
              <div className="spec-row">
                <span className="font-mono text-[var(--text-muted)]">REPROCESSING LIFESPAN</span>
                <span className="font-semibold text-[var(--text-primary)]">{activeLane.cycles}</span>
              </div>
              <div className="spec-row">
                <span className="font-mono text-[var(--text-muted)]">THEATRE BENEFIT</span>
                <span className="font-semibold text-[var(--color-petrol-700)] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[var(--color-success-solid)]" />
                  <span>{activeLane.liability}</span>
                </span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={activeLane.ctaLink}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm focus-visible"
              >
                <span>Request Quotation for {activeLane.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
