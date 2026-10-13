import React from "react";
import { ArrowRight, CheckCircle2, FileText, Layers } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Boxes } from "@/components/ui/background-boxes";

/**
 * Section 01: Hero Frame — "Precision, Forged in Sialkot"
 * Full-viewport layout with orchestrated motion sequence:
 * - Interactive Aceternity Background Boxes covering the full hero section edge-to-edge
 * - Complete corner-to-corner coverage with zero empty corners
 * - Transparent pointer-events pass-through allowing all boxes to be interactive
 * - Calibrated Blur Fade-In / Text Unblur on Title & Subheadings (0.9s-1.2s cubic-bezier)
 * - 150ms-200ms Staggered Entrance (Badge 50ms, Title 200ms, Subtitle 400ms, CTA 600ms, Specs 800ms)
 * - Ticker footer strip reveal (Reveal)
 */
export function HeroSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="hero"
      surface="dark"
      className="min-h-0 lg:h-[calc(100svh-4.5rem)] lg:min-h-[calc(100svh-4.5rem)] relative overflow-hidden"
      peek={
        <Reveal variant="fade" delay={0.5}>
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[var(--color-steel-400)] relative z-20 pointer-events-auto">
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
      {/* Background Interactive Aceternity Boxes Grid (Full Section Edge-to-Edge) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0 pointer-events-auto">
        <Boxes className="opacity-80" />
      </div>

      <div className="relative z-10 max-w-4xl space-y-5 lg:space-y-6 pointer-events-none">
        <div className="space-y-3 pointer-events-none">
          <div className="animate-blur-in-badge pointer-events-none">
            <Eyebrow index="01" variant="tungsten">
              SIALKOT, PAKISTAN · MEDICAL FORGE
            </Eyebrow>
          </div>

          <SplitHeading
            as="h1"
            triggerOnScroll={false}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-heading tracking-tight leading-[1.08] text-white animate-blur-in-title pointer-events-none"
          >
            Precision Instruments, Forged for Global Surgery.
          </SplitHeading>

          <p className="text-sm sm:text-base md:text-lg text-[var(--color-steel-300)] max-w-2xl font-light leading-relaxed animate-blur-in-subtitle pointer-events-none">
            Manufactured from German AISI 420 Martensitic Stainless Steel in Sialkot, Pakistan.
            Supplying audited healthcare institutions and surgical distributors across the UK, Europe, and North America.
          </p>
        </div>

        {/* Action Button Cluster */}
        <div className="flex flex-wrap items-center gap-3.5 pt-1 animate-blur-in-cta pointer-events-auto">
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

        {/* Technical Metallurgy Spec Row */}
        <div className="pt-4 sm:pt-5 border-t border-[var(--color-ink-800)] grid grid-cols-1 sm:grid-cols-3 gap-4 text-[11px] sm:text-xs font-mono animate-blur-in-specs pointer-events-none max-w-xl">
          <div className="space-y-0.5">
            <div className="text-[var(--color-tungsten-400)] font-semibold">ALLOY GRADE</div>
            <div className="text-white">German AISI 420</div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[var(--color-tungsten-400)] font-semibold">AUTOCLAVE LIFE</div>
            <div className="text-white">500+ Cycles (134°C)</div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[var(--color-tungsten-400)] font-semibold">TOLERANCE</div>
            <div className="text-white">±0.05 mm Precision</div>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
