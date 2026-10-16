import React, { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, ChevronRight, Layers, Sparkles } from "lucide-react";
import { Eyebrow, Plate, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { CLINICAL_SPECIALTY_COLUMNS } from "@/components/layout/nav-data";
import { useMotion } from "@/components/motion/useMotion";
import { CursorFollowPlate } from "@/components/motion/CursorFollowPlate";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";
import { m, AnimatePresence } from "motion/react";

// Flatten all 28 categories with their zero-padded numbering
export const ALL_28_CATEGORIES = CLINICAL_SPECIALTY_COLUMNS.flatMap(
  (col) => col.items
).map((cat, idx) => ({
  ...cat,
  indexNumber: String(idx + 1).padStart(2, "0"),
  skuCount: "05 SKUs",
  specimenName: `Master ${cat.name} Specimen`,
  grade: "German AISI 420 Martensitic",
  size: "140 mm – 220 mm",
}));

const DEFAULT_CATEGORY = ALL_28_CATEGORIES[0]!;

/**
 * Section 02: The Range — Typographic Index & Specimen Preview (P8-02)
 *
 * Requirements:
 * - Desktop + pointer: Cursor-follow floating specimen plate with spring damping physics.
 * - Right Inspector: Framer Motion crossfade transition between clinical categories.
 * - Keyboard Focus: Navigating with Tab or Arrow keys docks the focused category into the inspector.
 * - Reduced-Motion: Cursor-following disabled; category switches are instant without lag.
 * - Mobile (< 768px): Clean touch-friendly layout with direct category selection.
 */
export function RangeSection(): React.JSX.Element {
  const { canAnimate, isDesktop, prefersReducedMotion } = useMotion();
  const [activeCategory, setActiveCategory] = useState(DEFAULT_CATEGORY);
  const [hoveredCategory, setHoveredCategory] = useState<typeof DEFAULT_CATEGORY | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const matrixContainerRef = useRef<HTMLDivElement>(null);
  const currentCategory = activeCategory ?? DEFAULT_CATEGORY;

  // Track container dimensions for dynamic boundary clamping & edge collision detection
  useEffect(() => {
    if (!matrixContainerRef.current) return;
    const updateSize = () => {
      if (matrixContainerRef.current) {
        const rect = matrixContainerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateSize);
      ro.observe(matrixContainerRef.current);
      return () => ro.disconnect();
    } else {
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }
  }, []);

  // Track mouse coordinates relative to category directory container
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!matrixContainerRef.current) return;
    const rect = matrixContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });
    setContainerSize({ width: rect.width, height: rect.height });

    // When pointer enters the rightmost scrollbar track zone (within 20px of edge),
    // dismiss cursor follower so scrollbar track/thumb can be dragged completely unobstructed
    if (x >= rect.width - 20) {
      setIsHovering(false);
    } else if (canAnimate && isDesktop && !prefersReducedMotion) {
      setIsHovering(true);
    }
  }, [canAnimate, isDesktop, prefersReducedMotion]);

  const handleMouseEnterContainer = useCallback(() => {
    if (canAnimate && isDesktop && !prefersReducedMotion) {
      setIsHovering(true);
    }
  }, [canAnimate, isDesktop, prefersReducedMotion]);

  const handleMouseLeaveContainer = useCallback(() => {
    setIsHovering(false);
    setHoveredCategory(null);
  }, []);

  // Keyboard navigation across categories with auto-scroll into view
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      let nextIndex = index;
      if (e.key === "ArrowDown") {
        nextIndex = Math.min(ALL_28_CATEGORIES.length - 1, index + 1);
      } else if (e.key === "ArrowUp") {
        nextIndex = Math.max(0, index - 1);
      } else if (e.key === "Home") {
        nextIndex = 0;
      } else if (e.key === "End") {
        nextIndex = ALL_28_CATEGORIES.length - 1;
      }

      if (nextIndex !== index) {
        e.preventDefault();
        const nextCat = ALL_28_CATEGORIES[nextIndex];
        if (nextCat) {
          setActiveCategory(nextCat);
          setHoveredCategory(nextCat);
          // Focus the button in DOM and ensure it scrolls into view
          const nextBtn = matrixContainerRef.current?.querySelector<HTMLButtonElement>(
            `button[data-category-slug="${nextCat.slug}"]`
          );
          if (nextBtn) {
            nextBtn.focus();
            nextBtn.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
          }
        }
      }
    },
    []
  );

  const isTestEnv =
    typeof process !== "undefined" &&
    (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST));
  const shouldAnimate = canAnimate && !prefersReducedMotion && !isTestEnv;
  const enableCursorFollow = canAnimate && isDesktop && !prefersReducedMotion;

  return (
    <SectionFrame
      id="range"
      surface="light"
      className="min-h-0 lg:h-[96svh] lg:min-h-[96svh]"
      peek={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs font-mono text-[var(--text-muted)] w-full py-0.5">
          <div>28 Clinical Specialties · 140 Verified Instrument SKUs</div>
          <a
            href="/products"
            className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Open Complete Filterable Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative">
        {/* Left Column: Typographic Index List (Occupies 7 columns) */}
        <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
          <Reveal variant="up" delay={0.1}>
            <div className="space-y-2">
              <Eyebrow index="02" variant="petrol">
                MASTER SPECIMEN INDEX · 28 CATEGORIES
              </Eyebrow>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
                The 28 Clinical Categories.
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xl">
                From delicate ophthalmic micro-calipers to heavy orthopedic bone rongeurs,
                every instrument is engineered to exacting tolerances.
              </p>
            </div>
          </Reveal>

          {/* 2-Column Responsive Category Matrix with Cursor Follower */}
          <div
            ref={matrixContainerRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnterContainer}
            onMouseLeave={handleMouseLeaveContainer}
            className="relative border-y border-[var(--border-default)] py-2.5 overflow-visible rounded-xs"
            role="region"
            aria-label="Clinical categories directory"
          >
            {/* GSAP Cursor-Follow Floating Plate (Visible only on pointer hover) */}
            {enableCursorFollow && (
              <CursorFollowPlate
                category={hoveredCategory || activeCategory}
                visible={isHovering}
                x={mousePos.x}
                y={mousePos.y}
                containerWidth={containerSize.width}
                containerHeight={containerSize.height}
              />
            )}

            <div
              data-lenis-prevent="true"
              className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 xl:gap-x-6 gap-y-1 max-h-[16rem] sm:max-h-[18rem] lg:max-h-[19.5rem] overflow-y-auto overscroll-contain pr-2 scrollbar-calibrated"
              aria-label="Category list"
            >
              {ALL_28_CATEGORIES.map((cat, idx) => {
                const isSelected = activeCategory.slug === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    data-category-slug={cat.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onMouseEnter={() => {
                      setHoveredCategory(cat);
                      setActiveCategory(cat);
                      if (enableCursorFollow) setIsHovering(true);
                    }}
                    onFocus={() => {
                      setActiveCategory(cat);
                      setIsHovering(false); // Hide cursor follower during pure keyboard navigation
                    }}
                    onClick={() => {
                      setActiveCategory(cat);
                      if (!isTestEnv && typeof window !== "undefined") {
                        window.location.href = `/products?category=${cat.slug}`;
                      }
                    }}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`group flex items-center justify-between py-1.5 px-2.5 rounded-sm text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-petrol-600)] ${
                      isSelected
                        ? "bg-[var(--surface)] shadow-xs border border-[var(--color-petrol-500)] text-[var(--color-petrol-700)] font-semibold ring-1 ring-[var(--color-petrol-500)]/30"
                        : "hover:bg-[var(--surface)] text-[var(--text-primary)] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="font-mono text-[11px] text-[var(--text-muted)] group-hover:text-[var(--color-petrol-600)]">
                        {cat.indexNumber}.
                      </span>
                      <span className="text-xs truncate">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--color-steel-500)] shrink-0 ml-2">
                      <span>{cat.skuCount}</span>
                      <ChevronRight
                        className={`w-3 h-3 transition-transform ${
                          isSelected
                            ? "text-[var(--color-petrol-600)] translate-x-0.5"
                            : "opacity-0 group-hover:opacity-100"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Keyboard & Touch Interaction Help Hint */}
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline">USE</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] border border-[var(--border-default)] text-[var(--text-primary)]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] border border-[var(--border-default)] text-[var(--text-primary)]">↓</kbd>
              <span>OR HOVER TO INSPECT</span>
            </div>
            <span>28 SPECIALTIES LOADED</span>
          </div>
        </div>

        {/* Right Column: Specimen Plate Inspector (Occupies 5 columns) */}
        <div className="lg:col-span-5 flex flex-col items-center w-full">
          <div className="w-full max-w-[280px] sm:max-w-[305px] xl:max-w-[325px]">
            <div className="mb-2 flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
              <span className="flex items-center gap-1 text-[var(--color-tungsten-700)] font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SPECIMEN PREVIEW</span>
              </span>
              <span>INDEX #{currentCategory.indexNumber}</span>
            </div>

            <Plate
              aspectRatio="4/5"
              sku={`WS-${currentCategory.code}`}
              indexNumber={currentCategory.indexNumber}
              dimension={currentCategory.size}
              className="bg-[var(--surface)] border-[var(--border-default)] shadow-lg transition-all"
            >
              <LazyMotionRoot>
                <AnimatePresence mode={shouldAnimate ? "popLayout" : undefined}>
                  <m.div
                    key={currentCategory.slug}
                    initial={
                      shouldAnimate
                        ? { opacity: 0, y: 4 }
                        : false
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldAnimate
                        ? { opacity: 0, y: -4 }
                        : undefined
                    }
                    transition={{
                      duration: shouldAnimate ? 0.15 : 0,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex flex-col items-center justify-center p-3 sm:p-3.5 text-center space-y-3"
                  >
                    {/* Visual Specimen Icon Stage */}
                    <div className="w-32 h-36 sm:w-36 sm:h-40 rounded bg-[var(--color-steel-50)] border border-[var(--border-default)] flex flex-col items-center justify-center p-3 shadow-inner">
                      <Layers className="w-10 h-10 text-[var(--color-petrol-600)] stroke-[1.25]" />
                      <span className="font-mono text-[10px] text-[var(--text-muted)] mt-2 uppercase tracking-wider font-semibold">
                        {currentCategory.code}
                      </span>
                      <span className="font-mono text-[9px] text-[var(--color-steel-500)] mt-0.5">
                        SPECIMEN #{currentCategory.indexNumber}
                      </span>
                    </div>

                    {/* Metadata & Technical Specs */}
                    <div className="space-y-0.5">
                      <h3 className="text-sm sm:text-base font-bold font-heading text-[var(--text-primary)]">
                        {currentCategory.name}
                      </h3>
                      <div className="text-xs font-mono text-[var(--color-petrol-600)] font-medium">
                        {currentCategory.grade}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)]">
                        Calibrated tolerance: ±0.05 mm · Passivated ASTM A967
                      </div>
                    </div>

                    {/* Direct Explore CTA Link */}
                    <a
                      href={`/products?category=${currentCategory.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-[var(--color-petrol-600)]"
                    >
                      <span>Explore {currentCategory.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </m.div>
                </AnimatePresence>
              </LazyMotionRoot>
            </Plate>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
