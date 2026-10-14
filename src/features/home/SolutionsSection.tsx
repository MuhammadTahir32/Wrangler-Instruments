import React, { useState, useRef } from "react";
import { ArrowRight, Check, Sparkles, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { Eyebrow, Plate, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { useMotion } from "@/components/motion/useMotion";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";
import { m, AnimatePresence } from "motion/react";

export interface SolutionLaneItem {
  id: "susi" | "reusable" | "electrosurgery";
  name: string;
  badgeShort: string;
  tagline: string;
  deviceClass: string;
  alloy: string;
  sterilization: string;
  cycles: string;
  liability: string;
  target: string;
  sku: string;
  dimension: string;
  ctaLink: string;
}

export const SOLUTIONS_DATA: SolutionLaneItem[] = [
  {
    id: "susi",
    name: "Single-Use (SUSI) Sterile Sets",
    badgeShort: "Class Is",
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
    badgeShort: "Class Ir",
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
    badgeShort: "Class IIb",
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
 * Section 05: Solutions Comparison Lanes (P8-04)
 * Allows hospital procurement teams to compare Single-Use, Reusable, and Electrosurgery.
 *
 * Features:
 * - Framer Motion shared-layout animated pill (layoutId="activeSolutionsTabPill")
 * - Content crossfade with AnimatePresence
 * - WAI-ARIA 1.2 compliant tabs pattern (role="tablist", role="tab", role="tabpanel")
 * - Roving tabindex keyboard navigation (ArrowLeft/Right/Home/End)
 * - Touch swipe gesture detection on mobile viewports
 * - Reduced-motion safety (instant non-sliding pill and opacity swap)
 */
export function SolutionsSection(): React.JSX.Element {
  const { canAnimate, prefersReducedMotion } = useMotion();
  const [activeLaneId, setActiveLaneId] = useState<"susi" | "reusable" | "electrosurgery">("reusable");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartXRef = useRef<number | null>(null);

  const activeIndex = SOLUTIONS_DATA.findIndex((l) => l.id === activeLaneId);
  const activeLane = SOLUTIONS_DATA[activeIndex] ?? DEFAULT_LANE;
  const shouldAnimate = canAnimate && !prefersReducedMotion;

  // Keyboard Roving Tabindex Handler
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (index + 1) % SOLUTIONS_DATA.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex = (index - 1 + SOLUTIONS_DATA.length) % SOLUTIONS_DATA.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = SOLUTIONS_DATA.length - 1;
    } else {
      return;
    }

    const targetLane = SOLUTIONS_DATA[nextIndex];
    if (targetLane) {
      setActiveLaneId(targetLane.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  // Touch Swipe Gesture Handlers (Left/Right)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0]?.clientX ?? 0;
    const deltaX = touchEndX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        // Swiped left -> next lane
        const nextIndex = (activeIndex + 1) % SOLUTIONS_DATA.length;
        const nextLane = SOLUTIONS_DATA[nextIndex];
        if (nextLane) setActiveLaneId(nextLane.id);
      } else {
        // Swiped right -> previous lane
        const prevIndex = (activeIndex - 1 + SOLUTIONS_DATA.length) % SOLUTIONS_DATA.length;
        const prevLane = SOLUTIONS_DATA[prevIndex];
        if (prevLane) setActiveLaneId(prevLane.id);
      }
    }
  };

  return (
    <SectionFrame
      id="solutions"
      surface="light"
      indexNumber="05 / 09"
      className="h-[96svh]"
      eyebrow={
        <Reveal variant="fade" delay={0.05} className="pt-[5px]">
          <Eyebrow index="05" variant="petrol">
            CLINICAL PROCUREMENT LANES
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] w-full pb-1 mb-[5px]">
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
      <div className="space-y-3 lg:space-y-4">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-1 sm:space-y-1.5 pt-[5px]">
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Engineered for Every Clinical Theatre.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
              Whether your facility requires sterile disposable kits to bypass central decontamination or heavy-duty reusable sets for trauma theaters.
            </p>
          </div>
        </Reveal>

        {/* Tab Controls (WAI-ARIA 1.2 Tabs Pattern + Framer Shared-Layout Pill) */}
        <LazyMotionRoot>
          <div className="space-y-2.5">
            <div
              role="tablist"
              aria-label="Clinical procurement solutions lanes"
              aria-orientation="horizontal"
              className="relative flex flex-wrap items-center gap-2 border-b border-[var(--border-default)] pb-2.5 sm:pb-3"
            >
              {SOLUTIONS_DATA.map((lane, idx) => {
                const isSelected = lane.id === activeLaneId;
                return (
                  <button
                    key={lane.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`solutions-tab-${lane.id}`}
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`solutions-tabpanel-${lane.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    type="button"
                    onClick={() => setActiveLaneId(lane.id)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    data-testid={`solutions-tab-${lane.id}`}
                    className={`relative px-3.5 py-2 rounded-sm text-xs font-semibold tracking-wide uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-petrol-600)] focus-visible:ring-offset-2 ${
                      isSelected
                        ? "text-white"
                        : "bg-[var(--color-steel-100)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--color-steel-200)]"
                    }`}
                  >
                    {/* Shared Layout Animated Pill */}
                    {isSelected && (
                      <m.span
                        layoutId={shouldAnimate ? "activeSolutionsTabPill" : undefined}
                        className="absolute inset-0 bg-[var(--color-petrol-600)] rounded-sm shadow-sm"
                        transition={{
                          duration: shouldAnimate ? 0.3 : 0,
                          ease: [0.76, 0, 0.24, 1],
                        }}
                      />
                    )}
                    {/* Text Label & Badge */}
                    <span className="relative z-10 flex items-center gap-2">
                      <span>{lane.name}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded transition-colors ${
                          isSelected
                            ? "bg-[var(--color-petrol-700)] text-white"
                            : "bg-[var(--color-steel-200)] text-[var(--text-muted)]"
                        }`}
                      >
                        {lane.badgeShort}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Swipe Cue & Dots (visible on touch / mobile viewports) */}
            <div className="flex sm:hidden items-center justify-between text-[11px] font-mono text-[var(--text-muted)] px-1">
              <span className="flex items-center gap-1 text-[var(--color-tungsten-700)]">
                <ChevronLeft className="w-3 h-3" />
                <span>Swipe card to change lane</span>
                <ChevronRight className="w-3 h-3" />
              </span>
              <div className="flex items-center gap-1.5">
                {SOLUTIONS_DATA.map((l, i) => (
                  <span
                    key={l.id}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      i === activeIndex
                        ? "bg-[var(--color-petrol-600)] w-3"
                        : "bg-[var(--border-default)]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Active Lane Presentation (Tabpanel with Content Crossfade & Touch Swiping) */}
          <div
            role="tabpanel"
            id={`solutions-tabpanel-${activeLane.id}`}
            aria-labelledby={`solutions-tab-${activeLane.id}`}
            tabIndex={0}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            data-testid="solutions-tabpanel"
            className="outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-petrol-600)] rounded-sm grid grid-cols-1 grid-rows-1"
          >
            <AnimatePresence initial={false}>
              <m.div
                key={activeLane.id}
                initial={
                  shouldAnimate
                    ? { opacity: 0, y: 8 }
                    : false
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  shouldAnimate
                    ? { opacity: 0, y: -8 }
                    : undefined
                }
                transition={{
                  duration: shouldAnimate ? 0.22 : 0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="col-start-1 row-start-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center bg-[var(--surface)] p-4 sm:p-5 lg:p-6 border border-[var(--border-default)] rounded-none shadow-sm will-change-[opacity,transform]"
              >
                {/* Specimen Plate on the Left (5 cols) */}
                <div className="lg:col-span-5 flex justify-center">
                  <div className="w-full max-w-[210px] sm:max-w-[230px] lg:max-w-[250px]">
                    <Plate
                      aspectRatio="4/5"
                      sku={activeLane.sku}
                      dimension={activeLane.dimension}
                      className="bg-[var(--color-steel-50)] border-[var(--border-default)] shadow-sm"
                    >
                      <div className="flex flex-col items-center justify-center p-3 text-center space-y-2">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center">
                          {activeLane.id === "electrosurgery" ? (
                            <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-[var(--color-tungsten-700)]" />
                          ) : (
                            <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-[var(--color-petrol-600)]" />
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-bold font-heading text-[var(--text-primary)]">
                          {activeLane.name}
                        </div>
                        <p className="text-[11px] font-mono text-[var(--color-petrol-600)]">
                          {activeLane.tagline}
                        </p>
                      </div>
                    </Plate>
                  </div>
                </div>

                {/* Technical Specifications Table on the Right (7 cols) */}
                <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                  <div>
                    <div className="eyebrow text-[var(--color-tungsten-700)] text-[11px] mb-0.5">
                      LANE METRICS & COMPLIANCE
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold font-heading text-[var(--text-primary)]">
                      {activeLane.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Recommended for: {activeLane.target}
                    </p>
                  </div>

                  {/* Spec Matrix List */}
                  <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2 text-xs">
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

                  <div className="pt-1">
                    <a
                      href={activeLane.ctaLink}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm focus-visible"
                    >
                      <span>Request Quotation for {activeLane.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </LazyMotionRoot>
      </div>
    </SectionFrame>
  );
}

