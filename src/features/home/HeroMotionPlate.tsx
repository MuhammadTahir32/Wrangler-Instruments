import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/components/motion/useMotion";
import { MOTION_DURATIONS, MOTION_EASINGS } from "@/components/motion/tokens";
import { Plate } from "@/components/patterns";

gsap.registerPlugin(ScrollTrigger);

export interface HeroMotionPlateProps {
  sku: string;
  indexNumber: string;
  dimension: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * HeroMotionPlate — Calibrated Specimen Settle, Ruler Draw & 3D Pointer Tilt
 * Adheres to MOTION-STORYBOARDS.md §4:
 * 1. Entry: Scales from 0.96 to 1.0 with blur decay and out-expo settle.
 * 2. Ruler Draw: Draws vertical caliper hairline dynamically.
 * 3. Pointer Tilt: Restrained 3D tilt (max 2.5°) responding to cursor position.
 * 4. Parallax Drift: 0.85x drift rate on scroll.
 * 5. Reduced-Motion: Renders static layout immediately if requested.
 */
export function HeroMotionPlate({
  sku,
  indexNumber,
  dimension,
  children,
  className,
}: HeroMotionPlateProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const rulerLineRef = useRef<HTMLDivElement>(null);
  const { canAnimate, prefersReducedMotion } = useMotion();

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    if (!canAnimate || prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Entrance Settle Timeline
      if (plateRef.current) {
        gsap.fromTo(
          plateRef.current,
          { opacity: 0, scale: 0.96, filter: "blur(6px)" },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: MOTION_DURATIONS.slow,
            delay: 0.25,
            ease: MOTION_EASINGS.outExpo,
          }
        );
      }

      // 2. Ruler Hairline Draw Animation
      if (rulerLineRef.current) {
        gsap.fromTo(
          rulerLineRef.current,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            duration: MOTION_DURATIONS.slow,
            delay: 0.45,
            ease: MOTION_EASINGS.outExpo,
          }
        );
      }

      // 3. Parallax Scroll Drift
      if (containerRef.current) {
        gsap.to(containerRef.current, {
          y: -32,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top center",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [canAnimate, prefersReducedMotion]);

  // Pointer tilt listener
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (!canAnimate || prefersReducedMotion || !plateRef.current) return;

    const rect = plateRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within element
    const y = e.clientY - rect.top; // y position within element

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation clamped to max 2.5 degrees per Caliper Standard
    const rotateX = Math.max(-2.5, Math.min(2.5, ((y - centerY) / centerY) * -2.5));
    const rotateY = Math.max(-2.5, Math.min(2.5, ((x - centerX) / centerX) * 2.5));

    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = (): void => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const transformStyle = prefersReducedMotion
    ? undefined
    : {
        transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: "transform 150ms cubic-bezier(0.16, 1, 0.3, 1)",
      };

  return (
    <div
      ref={containerRef}
      className="w-full max-w-sm sm:max-w-md select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={plateRef}
        style={transformStyle}
        className="will-change-transform"
        data-testid="hero-motion-plate-container"
      >
        <Plate
          aspectRatio="4/5"
          sku={sku}
          indexNumber={indexNumber}
          dimension={dimension}
          className={className}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Calibrated Animated Ruler Guide */}
            <div
              ref={rulerLineRef}
              data-testid="hero-ruler-draw-line"
              className="absolute left-2 inset-y-4 w-[1px] bg-[var(--color-ink-700)] hidden sm:block"
            />
            {children}
          </div>
        </Plate>
      </div>
    </div>
  );
}
