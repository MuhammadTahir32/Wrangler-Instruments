import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { ExportWorldMap } from "@/components/motion/ExportWorldMap";

export interface ExportCorridor {
  id: string;
  region: string;
  hub: string;
  leadTime: string;
  spec: string;
  detail: string;
}

export const EXPORT_CORRIDORS: ExportCorridor[] = [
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

/**
 * Section 06: Global Supply Corridors & World Radar
 * Calibrated SVG World Export Radar connecting Sialkot forge to global clinical hubs.
 * Strictly formatted for 96svh calibrated frame.
 */
export function ExportSection(): React.JSX.Element {
  const [activeCorridorId, setActiveCorridorId] = useState<string | null>("uk");

  return (
    <SectionFrame
      id="export"
      surface="dark"
      indexNumber="06 / 09"
      className="h-[96svh]"
      eyebrow={
        <Reveal variant="fade" delay={0.05} className="pt-[5px]">
          <Eyebrow index="06" variant="tungsten">
            GLOBAL SUPPLY CORRIDORS & LOGISTICS
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)] w-full pb-1 mb-[5px]">
          <div>Incoterms 2020: FOB Karachi / CIF London, Frankfurt, New York</div>
          <a
            href="/export-logistics"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Learn About International Delivery Schedules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-2.5 sm:space-y-3 lg:space-y-3.5">
        {/* Section Headline */}
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-1 sm:space-y-1.5 pt-[5px]">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white tracking-tight">
              From Sialkot to 42 Healthcare Markets.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-steel-300)] font-light leading-relaxed">
              Sialkot produces over 70% of the world&apos;s hand-held surgical instruments. We operate direct bonded export channels connecting our forge to major clinical hubs.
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

        {/* 4 Interactive Flight Corridor Cards in Balanced Horizontal Row */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between">
            <div className="eyebrow text-[var(--color-tungsten-400)] text-[10px]">
              ESTABLISHED AIR & SEA CORRIDORS
            </div>
            <span className="text-[10px] font-mono text-[var(--color-steel-400)]">
              Click or hover to trace flight arc
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {EXPORT_CORRIDORS.map((corridor) => {
              const isSelected = activeCorridorId === corridor.id;

              return (
                <button
                  key={corridor.id}
                  type="button"
                  onClick={() => setActiveCorridorId(corridor.id)}
                  onMouseEnter={() => setActiveCorridorId(corridor.id)}
                  data-testid={`corridor-card-${corridor.id}`}
                  className={`w-full text-left p-2.5 sm:p-3 rounded-sm transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-petrol-500)] ${
                    isSelected
                      ? "bg-[var(--color-ink-800)]/90 border border-[var(--color-petrol-500)] shadow-lg shadow-[rgba(0,168,150,0.1)]"
                      : "bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-steel-600)] hover:bg-[var(--color-ink-850)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isSelected ? "bg-[var(--color-petrol-400)] animate-pulse" : "bg-[var(--color-steel-600)]"
                        }`}
                      />
                      <span className="font-semibold text-white text-xs truncate">
                        {corridor.region}
                      </span>
                    </div>
                    <span className="bg-[var(--color-ink-950)] px-1.5 py-0.5 rounded text-[10px] font-mono text-[var(--color-steel-300)] border border-[var(--color-ink-800)] shrink-0">
                      {corridor.spec}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-steel-400)] mb-0.5">
                    <span className="truncate">{corridor.hub}</span>
                    <span className="text-[var(--color-petrol-400)] font-semibold shrink-0">
                      {corridor.leadTime}
                    </span>
                  </div>

                  <p className="text-[10px] text-[var(--color-steel-300)] font-sans line-clamp-2">
                    {corridor.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
