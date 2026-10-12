import React, { useState } from "react";
import { ArrowRight, Box, Globe, PackageCheck, QrCode, Truck } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { ExportWorldMap } from "@/components/motion/ExportWorldMap";

export const EXPORT_CORRIDORS = [
  {
    id: "uk",
    region: "United Kingdom & NHS Trusts",
    hub: "London Heathrow (LHR)",
    leadTime: "3–5 Days Air Freight",
    spec: "UKCA Compliant",
    detail: "Direct bonded air cargo to Heathrow World Cargo Centre with MHRA documentation.",
  },
  {
    id: "eu",
    region: "European Union & EEA",
    hub: "Frankfurt (FRA) / Amsterdam (AMS)",
    leadTime: "4–6 Days Transit",
    spec: "CE MDR Ir/Is",
    detail: "Scheduled consolidation flights to Frankfurt CargoCity South under EU MDR 2017/745.",
  },
  {
    id: "us",
    region: "North America (US & Canada)",
    hub: "New York (JFK) / Chicago (ORD)",
    leadTime: "5–7 Days Door-to-Door",
    spec: "FDA Listed",
    detail: "Consular manifest with direct FDA Device Listing verification and customs clearance.",
  },
  {
    id: "me",
    region: "Middle East & GCC",
    hub: "Dubai (DXB) / Riyadh (RUH)",
    leadTime: "2–4 Days Direct Flight",
    spec: "MOH Registered",
    detail: "Fast-track air bridge via Dubai DWC logistics hub with bilateral GCC chamber attestation.",
  },
];

export const OEM_WORKFLOW = [
  {
    step: "01",
    name: "Custom Laser Etching",
    desc: "Private distributor logo, custom part numbering, and ISO 15223 symbols.",
    spec: "Fiber Laser Annealing · 0.02 mm Depth",
    icon: QrCode,
  },
  {
    step: "02",
    name: "Cleanroom Pouching",
    desc: "ISO Class 7 cleanroom pouching in chevron Tyvek peel-pouches.",
    spec: "ISO 14644-1 Class 7 · Validated Sealing",
    icon: Box,
  },
  {
    step: "03",
    name: "UDI Barcode Serialization",
    desc: "GS1-128 and 2D DataMatrix barcode assignment for regulatory tracking.",
    spec: "Direct Part Marking (DPM) & Carton GS1",
    icon: PackageCheck,
  },
  {
    step: "04",
    name: "Export Customs & Logistics",
    desc: "Complete consular certification, Bill of Lading, and air/sea freight routing.",
    spec: "Incoterms 2020 FOB / CIF / DDP Available",
    icon: Truck,
  },
];

/**
 * Section 06: Private Label & Global Export Map (P8-05)
 * Illustrates manufacturing origin in Sialkot, Pakistan and global export corridors.
 *
 * Upgraded with:
 * - Calibrated SVG World Export Radar with Sialkot origin beacon & animated flight arcs
 * - Interactive corridor hover/click with two-way highlight sync
 * - Interactive OEM contract manufacturing step cards with hover elevation
 */
export function ExportOemSection(): React.JSX.Element {
  const [activeCorridorId, setActiveCorridorId] = useState<string | null>("uk");
  const [activeOemStep, setActiveOemStep] = useState<string | null>(null);

  return (
    <SectionFrame
      id="export"
      surface="dark"
      indexNumber="06 / 08"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="06" variant="tungsten">
            GLOBAL SUPPLY CORRIDORS & OEM CAPABILITY
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)]">
          <div>Incoterms 2020: FOB Karachi / CIF London, Frankfurt, New York</div>
          <a
            href="/solutions/private-label"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Learn About Private Label Programs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-8">
        {/* Section Headline */}
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-white tracking-tight">
              From Sialkot to 42 Healthcare Markets.
            </h2>
            <p className="text-base text-[var(--color-steel-300)] font-light leading-relaxed">
              Sialkot produces over 70% of the world's hand-held surgical instruments. We operate direct bonded export channels connecting our forge to major clinical hubs.
            </p>
          </div>
        </Reveal>

        {/* Interactive Calibrated World Export Radar Stage (P8-05) */}
        <Reveal variant="fade" delay={0.15}>
          <ExportWorldMap
            activeCorridorId={activeCorridorId}
            onSelectCorridor={(id) => setActiveCorridorId(id)}
          />
        </Reveal>

        {/* Split Rails: Left Corridors vs Right OEM Manufacturing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Export Flight Corridors (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="eyebrow text-[var(--color-tungsten-400)] text-[11px]">
                ESTABLISHED AIR & SEA CORRIDORS
              </div>
              <span className="text-[11px] font-mono text-[var(--color-steel-400)]">
                Click or hover to trace flight arc
              </span>
            </div>

            <div className="space-y-2.5">
              {EXPORT_CORRIDORS.map((corridor) => {
                const isSelected = activeCorridorId === corridor.id;

                return (
                  <button
                    key={corridor.id}
                    type="button"
                    onClick={() => setActiveCorridorId(corridor.id)}
                    onMouseEnter={() => setActiveCorridorId(corridor.id)}
                    data-testid={`corridor-card-${corridor.id}`}
                    className={`w-full text-left p-3.5 rounded-sm transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-petrol-500)] ${
                      isSelected
                        ? "bg-[var(--color-ink-800)]/90 border border-[var(--color-petrol-500)] shadow-lg shadow-[rgba(0,168,150,0.1)] translate-x-1"
                        : "bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-steel-600)] hover:bg-[var(--color-ink-850)]"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? "bg-[var(--color-petrol-400)] animate-pulse" : "bg-[var(--color-steel-600)]"
                            }`}
                          />
                          <span className="font-semibold text-white">{corridor.region}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[var(--color-steel-400)] mt-0.5">
                          Transit Hub: {corridor.hub}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className={isSelected ? "text-[var(--color-petrol-400)] font-bold" : "text-[var(--color-petrol-400)]"}>
                          {corridor.leadTime}
                        </span>
                        <span className="bg-[var(--color-ink-950)] px-2 py-0.5 rounded text-[var(--color-steel-300)] border border-[var(--color-ink-800)]">
                          {corridor.spec}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="mt-2 pt-2 border-t border-[var(--color-ink-700)]/60 text-[11px] text-[var(--color-steel-300)] font-sans">
                        {corridor.detail}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: OEM & Private Label 4-Step Rail (6 cols) */}
          <div className="lg:col-span-6 space-y-4 bg-[var(--color-ink-900)]/80 p-6 sm:p-7 rounded-sm border border-[var(--color-ink-800)] shadow-md">
            <div className="flex items-center justify-between border-b border-[var(--color-ink-800)] pb-4">
              <div>
                <div className="eyebrow text-[var(--color-petrol-400)] text-xs">
                  CONTRACT MANUFACTURING (OEM)
                </div>
                <h3 className="text-lg font-bold text-white font-heading mt-0.5">
                  White-Label & Custom Branding
                </h3>
              </div>
              <div className="p-2 rounded-sm bg-[var(--color-ink-950)] border border-[var(--color-ink-800)]">
                <Globe className="w-5 h-5 text-[var(--color-tungsten-400)]" />
              </div>
            </div>

            {/* 4-Step OEM Workflow Cards with Interactive Hover */}
            <div className="space-y-2.5">
              {OEM_WORKFLOW.map((item) => {
                const Icon = item.icon;
                const isHovered = activeOemStep === item.step;

                return (
                  <div
                    key={item.step}
                    onMouseEnter={() => setActiveOemStep(item.step)}
                    onMouseLeave={() => setActiveOemStep(null)}
                    data-testid={`oem-step-${item.step}`}
                    className={`p-2.5 rounded-sm border transition-all duration-200 cursor-pointer ${
                      isHovered
                        ? "bg-[var(--color-ink-850)] border-[var(--color-tungsten-700)] shadow-md"
                        : "bg-[var(--color-ink-950)]/60 border-[var(--color-ink-800)]/80 hover:border-[var(--color-steel-600)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                          isHovered
                            ? "bg-[var(--color-petrol-900)] border-[var(--color-petrol-600)] text-white"
                            : "bg-[var(--color-ink-950)] border-[var(--color-ink-800)] text-[var(--color-petrol-400)]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-[var(--color-tungsten-400)] font-semibold">
                              {item.step}
                            </span>
                            <h4
                              className={`text-xs font-semibold transition-colors ${
                                isHovered ? "text-[var(--color-tungsten-400)]" : "text-white"
                              }`}
                            >
                              {item.name}
                            </h4>
                          </div>

                          <span className="text-[10px] font-mono text-[var(--color-steel-400)]">
                            {item.spec}
                          </span>
                        </div>

                        <p className="text-[11px] text-[var(--color-steel-400)] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[var(--color-ink-800)]">
              <a
                href="/contact?type=oem"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
              >
                <span>Consult with OEM Engineering Lead</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}

