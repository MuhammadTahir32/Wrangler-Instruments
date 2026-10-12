import React, { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { useMotion } from "./useMotion";
import { RulerEdge } from "@/components/patterns";

gsap.registerPlugin(ScrollTrigger);

export interface PinnedStoryStep {
  id: string;
  stepNumber: string; // e.g. "01", "02"
  badge?: string;
  title: string;
  subtitle?: string;
  spec?: string;
  description: string;
  detailList?: string[];
  media?: React.ReactNode;
  qaNote?: string;
}

export interface PinnedStoryProps {
  id?: string;
  steps: PinnedStoryStep[];
  className?: string;
  pinDistance?: string; // e.g. "+=2400"
  storyEyebrow?: string;
  storyTitle?: string;
  storyDescription?: string;
  sectionIndex?: string; // e.g. "03 / 08"
  surface?: "dark" | "light" | "sunken";
  onStepChange?: (index: number) => void;
  peek?: React.ReactNode;
}

/**
 * PinnedStory — Calibrated scrub timeline for multi-step engineering narratives.
 *
 * Requirements:
 * - Desktop + motion enabled: Pins viewport frame and scrubs through sequential steps with GSAP ScrollTrigger.
 * - Interactive Progress Ruler: Millimetric tick marks, live position indicator, and quick-jump step buttons.
 * - Keyboard Navigation: ArrowLeft/Right, ArrowUp/Down, Home/End, and numeric keys 1..N.
 * - Screen Reader Accessibility: Live aria region announcing step changes, proper roving tabindex and aria-current="step".
 * - Reduced motion or mobile: Automatically swaps to a clean vertical card sequence
 *   with full technical content accessible and zero scroll-hijacking.
 */
export function PinnedStory({
  id = "craft-story",
  steps,
  className = "",
  pinDistance = "+=320",
  storyEyebrow = "MANUFACTURING METALLURGY · SIALKOT, PAKISTAN",
  storyTitle = "Triple-Forged Martensitic Craft.",
  storyDescription = "Surgical instruments cannot flex or lose blade alignment during surgery. Our four-stage manufacturing protocol guarantees lifetime integrity.",
  sectionIndex = "03 / 08",
  surface = "dark",
  onStepChange,
  peek,
}: PinnedStoryProps): React.JSX.Element {
  const { canAnimate, isDesktop } = useMotion();
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const pinFrameRef = useRef<HTMLDivElement>(null);
  const stepPanelsRef = useRef<(HTMLDivElement | null)[]>([]);

  const enablePinnedScrub = canAnimate && isDesktop;

  // Crossfade between panels smoothly via GSAP
  const transitionToPanel = useCallback(
    (targetIndex: number) => {
      const panels = stepPanelsRef.current.filter(Boolean) as HTMLDivElement[];
      if (panels.length === 0) return;

      panels.forEach((panel, i) => {
        if (i === targetIndex) {
          gsap.to(panel, {
            opacity: 1,
            y: 0,
            duration: 0.16,
            ease: "power2.out",
            pointerEvents: "auto",
            overwrite: "auto",
          });
        } else {
          gsap.to(panel, {
            opacity: 0,
            y: i < targetIndex ? -10 : 10,
            duration: 0.14,
            ease: "power2.in",
            pointerEvents: "none",
            overwrite: "auto",
          });
        }
      });
    },
    []
  );

  // Jump to specific step (via click or keyboard)
  const handleStepJump = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(steps.length - 1, index));
      setActiveStepIndex(clampedIndex);
      setScrollProgress(clampedIndex / (steps.length - 1 || 1));
      onStepChange?.(clampedIndex);
      transitionToPanel(clampedIndex);

      if (enablePinnedScrub && containerRef.current) {
        const container = containerRef.current;
        const totalSteps = steps.length;
        // Parse pinDistance numeric value
        const rawDistance = parseFloat(pinDistance.replace(/[^0-9.]/g, "")) || 320;
        const targetScroll =
          container.offsetTop + (clampedIndex / (totalSteps - 1 || 1)) * (rawDistance * 0.9);

        if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
          window.scrollTo({
            top: targetScroll,
            behavior: "smooth",
          });
        }
      }
    },
    [enablePinnedScrub, steps.length, pinDistance, onStepChange, transitionToPanel]
  );

  // Keyboard navigation handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let handled = false;
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        if (activeStepIndex < steps.length - 1) {
          handleStepJump(activeStepIndex + 1);
        }
        handled = true;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        if (activeStepIndex > 0) {
          handleStepJump(activeStepIndex - 1);
        }
        handled = true;
      } else if (e.key === "Home") {
        handleStepJump(0);
        handled = true;
      } else if (e.key === "End") {
        handleStepJump(steps.length - 1);
        handled = true;
      } else {
        const num = parseInt(e.key, 10);
        if (!isNaN(num) && num >= 1 && num <= steps.length) {
          handleStepJump(num - 1);
          handled = true;
        }
      }

      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    [activeStepIndex, steps.length, handleStepJump]
  );

  // GSAP ScrollTrigger Setup
  useEffect(() => {
    if (!enablePinnedScrub || !containerRef.current || !pinFrameRef.current) return;

    const container = containerRef.current;
    const pinFrame = pinFrameRef.current;
    const panels = stepPanelsRef.current.filter(Boolean) as HTMLDivElement[];

    if (panels.length === 0) return;

    const ctx = gsap.context(() => {
      // Position panels initially
      panels.forEach((panel, i) => {
        if (i === 0) {
          gsap.set(panel, { opacity: 1, y: 0, pointerEvents: "auto" });
        } else {
          gsap.set(panel, { opacity: 0, y: 16, pointerEvents: "none" });
        }
      });

      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: pinDistance,
        pin: pinFrame,
        scrub: 0.1,
        anticipatePin: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          setScrollProgress(progress);
          const totalSteps = steps.length;
          const rawIndex = progress * totalSteps;
          const currentIndex = Math.min(totalSteps - 1, Math.floor(rawIndex));

          setActiveStepIndex((prev) => {
            if (prev !== currentIndex) {
              onStepChange?.(currentIndex);
              transitionToPanel(currentIndex);
              return currentIndex;
            }
            return prev;
          });
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [enablePinnedScrub, steps.length, pinDistance, onStepChange, transitionToPanel]);

  // Color tokens based on surface prop
  const isDark = surface === "dark";
  const bgSurfaceClass = isDark
    ? "bg-[var(--color-ink-950)] text-white"
    : "bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]";
  const plateBgClass = isDark
    ? "bg-[var(--color-ink-900)] border-[var(--color-ink-800)]"
    : "bg-[var(--color-bg-subtle)] border-[var(--color-border-subtle)]";
  const textMutedClass = isDark
    ? "text-[var(--color-steel-400)]"
    : "text-[var(--color-text-muted)]";
  const borderSubtleClass = isDark
    ? "border-[var(--color-ink-800)]"
    : "border-[var(--color-border-subtle)]";

  // =========================================================================
  // Static Fallback for Reduced-Motion or Mobile / Small Viewports
  // =========================================================================
  if (!enablePinnedScrub) {
    return (
      <section
        id={id}
        className={`w-full py-16 md:py-24 ${bgSurfaceClass} ${className}`}
        aria-label={storyTitle}
      >
        <div className="container-page space-y-12">
          {/* Section Header Meta */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[var(--color-tungsten-400)] font-semibold tracking-wider">
                {storyEyebrow}
              </span>
              <span className={`opacity-80 ${textMutedClass}`}>
                FRAME {sectionIndex}
              </span>
            </div>
            <div className="max-w-3xl space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight text-inherit">
                {storyTitle}
              </h2>
              <p className={`text-base font-light leading-relaxed ${isDark ? "text-[var(--color-steel-300)]" : "text-[var(--color-text-secondary)]"}`}>
                {storyDescription}
              </p>
            </div>
          </div>

          {/* Calibrated Vertical Cards Stack with Ruler Edge */}
          <RulerEdge side="left" className={`pl-6 md:pl-8 border-l ${borderSubtleClass}`}>
            <div className="space-y-8">
              {steps.map((step) => (
                <article
                  key={step.id}
                  className={`p-6 md:p-8 rounded-sm border ${plateBgClass} space-y-6 transition-colors`}
                >
                  {/* Step Header */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded font-bold bg-[var(--color-ink-950)] text-[var(--color-tungsten-400)] border border-[var(--color-ink-800)]">
                        STAGE {step.stepNumber}
                      </span>
                      {step.badge && (
                        <span className={`px-2 py-0.5 rounded ${textMutedClass} border ${borderSubtleClass}`}>
                          {step.badge}
                        </span>
                      )}
                    </div>
                    {step.qaNote && (
                      <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        {step.qaNote}
                      </span>
                    )}
                  </div>

                  {/* Title & Specs */}
                  <div className="space-y-2">
                    <h3 className="font-heading text-xl md:text-2xl font-bold tracking-tight text-inherit">
                      {step.title}
                    </h3>
                    {step.spec && (
                      <div className="inline-block text-xs font-mono text-[var(--color-petrol-400)] bg-[var(--color-ink-950)] px-2.5 py-1 rounded border border-[var(--color-ink-800)]">
                        {step.spec}
                      </div>
                    )}
                    {step.subtitle && (
                      <p className={`text-sm font-medium ${isDark ? "text-[var(--color-steel-300)]" : "text-[var(--color-petrol-700)]"}`}>
                        {step.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <p className={`text-sm md:text-base leading-relaxed ${isDark ? "text-[var(--color-steel-300)]" : "text-[var(--color-text-secondary)]"}`}>
                    {step.description}
                  </p>

                  {/* Technical Details List */}
                  {step.detailList && step.detailList.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-2">
                      {step.detailList.map((detail, dIdx) => (
                        <li
                          key={dIdx}
                          className={`flex items-center gap-2 p-2 rounded bg-[var(--color-ink-950)] border ${borderSubtleClass} ${textMutedClass}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-tungsten-400)] shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Technical Specimen Plate */}
                  {step.media && (
                    <div className={`mt-4 pt-4 border-t ${borderSubtleClass}`}>
                      <div className={`rounded-sm overflow-hidden border ${borderSubtleClass} aspect-16/9 sm:aspect-21/9`}>
                        {step.media}
                      </div>
                    </div>
                  )}

                  {/* QA & Tolerance Footer */}
                  <div className={`pt-3 border-t ${borderSubtleClass} flex items-center justify-between text-[11px] font-mono ${textMutedClass}`}>
                    <span>CALIBRATION PROTOCOL #{step.stepNumber}</span>
                    <span>TOLERANCE ±0.02 MM · PASS QA ✓</span>
                  </div>
                </article>
              ))}
            </div>
          </RulerEdge>

          {/* Optional Bottom Peek Strip */}
          {peek && (
            <div className={`border-t ${borderSubtleClass} pt-4`}>
              {peek}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // Desktop Pinned Scrub Interactive Shell (GSAP + Calibrated Progress Ruler)
  // =========================================================================
  return (
    <section
      id={id}
      ref={containerRef}
      className={`relative w-full ${bgSurfaceClass} ${className} focus:outline-none`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={storyTitle}
      onKeyDown={handleKeyDown}
    >
      {/* Live Region for Screen Reader Announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Stage {steps[activeStepIndex]?.stepNumber} of {steps.length}: {steps[activeStepIndex]?.title}
      </div>

      <div
        ref={pinFrameRef}
        className="w-full h-[96svh] min-h-[96svh] overflow-hidden flex flex-col justify-between relative bg-inherit"
      >
        <div className="container-page relative h-full flex flex-col justify-between pt-9 sm:pt-11 pb-7 sm:pb-8">
          {/* Top Frame Header & Calibrated Progress Ruler */}
          <header className={`border-b ${borderSubtleClass} pt-[5px] pb-3.5 space-y-3`}>
            {/* Eyebrow & Meta */}
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[var(--color-tungsten-400)] font-semibold tracking-wider">
                {storyEyebrow}
              </span>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className={textMutedClass}>FRAME {sectionIndex}</span>
                <span className="text-[var(--color-tungsten-400)] font-bold">
                  {`STAGE ${steps[activeStepIndex]?.stepNumber} / ${String(steps.length).padStart(2, "0")}`}
                </span>
              </div>
            </div>

            {/* Title & Step Navigation Ruler Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading tracking-tight text-inherit">
                  {storyTitle}
                </h2>
              </div>

              {/* Interactive Step Navigation Ruler */}
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center gap-1.5 p-1 rounded-sm bg-[var(--color-ink-900)] border border-[var(--color-ink-800)]"
                  role="tablist"
                  aria-label="Process stages"
                >
                  {steps.map((step, idx) => {
                    const isActive = activeStepIndex === idx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        onClick={() => handleStepJump(idx)}
                        aria-selected={isActive}
                        aria-label={`Jump to Stage ${step.stepNumber}: ${step.title}`}
                        aria-current={isActive ? "step" : undefined}
                        className={`px-3 py-1 text-xs font-mono transition-all rounded-xs flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-tungsten-400)] ${
                          isActive
                            ? "bg-[var(--color-tungsten-400)] text-[#0A1214] font-bold shadow-xs"
                            : "text-[var(--color-steel-400)] hover:text-white hover:bg-[var(--color-ink-800)]"
                        }`}
                      >
                        <span>{step.stepNumber}</span>
                        <span className="hidden xl:inline text-[11px] font-normal truncate max-w-[120px]">
                          {step.title.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Arrow Step Increment Controls */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepJump(activeStepIndex - 1)}
                    disabled={activeStepIndex === 0}
                    aria-label="Previous metallurgy stage"
                    className="p-1.5 rounded-sm border border-[var(--color-ink-800)] bg-[var(--color-ink-900)] text-[var(--color-steel-400)] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:border-[var(--color-tungsten-400)] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepJump(activeStepIndex + 1)}
                    disabled={activeStepIndex === steps.length - 1}
                    aria-label="Next metallurgy stage"
                    className="p-1.5 rounded-sm border border-[var(--color-ink-800)] bg-[var(--color-ink-900)] text-[var(--color-steel-400)] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:border-[var(--color-tungsten-400)] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Calibrated Millimetric Progress Rail */}
            <div className="relative pt-1">
              <div className="w-full h-1 bg-[var(--color-ink-800)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--color-tungsten-400)] transition-all duration-150 ease-out"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        0,
                        scrollProgress * 100
                      )
                    )}%`,
                  }}
                />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-[var(--color-steel-500)] pt-1 select-none">
                <span>00 MM (RAW BILLET)</span>
                <span>25 MM (FORGED)</span>
                <span>50 MM (LAPPED)</span>
                <span>75 MM (PASSIVATED)</span>
                <span>100 MM (QA PASS)</span>
              </div>
            </div>
          </header>

          {/* Center Main Stage for Active Specimen & Narrative */}
          <main className="relative flex-1 my-4 min-h-[380px] flex items-center">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                ref={(el) => {
                  stepPanelsRef.current[idx] = el;
                }}
                className="absolute inset-0 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                style={{
                  pointerEvents: activeStepIndex === idx ? "auto" : "none",
                }}
              >
                {/* Left Detail Copy & Specs */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[var(--color-tungsten-400)] bg-[var(--color-ink-900)] px-2.5 py-1 rounded border border-[var(--color-ink-800)]">
                      STAGE {step.stepNumber}
                    </span>
                    {step.badge && (
                      <span className={`px-2 py-0.5 rounded text-xs font-mono ${textMutedClass} border ${borderSubtleClass}`}>
                        {step.badge}
                      </span>
                    )}
                    {step.qaNote && (
                      <span className="text-emerald-400 flex items-center gap-1 font-mono text-xs ml-auto">
                        <Check className="w-3.5 h-3.5" />
                        {step.qaNote}
                      </span>
                    )}
                  </div>

                  <h3 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-inherit">
                    {step.title}
                  </h3>

                  {step.spec && (
                    <div className="inline-block text-xs font-mono text-[var(--color-petrol-400)] bg-[var(--color-ink-900)] px-2.5 py-1 rounded border border-[var(--color-ink-800)]">
                      {step.spec}
                    </div>
                  )}

                  {step.subtitle && (
                    <p className={`text-sm sm:text-base font-medium ${isDark ? "text-[var(--color-steel-300)]" : "text-[var(--color-text-secondary)]"}`}>
                      {step.subtitle}
                    </p>
                  )}

                  <p className={`text-sm sm:text-base leading-relaxed max-w-xl ${isDark ? "text-[var(--color-steel-300)]" : "text-[var(--color-text-secondary)]"}`}>
                    {step.description}
                  </p>

                  {/* Detail Checklist */}
                  {step.detailList && step.detailList.length > 0 && (
                    <div className="pt-2">
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                        {step.detailList.map((detail, dIdx) => (
                          <li
                            key={dIdx}
                            className={`flex items-center gap-2 p-2 rounded bg-[var(--color-ink-900)] border ${borderSubtleClass} ${textMutedClass}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-tungsten-400)] shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Keyboard navigation helper pill */}
                  <div className="pt-2 flex items-center gap-2 text-[11px] font-mono text-[var(--color-steel-500)] select-none">
                    <span>KEYBOARD NAVIGATION:</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-400)]">←</kbd>
                    <kbd className="px-1.5 py-0.5 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-400)]">→</kbd>
                    <span>OR SCROLL TO ADVANCE</span>
                  </div>
                </div>

                {/* Right Visual / Specimen Plate */}
                <div className="lg:col-span-6 flex items-center justify-center">
                  <div className={`w-full max-w-xl aspect-4/3 rounded-lg border ${borderSubtleClass} ${plateBgClass} shadow-2xl relative overflow-hidden flex flex-col justify-between`}>
                    {step.media ? (
                      step.media
                    ) : (
                      <div className={`h-full flex items-center justify-center font-mono text-xs ${textMutedClass}`}>
                        [ SPECIMEN STAGE {step.stepNumber} RENDER ]
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </main>

          {/* Bottom Footnote & Calibration Bar */}
          <footer className={`border-t ${borderSubtleClass} pt-2.5 pb-1 mb-[5px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono ${textMutedClass}`}>
            <div className="flex items-center gap-4">
              <span>SCROLL TO ADVANCE CALIBRATION</span>
              <span>·</span>
              <span className="text-[var(--color-tungsten-400)]">TOLERANCE ±0.02 MM</span>
            </div>
            {peek ? (
              <div className="w-full sm:w-auto">{peek}</div>
            ) : (
              <div className="flex items-center gap-3 text-[11px]">
                <span>SIALKOT PRECISION WORKS</span>
                <span>·</span>
                <span>ASTM F899 / ISO 13485</span>
              </div>
            )}
          </footer>
        </div>
      </div>
    </section>
  );
}
