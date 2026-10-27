import React from "react";
import { cn } from "@/lib/utils";

export interface SectionFrameProps {
  id?: string;
  indexNumber?: string;
  eyebrow?: React.ReactNode;
  surface?: "light" | "sunken" | "dark" | "petrol";
  flow?: boolean;
  peek?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  topClassName?: string;
}

/**
 * SectionFrame — 96svh Calibrated Viewport Frame
 * Core layout primitive enforcing the engineering viewport geometry.
 * Desktop: 96svh with 4svh peek. Mobile: Adaptive content-height flow.
 */
export function SectionFrame({
  id,
  indexNumber,
  eyebrow,
  surface = "light",
  flow = false,
  peek,
  children,
  className,
  topClassName,
}: SectionFrameProps): React.JSX.Element {
  const surfaceStyles = {
    light: "bg-[var(--canvas)] text-[var(--text-primary)]",
    sunken: "bg-[var(--surface-sunken)] text-[var(--text-primary)]",
    dark: "bg-[var(--surface-inverse)] text-[var(--text-inverse)]",
    petrol: "bg-[var(--surface-brand)] text-white",
  };

  return (
    <section
      id={id}
      className={cn(
        flow ? "section-flow" : "section-frame",
        surfaceStyles[surface],
        "px-6 relative flex flex-col justify-between",
        className
      )}
    >
      {/* Optional Top Meta Row (Index & Eyebrow) */}
      {(indexNumber || eyebrow) && (
        <div
          className={cn(
            "container-page pt-8 sm:pt-10 flex items-center justify-between text-xs font-mono",
            topClassName
          )}
        >
          {eyebrow && <div>{eyebrow}</div>}
          {indexNumber && (
            <div className="text-[var(--text-muted)] opacity-80 ml-auto">
              FRAME {indexNumber}
            </div>
          )}
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="container-page flex-1 flex flex-col justify-center py-8">
        {children}
      </div>

      {/* 4svh Peek Strip / Footer Ticker */}
      {peek && (
        <div className="w-full border-t border-current/10 py-3 sm:py-4">
          <div className="container-page">{peek}</div>
        </div>
      )}
    </section>
  );
}
