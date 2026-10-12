import React, { useState } from "react";
import { ArrowRight, Box, FileText, Globe, PackageCheck, QrCode, Shield, Truck } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface OemWorkflowItem {
  step: string;
  name: string;
  desc: string;
  spec: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const OEM_WORKFLOW: OemWorkflowItem[] = [
  {
    step: "01",
    name: "Custom Laser Etching",
    desc: "Private distributor logo, custom part numbering, batch IDs, and ISO 15223 symbols permanently bonded.",
    spec: "Fiber Laser Annealing · 0.02 mm Depth",
    icon: QrCode,
  },
  {
    step: "02",
    name: "Cleanroom Pouching",
    desc: "ISO Class 7 cleanroom pouching in chevron Tyvek peel-pouches with dual sterilization chemical indicators.",
    spec: "ISO 14644-1 Class 7 · Validated Sealing",
    icon: Box,
  },
  {
    step: "03",
    name: "UDI Barcode Serialization",
    desc: "GS1-128 and 2D DataMatrix barcode assignment for global hospital track-and-trace compliance.",
    spec: "Direct Part Marking (DPM) & Carton GS1",
    icon: PackageCheck,
  },
  {
    step: "04",
    name: "Export Customs & Logistics",
    desc: "Complete consular certification, Bill of Lading, Certificate of Origin, and air/sea freight routing.",
    spec: "Incoterms 2020 FOB / CIF / DDP Available",
    icon: Truck,
  },
];

/**
 * Section 07: Private Label & Contract Manufacturing (OEM) Program
 * Dedicated engineering overview of custom forging, cleanroom packaging, and white-label branding.
 * Strictly formatted for 96svh calibrated frame.
 */
export function OemSection(): React.JSX.Element {
  const [activeOemStep, setActiveOemStep] = useState<string | null>(null);

  return (
    <SectionFrame
      id="oem"
      surface="dark"
      className="h-[96svh]"
      peek={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-[var(--color-steel-400)] w-full pb-1 mb-[5px]">
          <div>Confidentiality Assured: Bilateral NDA Pre-Executed Before Tooling Blueprints</div>
          <a
            href="/solutions/private-label"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Explore Private Label Program Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-3.5 sm:space-y-4 lg:space-y-5">
        {/* Section Headline & Capabilities Overview */}
        <Reveal variant="up" delay={0.1}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
            <div className="max-w-2xl space-y-1.5 pt-[5px]">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <Eyebrow index="07" variant="tungsten">
                  CONTRACT MANUFACTURING & OEM PROGRAM
                </Eyebrow>
                <span className="text-[var(--color-steel-400)] opacity-80 font-mono text-xs">
                  FRAME 07 / 09
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white tracking-tight">
                Private-Label & Custom Surgical Forging.
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-steel-300)] font-light leading-relaxed">
                Comprehensive contract manufacturing for international healthcare distributors, NHS suppliers, and surgical instrument brands with full regulatory file support.
              </p>
            </div>

            {/* Quick Trust Badges */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono shrink-0">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <Shield className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
                <span>NDA Protected</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>CE MDR TDF Files</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <Globe className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>MOQ From 50 Units</span>
              </span>
            </div>
          </div>
        </Reveal>

        {/* 4-Step OEM Workflow Cards in Responsive 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {OEM_WORKFLOW.map((item, idx) => {
            const Icon = item.icon;
            const isHovered = activeOemStep === item.step;

            return (
              <Reveal key={item.step} variant="up" delay={0.15 + idx * 0.05}>
                <div
                  onMouseEnter={() => setActiveOemStep(item.step)}
                  onMouseLeave={() => setActiveOemStep(null)}
                  data-testid={`oem-step-${item.step}`}
                  className={`h-full p-3 sm:p-3.5 rounded-sm border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                    isHovered
                      ? "bg-[var(--color-ink-850)] border-[var(--color-tungsten-700)] shadow-lg shadow-[rgba(210,169,58,0.08)] -translate-y-0.5"
                      : "bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-steel-600)]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-8 h-8 rounded-sm border flex items-center justify-center transition-colors ${
                          isHovered
                            ? "bg-[var(--color-petrol-900)] border-[var(--color-petrol-600)] text-white"
                            : "bg-[var(--color-ink-950)] border-[var(--color-ink-800)] text-[var(--color-petrol-400)]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs text-[var(--color-tungsten-400)] font-bold">
                        STAGE {item.step}
                      </span>
                    </div>

                    <div>
                      <h3
                        className={`text-sm font-semibold transition-colors ${
                          isHovered ? "text-[var(--color-tungsten-400)]" : "text-white"
                        }`}
                      >
                        {item.name}
                      </h3>
                      <div className="text-[10px] font-mono text-[var(--color-petrol-400)] mt-0.5">
                        {item.spec}
                      </div>
                    </div>

                    <p className="text-xs text-[var(--color-steel-300)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-2.5 mt-2.5 border-t border-[var(--color-ink-800)]/80 flex items-center justify-between text-[10px] font-mono text-[var(--color-steel-400)]">
                    <span>QUALITY AUDIT ✓</span>
                    <span className="text-[var(--color-tungsten-400)]">VALIDATED</span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Action Dock */}
        <Reveal variant="up" delay={0.35}>
          <div className="p-3 sm:p-3.5 rounded-sm bg-[var(--color-ink-900)]/90 border border-[var(--color-ink-800)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-xs">
              <span className="font-semibold text-white">Have custom drawings or OEM specifications? </span>
              <span className="text-[var(--color-steel-400)]">Our metallurgical engineers review technical drawings within 24 hours.</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="/contact?type=oem"
                className="inline-flex items-center gap-2 py-2 px-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm focus-visible"
              >
                <span>Consult with OEM Lead</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionFrame>
  );
}
