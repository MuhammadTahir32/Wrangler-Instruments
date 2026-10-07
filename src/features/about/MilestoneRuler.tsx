import React from "react";
import { CheckCircle2, Flag, Milestone } from "lucide-react";
import { RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface TimelineMilestone {
  year: string;
  quarter?: string;
  title: string;
  category: "Founding" | "Regulatory" | "Export" | "Expansion";
  badge: string;
  description: string;
  impact: string;
}

export const SIALKOT_MILESTONES: TimelineMilestone[] = [
  {
    year: "2007",
    title: "Founding of Wrangler Surgical Works",
    category: "Founding",
    badge: "Sambrial Forge",
    description:
      "Established in the surgical manufacturing cluster of Sialkot, Pakistan. Master blacksmiths and instrument makers began initial cold drop-forging and artisan scissor grinding.",
    impact: "Initial capacity: 50,000 surgical scissors annually.",
  },
  {
    year: "2008",
    title: "European CE Marking & First EU Exports",
    category: "Regulatory",
    badge: "CE Mark Class I",
    description:
      "Achieved European Council Directive 93/42/EEC compliance. Shipped first container consignments of general surgery forceps and scissors to medical distributors in Germany and the UK.",
    impact: "Entry into regulated European healthcare channels.",
  },
  {
    year: "2009",
    title: "US FDA Establishment Registration",
    category: "Regulatory",
    badge: "FDA Listed",
    description:
      "Completed United States FDA establishment registration and primary surgical device listings (FDA CDRH Owner/Operator Number: 3008912450).",
    impact: "Commenced direct OEM supply to North American private-label brands.",
  },
  {
    year: "2011",
    title: "First Exhibition at MEDICA Düsseldorf",
    category: "Export",
    badge: "Global Showcase",
    description:
      "Debuted full instrument catalogue at MEDICA in Düsseldorf, Germany—the world's largest medical trade fair. Established long-term distribution partnerships across 18 countries.",
    impact: "Global distribution footprint expanded across 4 continents.",
  },
  {
    year: "2012",
    title: "ISO 13485:2012 Quality Accreditation",
    category: "Regulatory",
    badge: "TÜV SÜD Audited",
    description:
      "Audited and accredited by TÜV SÜD Product Service for ISO 13485 Medical Device Quality Management Systems, covering design, drop-forging, and cleanroom passivation.",
    impact: "Institutional qualification for direct NHS Trust and public hospital tenders.",
  },
  {
    year: "2018",
    title: "Lahore Corporate Office & Logistics Facility",
    category: "Expansion",
    badge: "Dual Facility",
    description:
      "Opened dedicated corporate offices and export bonded logistics facility in Gulberg III, Lahore, streamlining air freight dispatch via Lahore and Islamabad International corridors.",
    impact: "Air freight dispatch times reduced to 48 hours from order freeze.",
  },
  {
    year: "2020",
    title: "SUSI Single-Use Sterile Cleanroom Pouching",
    category: "Expansion",
    badge: "Class Is Sterile",
    description:
      "Commissioned ISO Class 7 cleanroom pouching facility for Single-Use Surgical Instruments (SUSI). Validated ethylene oxide and gamma irradiation sterilization protocols.",
    impact: "Eliminated autoclave decontamination liability for outpatient surgeries.",
  },
  {
    year: "2021",
    title: "Cantabra Electrosurgery & EU MDR Transition",
    category: "Regulatory",
    badge: "EU MDR 2017/745",
    description:
      "Launched Cantabra non-stick electrosurgical forceps line. Initiated formal transition of all 28 clinical categories under the European Union Medical Device Regulation (EU MDR 2017/745).",
    impact: "Class IIa & IIb compliance certified with Notified Body technical dossiers.",
  },
];

/**
 * MilestoneRuler — Scroll-Driven Calibrated Timeline
 * Displays the 2007–2021 historical evolution of Wrangler Surgical Instruments
 * using calibrated vertical ruler ticks, categorized tags, and progressive reveals.
 */
export function MilestoneRuler(): React.JSX.Element {
  return (
    <div className="relative py-8" data-testid="milestone-ruler-container">
      {/* Top Calibrated Ticker Header */}
      <div className="mb-10 flex items-center justify-between border-b border-[var(--border-default)] pb-4 text-xs font-mono text-[var(--text-muted)]">
        <div className="flex items-center gap-2 text-[var(--color-tungsten-700)]">
          <Milestone className="w-4 h-4" />
          <span className="font-semibold uppercase tracking-wider">
            2007 — 2021 HISTORICAL TIMELINE
          </span>
        </div>
        <div>8 AUDITED REGULATORY MILESTONES</div>
      </div>

      {/* Vertical Calibrated Ruler Spine */}
      <RulerEdge side="left" className="pl-6 sm:pl-10 border-l border-[var(--border-default)]">
        <div className="space-y-12">
          {SIALKOT_MILESTONES.map((m, idx) => (
            <Reveal key={m.year} variant="up" delay={0.08 * (idx % 4)}>
              <div
                className="relative group p-6 sm:p-7 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all rounded-none"
                data-testid={`milestone-item-${m.year}`}
              >
                {/* Year Marker Pin */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[var(--color-petrol-700)] tracking-tight">
                      {m.year}
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--text-primary)] font-semibold border border-[var(--border-subtle)]">
                      {m.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--color-tungsten-700)]">
                    <Flag className="w-3.5 h-3.5" />
                    <span className="uppercase">{m.category}</span>
                  </div>
                </div>

                {/* Milestone Content */}
                <div className="pt-4 space-y-2">
                  <h3 className="text-lg sm:text-xl font-bold font-heading text-[var(--text-primary)] group-hover:text-[var(--color-petrol-700)] transition-colors">
                    {m.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed font-light">
                    {m.description}
                  </p>
                </div>

                {/* Concrete Operational Impact Note */}
                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-2 text-xs font-mono text-[var(--color-steel-600)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success-solid)] shrink-0" />
                  <span className="truncate">Impact: {m.impact}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </RulerEdge>
    </div>
  );
}
