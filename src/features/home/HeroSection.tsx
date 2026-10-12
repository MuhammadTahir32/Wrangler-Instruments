import React from "react";
import { ArrowRight, CheckCircle2, FileText, Layers } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { HeroMotionPlate } from "./HeroMotionPlate";

/**
 * Section 01: Hero Frame — "Precision, Forged in Sialkot"
 * Asymmetric 12-column layout with orchestrated motion sequence:
 * - Headline line-mask unmasking (SplitHeading)
 * - Calibrated plate settle, 3D pointer tilt, and ruler draw (HeroMotionPlate)
 * - Decelerated scroll reveals for technical specs and CTAs (Reveal)
 */
export function HeroSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="hero"
      surface="dark"
      className="min-h-0 lg:h-[calc(100svh-4.5rem)] lg:min-h-[calc(100svh-4.5rem)]"
      peek={
        <Reveal variant="fade" delay={0.5}>
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[var(--color-steel-400)]">
            <div className="flex flex-wrap items-center gap-6">
              <span className="flex items-center gap-1.5 text-[var(--color-steel-200)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
                <span>ISO 13485:2016</span>
              </span>
              <span className="flex items-center gap-1.5 text-[var(--color-steel-200)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>CE MDR CLASS Ir / Is</span>
              </span>
              <span className="flex items-center gap-1.5 text-[var(--color-steel-200)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>UKCA COMPLIANT</span>
              </span>
              <span className="flex items-center gap-1.5 text-[var(--color-steel-200)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>US FDA REGISTERED</span>
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-[var(--color-tungsten-400)]">
              <Layers className="w-3.5 h-3.5" />
              <span>SCROLL TO EXPLORE 28 CATEGORIES ↓</span>
            </div>
          </div>
        </Reveal>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
        {/* Columns 1–7: Editorial Headline & Actions */}
        <div className="lg:col-span-7 space-y-4 xl:space-y-5">
          <div className="space-y-2.5">
            <Reveal variant="fade" delay={0.05}>
              <Eyebrow index="01" variant="tungsten">
                SIALKOT, PAKISTAN · MEDICAL FORGE
              </Eyebrow>
            </Reveal>

            <SplitHeading
              as="h1"
              delay={0.1}
              stagger={0.06}
              triggerOnScroll={false}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight leading-[1.08] text-white"
            >
              Precision Instruments, Forged for Global Surgery.
            </SplitHeading>

            <Reveal variant="up" delay={0.25}>
              <p className="text-sm sm:text-base text-[var(--color-steel-300)] max-w-2xl font-light leading-relaxed">
                Manufactured from German AISI 420 Martensitic Stainless Steel in Sialkot, Pakistan.
                Supplying audited healthcare institutions and surgical distributors across the UK, Europe, and North America.
              </p>
            </Reveal>
          </div>

          {/* Action Button Cluster */}
          <Reveal variant="up" delay={0.35}>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="/quote"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs sm:text-sm font-semibold tracking-wider uppercase transition-colors shadow-lg focus-visible"
              >
                <FileText className="w-4 h-4" />
                <span>Request Quotation (RFQ)</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-steel-50)] hover:bg-white text-[var(--color-ink-950)] text-xs sm:text-sm font-semibold tracking-wider uppercase transition-colors shadow-sm focus-visible"
              >
                <span>Explore 28 Categories</span>
              </a>
            </div>
          </Reveal>

          {/* Technical Metallurgy Spec Row */}
          <Reveal variant="fade" delay={0.45}>
            <div className="pt-4 sm:pt-5 border-t border-[var(--color-ink-800)] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-[11px] sm:text-xs font-mono">
              <div>
                <div className="text-[var(--color-tungsten-400)] font-semibold">ALLOY GRADE</div>
                <div className="text-white mt-0.5">German AISI 420</div>
              </div>
              <div>
                <div className="text-[var(--color-tungsten-400)] font-semibold">AUTOCLAVE LIFE</div>
                <div className="text-white mt-0.5">500+ Cycles (134°C)</div>
              </div>
              <div>
                <div className="text-[var(--color-tungsten-400)] font-semibold">TOLERANCE</div>
                <div className="text-white mt-0.5">±0.05 mm Precision</div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Columns 8–12: Hero Instrument Specimen Plate with Calibrated Motion */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[280px] sm:max-w-[310px] xl:max-w-[340px]">
            <HeroMotionPlate
              sku="WS-METZ-145"
              indexNumber="01"
              dimension="145 mm · 5.7 in"
              className="bg-[var(--color-ink-900)] border-[var(--color-ink-800)] text-white shadow-2xl"
            >
              <div className="flex flex-col items-center justify-center p-3 sm:p-4 text-center space-y-3">
                {/* Specimen Visual Representation */}
                <div className="relative w-36 sm:w-40 h-44 sm:h-48 rounded border border-[var(--color-ink-800)] bg-[var(--color-ink-950)]/80 flex items-center justify-center p-3 shadow-inner">
                  {/* Surgical Scissor Silhouette Graphic */}
                  <div className="space-y-2 flex flex-col items-center">
                    <div className="w-14 sm:w-16 h-24 sm:h-28 border-2 border-[var(--color-steel-300)] rounded-t-full relative">
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-7 sm:w-8 h-7 sm:h-8 rounded-full border border-[var(--color-tungsten-400)]" />
                    </div>
                    <span className="font-mono text-[9px] sm:text-[10px] text-[var(--color-tungsten-400)] uppercase">
                      Curved Tungsten Tip
                    </span>
                  </div>
                </div>

                {/* Specimen Clinical Metadata */}
                <div className="space-y-1">
                  <div className="font-mono text-[10px] sm:text-[11px] text-[var(--color-petrol-400)] uppercase font-semibold">
                    Metzenbaum Dissecting Scissors
                  </div>
                  <div className="text-[11px] sm:text-xs text-[var(--color-steel-300)]">
                    Curved Blades · Tungsten Carbide Inserts · Gold Rings
                  </div>
                  <div className="text-[10px] font-mono text-[var(--color-steel-400)] pt-0.5">
                    Batch: LOT-2026-METZ · Hardness: 52-54 HRC
                  </div>
                </div>
              </div>
            </HeroMotionPlate>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
