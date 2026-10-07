import React from "react";
import { cn } from "@/lib/utils";

export interface DimensionCalloutProps {
  dimension: string;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

/**
 * DimensionCallout — Calibrated Physical Metric Indicator
 * Features end-ticks and mono measurement label modeled after engineering drawings.
 */
export function DimensionCallout({
  dimension,
  orientation = "horizontal",
  className,
}: DimensionCalloutProps): React.JSX.Element {
  if (orientation === "vertical") {
    return (
      <div
        className={cn(
          "inline-flex flex-col items-center select-none font-mono text-[10px] sm:text-[11px] text-[var(--color-steel-400)]",
          className
        )}
        aria-label={`Dimension measurement: ${dimension}`}
      >
        {/* Top Tick */}
        <div className="w-2.5 h-[1px] bg-current" />
        {/* Top Hairline */}
        <div className="w-[1px] h-3 bg-current" />
        {/* Label */}
        <span className="py-1 [writing-mode:vertical-rl] rotate-180 tracking-wider">
          {dimension}
        </span>
        {/* Bottom Hairline */}
        <div className="w-[1px] h-3 bg-current" />
        {/* Bottom Tick */}
        <div className="w-2.5 h-[1px] bg-current" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center w-full max-w-xs select-none font-mono text-[10px] sm:text-[11px] text-[var(--color-steel-400)]",
        className
      )}
      aria-label={`Dimension measurement: ${dimension}`}
    >
      {/* Left Tick */}
      <div className="h-2.5 w-[1px] bg-current shrink-0" />
      {/* Left Hairline */}
      <div className="h-[1px] flex-1 bg-current" />
      {/* Label */}
      <span className="px-2 shrink-0 tracking-wider text-center">
        {dimension}
      </span>
      {/* Right Hairline */}
      <div className="h-[1px] flex-1 bg-current" />
      {/* Right Tick */}
      <div className="h-2.5 w-[1px] bg-current shrink-0" />
    </div>
  );
}
