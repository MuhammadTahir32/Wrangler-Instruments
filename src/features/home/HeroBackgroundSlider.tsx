import React, { useState, useEffect, useCallback } from "react";

export interface HeroImageSlide {
  src: string;
  srcSet?: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}

export const HERO_SLIDES: HeroImageSlide[] = [
  {
    src: "/images/hero/hero-bg-1-1920.jpg",
    srcSet:
      "/images/hero/hero-bg-1-768.jpg 768w, /images/hero/hero-bg-1-1280.jpg 1280w, /images/hero/hero-bg-1-1920.jpg 1920w",
    alt: "Precision forged surgical instruments: bone rongeur, retractor, periosteal elevator",
    caption: "Bone Cutters & Retractors · German AISI 420",
    width: 1920,
    height: 1071,
  },
  {
    src: "/images/hero/hero-bg-2-1920.jpg",
    srcSet:
      "/images/hero/hero-bg-2-768.jpg 768w, /images/hero/hero-bg-2-1280.jpg 1280w, /images/hero/hero-bg-2-1920.jpg 1920w",
    alt: "Medical grade German stainless steel surgical scissors, clamp, and tissue forceps",
    caption: "Metzenbaum Scissors & Forceps · ISO 13485:2016",
    width: 1920,
    height: 1071,
  },
  {
    src: "/images/hero/hero-bg-3-1920.jpg",
    srcSet:
      "/images/hero/hero-bg-3-768.jpg 768w, /images/hero/hero-bg-3-1280.jpg 1280w, /images/hero/hero-bg-3-1920.jpg 1920w",
    alt: "Master artisan surgical instruments: curved dissecting scissors, dressing forceps, towel clamp",
    caption: "Master Artisan Finish · Tungsten Carbide Inserts",
    width: 1920,
    height: 1071,
  },
  {
    src: "/images/hero/hero-bg-4-1920.jpg",
    srcSet:
      "/images/hero/hero-bg-4-768.jpg 768w, /images/hero/hero-bg-4-1280.jpg 1280w, /images/hero/hero-bg-4-1920.jpg 1920w",
    alt: "Precision scalpel handle, Senn retractor, and curved hemostatic forceps",
    caption: "Cleanroom Reprocessing · CE MDR Class Ir/Is",
    width: 1920,
    height: 1071,
  },
];

export interface HeroBackgroundSliderProps {
  slides?: HeroImageSlide[];
  intervalMs?: number;
  className?: string;
}

/**
 * HeroBackgroundSlider
 *
 * Full-bleed background image carousel for Section 01 Hero Frame.
 * Features:
 * - 4 high-resolution surgical instrument photographs optimized with responsive srcset
 * - High-priority LCP hint (`fetchPriority="high"`, `loading="eager"`) for initial slide
 * - Sequential delayed preloading for slides 1..3 to prevent critical path congestion
 * - Explicit 1920x1071 dimensions preventing Cumulative Layout Shift (CLS = 0)
 * - Automatic continuous 5-second rotation (5000ms) with smooth 1000ms crossfade
 * - Directional left gradient ensuring crystal-clear text contrast while keeping
 *   the instruments on the right bright, sharp, and eye-grabbing
 * - Zero backdrop-blur or dark obscuring masks over content
 * - Interactive slide indicators with active tungsten gold pill
 * - Accessible ARIA carousel contract
 */
export function HeroBackgroundSlider({
  slides = HERO_SLIDES,
  intervalMs = 5000,
  className = "",
}: HeroBackgroundSliderProps): React.JSX.Element {
  const [activeIndex, setActiveIndex] = useState(0);

  const goToSlide = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  // Post-mount idle preloading for background slides 1..3 (avoids competing with initial LCP)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const timer = setTimeout(() => {
      slides.slice(1).forEach((slide) => {
        const img = new Image();
        img.src = slide.src;
        if (slide.srcSet) {
          img.srcset = slide.srcSet;
        }
      });
    }, 1500);

    return () => clearTimeout(timer);
  }, [slides]);

  // Continuous, robust 5-second automatic rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [intervalMs, slides.length]);

  return (
    <div
      data-testid="hero-background-slider"
      data-active-index={activeIndex}
      className={`absolute inset-0 w-full h-full overflow-hidden select-none z-0 bg-[#070b14] ${className}`}
      aria-roledescription="carousel"
      aria-label="Wrangler surgical instruments photography gallery"
    >
      {/* 4 Stacked Background Images with Smooth Crossfade */}
      <div className="absolute inset-0 w-full h-full z-0">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const isLcpSlide = index === 0;

          return (
            <div
              key={slide.src}
              data-testid={`hero-bg-slide-${index}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.src}
                srcSet={slide.srcSet}
                sizes="100vw"
                alt={slide.alt}
                width={slide.width ?? 1920}
                height={slide.height ?? 1071}
                loading={isLcpSlide ? "eager" : "lazy"}
                fetchPriority={isLcpSlide ? "high" : "low"}
                decoding="async"
                className="w-full h-full object-cover object-right md:object-center"
              />
            </div>
          );
        })}
      </div>

      {/* Optical directional vignette:
          Darkens the left 55% where headline & text sit,
          while letting the surgical instruments on the right remain bright and vibrant */}
      <div
        className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-r from-[#070b14]/95 via-[#070b14]/75 via-45% to-transparent"
        aria-hidden="true"
      />

      {/* Top subtle fade below navbar */}
      <div
        className="absolute top-0 inset-x-0 h-24 z-20 pointer-events-none bg-gradient-to-b from-[#070b14]/80 to-transparent"
        aria-hidden="true"
      />

      {/* Bottom seamless blend into next frame */}
      <div
        className="absolute bottom-0 inset-x-0 h-32 z-20 pointer-events-none bg-gradient-to-t from-[#070b14] to-transparent"
        aria-hidden="true"
      />

      {/* Slide Navigation Indicator Pills & Active Caption */}
      <div
        className="absolute bottom-16 right-6 md:right-12 z-30 flex items-center gap-3 pointer-events-auto"
        role="tablist"
        aria-label="Hero background slides"
      >
        <span className="hidden lg:inline-block text-[11px] font-mono font-medium text-[var(--color-steel-300)] tracking-wider drop-shadow-sm mr-2">
          {slides[activeIndex]?.caption}
        </span>

        <div className="flex items-center gap-2">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={`nav-${slide.src}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show slide ${index + 1} of ${slides.length}: ${slide.caption}`}
                onClick={() => goToSlide(index)}
                className="group relative py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tungsten-400)] rounded-xs"
              >
                <span
                  className={`block h-1.5 transition-all duration-500 rounded-full ${
                    isActive
                      ? "w-10 bg-[var(--color-tungsten-400)] shadow-[0_0_12px_rgba(209,160,84,0.7)]"
                      : "w-3.5 bg-white/30 hover:bg-white/60 group-hover:w-5"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
