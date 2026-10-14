import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Layers } from "lucide-react";

export interface CursorFollowCategory {
  name: string;
  code: string;
  indexNumber: string;
  skuCount: string;
  grade: string;
  size: string;
}

export interface CursorFollowPlateProps {
  category: CursorFollowCategory | null;
  visible: boolean;
  x: number;
  y: number;
  className?: string;
}

/**
 * CursorFollowPlate — High-precision floating specimen badge that tracks pointer
 * coordinates across the 28-category range index with spring damping physics.
 * Strictly adheres to 02-BRAND-THEME.md (calibrated calipers, zero-bounce, industrial steel & tungsten gold).
 */
export function CursorFollowPlate({
  category,
  visible,
  x,
  y,
  className = "",
}: CursorFollowPlateProps): React.JSX.Element | null {
  const plateRef = useRef<HTMLDivElement>(null);
  const xToRef = useRef<((value: number) => void) | null>(null);
  const yToRef = useRef<((value: number) => void) | null>(null);

  useEffect(() => {
    if (!plateRef.current) return;

    // Initialize high-performance GSAP quickTo setters with caliper deceleration (180ms)
    xToRef.current = gsap.quickTo(plateRef.current, "x", {
      duration: 0.2,
      ease: "power3.out",
    });
    yToRef.current = gsap.quickTo(plateRef.current, "y", {
      duration: 0.2,
      ease: "power3.out",
    });
  }, []);

  useEffect(() => {
    if (!xToRef.current || !yToRef.current) return;
    // Offset card 20px down and to the right of cursor
    xToRef.current(x + 20);
    yToRef.current(y + 12);
  }, [x, y]);

  useEffect(() => {
    if (!plateRef.current) return;

    if (visible && category) {
      gsap.to(plateRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.15,
        ease: "power2.out",
        overwrite: "auto",
      });
    } else {
      gsap.to(plateRef.current, {
        opacity: 0,
        scale: 0.94,
        duration: 0.15,
        ease: "power2.in",
        overwrite: "auto",
      });
    }
  }, [visible, category]);

  if (!category) return null;

  return (
    <div
      ref={plateRef}
      className={`absolute top-0 left-0 pointer-events-none z-50 transition-opacity duration-75 select-none ${className}`}
      style={{
        opacity: 0,
        transform: "translate3d(-9999px, -9999px, 0)",
      }}
      aria-hidden="true"
      data-testid="cursor-follow-plate"
    >
      <div className="w-64 rounded-sm bg-[var(--color-ink-950)]/95 backdrop-blur-md text-white border border-[var(--color-tungsten-400)]/80 shadow-2xl p-3 space-y-2">
        {/* Header Metadata */}
        <div className="flex items-center justify-between text-[10px] font-mono border-b border-[var(--color-ink-800)] pb-1.5">
          <span className="text-[var(--color-tungsten-400)] font-bold">
            SPECIMEN #{category.indexNumber}
          </span>
          <span className="text-[var(--color-petrol-400)]">
            WS-{category.code}
          </span>
        </div>

        {/* Category Identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4 text-[var(--color-tungsten-400)]" />
          </div>
          <div className="min-w-0">
            <div className="font-heading font-bold text-xs truncate text-white">
              {category.name}
            </div>
            <span className="block font-mono text-[9px] text-[var(--color-steel-400)]">
              {category.skuCount} · AVAILABLE
            </span>
          </div>
        </div>

        {/* Technical Metallurgy Snippet */}
        <div className="text-[10px] font-mono text-[var(--color-steel-300)] bg-[var(--color-ink-900)] p-1.5 rounded border border-[var(--color-ink-800)]">
          <div className="text-[9px] text-[var(--color-steel-500)]">METALLURGY / ASTM F899</div>
          <div className="truncate text-white">{category.grade}</div>
        </div>

        {/* Caliper Cue */}
        <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-500)] pt-0.5">
          <span>TOLERANCE ±0.05 MM</span>
          <span className="text-[var(--color-tungsten-400)]">CLICK TO DOCK →</span>
        </div>
      </div>
    </div>
  );
}
