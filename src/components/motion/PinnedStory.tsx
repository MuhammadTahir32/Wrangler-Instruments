import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./useMotion";

gsap.registerPlugin(ScrollTrigger);

export interface PinnedStoryStep {
  id: string;
  stepNumber: string; // e.g. "01", "02"
  badge?: string;
  title: string;
  subtitle?: string;
  description: string;
  detailList?: string[];
  media?: React.ReactNode;
}

export interface PinnedStoryProps {
  steps: PinnedStoryStep[];
  className?: string;
  pinDistance?: string; // e.g. "+=2000"
}

/**
 * PinnedStory — Calibrated scrub timeline shell for multi-step engineering narratives.
 *
 * Requirements:
 * - Desktop + motion enabled: Pins viewport frame and scrubs through sequential steps.
 * - Reduced motion or mobile: Automatically swaps to a clean vertical card sequence
 *   with full technical content accessible and zero scroll-hijacking.
 */
export function PinnedStory({
  steps,
  className = "",
  pinDistance = "+=2400",
}: PinnedStoryProps): React.JSX.Element {
  const { canAnimate, isDesktop } = useMotion();
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const pinFrameRef = useRef<HTMLDivElement>(null);
  const stepPanelsRef = useRef<(HTMLDivElement | null)[]>([]);

  const enablePinnedScrub = canAnimate && isDesktop;

  useEffect(() => {
    if (!enablePinnedScrub || !containerRef.current || !pinFrameRef.current) return;

    const container = containerRef.current;
    const pinFrame = pinFrameRef.current;
    const panels = stepPanelsRef.current.filter(Boolean) as HTMLDivElement[];

    if (panels.length === 0) return;

    // Initially position all panels except the first one out of frame
    panels.forEach((panel, i) => {
      if (i === 0) {
        gsap.set(panel, { opacity: 1, y: 0, pointerEvents: "auto" });
      } else {
        gsap.set(panel, { opacity: 0, y: 24, pointerEvents: "none" });
      }
    });

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: pinDistance,
      pin: pinFrame,
      scrub: 0.5,
      onUpdate: (self) => {
        const progress = self.progress;
        const totalSteps = steps.length;
        const stepFraction = 1 / totalSteps;
        const currentIndex = Math.min(
          totalSteps - 1,
          Math.floor(progress / stepFraction)
        );
        setActiveStepIndex(currentIndex);

        // Smooth panel crossfade
        panels.forEach((panel, i) => {
          if (i === currentIndex) {
            gsap.to(panel, {
              opacity: 1,
              y: 0,
              duration: 0.25,
              pointerEvents: "auto",
              overwrite: "auto",
            });
          } else {
            gsap.to(panel, {
              opacity: 0,
              y: i < currentIndex ? -20 : 24,
              duration: 0.25,
              pointerEvents: "none",
              overwrite: "auto",
            });
          }
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, [enablePinnedScrub, steps.length, pinDistance]);

  const handleStepJump = (index: number) => {
    if (!enablePinnedScrub || !containerRef.current) return;
    const trigger = ScrollTrigger.getById(`story-${steps[0]?.id}`);
    const scrollTarget =
      containerRef.current.offsetTop +
      (index / steps.length) * (containerRef.current.offsetHeight - window.innerHeight);

    window.scrollTo({
      top: scrollTarget,
      behavior: "smooth",
    });
    if (trigger) trigger.update();
  };

  // Static Fallback for Reduced-Motion or Mobile / Small Screens
  if (!enablePinnedScrub) {
    return (
      <section
        className={`w-full py-16 space-y-12 ${className}`}
        aria-label="Story Steps"
      >
        <div className="container-page space-y-12">
          {steps.map((step) => (
            <article
              key={step.id}
              className="plate p-6 md:p-8 space-y-4 border border-[var(--color-border-subtle)]"
            >
              <div className="flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
                <span>PHASE {step.stepNumber}</span>
                {step.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]">
                    {step.badge}
                  </span>
                )}
              </div>
              <h3 className="font-heading text-xl md:text-2xl text-[var(--color-text-primary)] font-semibold">
                {step.title}
              </h3>
              {step.subtitle && (
                <p className="text-sm font-medium text-[var(--color-petrol-700)]">
                  {step.subtitle}
                </p>
              )}
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {step.description}
              </p>
              {step.detailList && step.detailList.length > 0 && (
                <ul className="text-xs font-mono space-y-1.5 pt-2 text-[var(--color-text-muted)]">
                  {step.detailList.map((detail, dIdx) => (
                    <li key={dIdx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-petrol-500)]" />
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
              {step.media && <div className="mt-6 pt-4 border-t border-[var(--color-border-subtle)]">{step.media}</div>}
            </article>
          ))}
        </div>
      </section>
    );
  }

  // Pinned Scrub Desktop Interactive Shell
  return (
    <section ref={containerRef} className={`relative w-full ${className}`}>
      <div
        ref={pinFrameRef}
        className="w-full h-screen overflow-hidden flex flex-col justify-center relative bg-[var(--color-bg-primary)]"
      >
        <div className="container-page relative h-full max-h-[85vh] flex flex-col justify-between py-12">
          {/* Top Progress & Step Ticker */}
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono tracking-widest text-[var(--color-text-muted)]">
                SPECIMEN METALLURGY
              </span>
              <div className="flex items-center gap-2">
                {steps.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleStepJump(idx)}
                    className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                      activeStepIndex === idx
                        ? "w-8 bg-[var(--color-petrol-600)]"
                        : "w-3 bg-[var(--color-border-subtle)] hover:bg-[var(--color-text-muted)]"
                    }`}
                    aria-label={`Jump to Step ${step.stepNumber}: ${step.title}`}
                    aria-current={activeStepIndex === idx ? "step" : undefined}
                  />
                ))}
              </div>
            </div>
            <div className="font-mono text-xs text-[var(--color-text-secondary)]">
              {steps[activeStepIndex]?.stepNumber} / {String(steps.length).padStart(2, "0")}
            </div>
          </div>

          {/* Center Main Stage for Panels */}
          <div className="relative flex-1 my-6 min-h-[420px]">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                ref={(el) => {
                  stepPanelsRef.current[idx] = el;
                }}
                className="absolute inset-0 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
              >
                {/* Left Detail Copy */}
                <div className="md:col-span-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)]">
                      STAGE {step.stepNumber}
                    </span>
                    {step.badge && (
                      <span className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] border border-[var(--color-border-subtle)]">
                        {step.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading text-3xl md:text-4xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                    {step.title}
                  </h3>
                  {step.subtitle && (
                    <p className="text-base font-medium text-[var(--color-text-secondary)]">
                      {step.subtitle}
                    </p>
                  )}
                  <p className="text-sm md:text-base text-[var(--color-text-secondary)] leading-relaxed max-w-xl">
                    {step.description}
                  </p>
                  {step.detailList && step.detailList.length > 0 && (
                    <div className="pt-2">
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-[var(--color-text-muted)]">
                        {step.detailList.map((detail, dIdx) => (
                          <li
                            key={dIdx}
                            className="flex items-center gap-2 p-2 rounded bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-petrol-500)] shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Visual / Specimen Plate */}
                <div className="md:col-span-6 flex items-center justify-center">
                  <div className="w-full max-w-lg aspect-4/3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-4 flex items-center justify-center relative overflow-hidden shadow-sm">
                    {step.media ? (
                      step.media
                    ) : (
                      <div className="text-center font-mono text-xs text-[var(--color-text-muted)]">
                        [ SPECIMEN STAGE {step.stepNumber} RENDER ]
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Footnote Ruler */}
          <div className="border-t border-[var(--color-border-subtle)] pt-3 flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
            <span>SCROLL TO ADVANCE CALIBRATION</span>
            <span>TOLERANCE ±0.02 MM</span>
          </div>
        </div>
      </div>
    </section>
  );
}
