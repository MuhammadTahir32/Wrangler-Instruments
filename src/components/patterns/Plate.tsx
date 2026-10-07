import React from "react";
import { cn } from "@/lib/utils";
import { DimensionCallout } from "./DimensionCallout";

export interface PlateProps {
  aspectRatio?: "4/5" | "1/1" | "16/9";
  sku?: string;
  indexNumber?: string;
  dimension?: string;
  state?: "default" | "loading" | "disabled" | "error";
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * Plate — Calibrated Surgical Specimen Card Frame
 * Standard 4:5 frame featuring index numbers, SKU labels, dimension callouts,
 * and complete 7-state matrix support.
 */
export function Plate({
  aspectRatio = "4/5",
  sku,
  indexNumber,
  dimension,
  state = "default",
  children,
  className,
  onClick,
}: PlateProps): React.JSX.Element {
  const aspectClass = {
    "4/5": "aspect-[4/5]",
    "1/1": "aspect-square",
    "16/9": "aspect-video",
  }[aspectRatio];

  if (state === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading instrument specimen"
        className={cn(
          "relative w-full rounded-none bg-[var(--color-steel-200)] animate-pulse border border-[var(--border-subtle)] flex flex-col justify-between p-4",
          aspectClass,
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-3 w-8 bg-[var(--color-steel-300)] rounded" />
          <div className="h-3 w-16 bg-[var(--color-steel-300)] rounded" />
        </div>
        <div className="w-16 h-16 rounded-full bg-[var(--color-steel-300)]/60 mx-auto" />
        <div className="h-3 w-24 bg-[var(--color-steel-300)] mx-auto rounded" />
      </div>
    );
  }

  if (state === "error") {
    return (
      <div
        role="alert"
        className={cn(
          "relative w-full rounded-none bg-[var(--color-steel-100)] border border-[var(--color-error-solid)]/40 flex flex-col items-center justify-center p-6 text-center",
          aspectClass,
          className
        )}
      >
        <div className="w-12 h-12 rounded-full bg-[var(--color-error-tint)] flex items-center justify-center text-[var(--color-error-solid)] font-mono text-xs mb-3">
          404
        </div>
        <div className="font-mono text-xs text-[var(--text-muted)]">
          {sku ? `Specimen ${sku} Missing` : "Specimen Drawing Unavailable"}
        </div>
      </div>
    );
  }

  const isInteractive = Boolean(onClick);

  return (
    <div
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={state !== "disabled" ? onClick : undefined}
      onKeyDown={
        isInteractive && state !== "disabled"
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      aria-disabled={state === "disabled" ? "true" : undefined}
      className={cn(
        "group relative w-full overflow-hidden bg-[var(--color-steel-100)] border border-[var(--border-subtle)] flex flex-col justify-between p-4 transition-all duration-150 select-none",
        aspectClass,
        // Hover state
        state !== "disabled" &&
          "hover:border-[var(--text-primary)] hover:shadow-md hover:bg-[var(--surface)]",
        // Focus state
        isInteractive && "focus-visible",
        // Active click compression
        state !== "disabled" && isInteractive && "active:translate-y-[1px]",
        // Disabled state
        state === "disabled" && "opacity-40 cursor-not-allowed grayscale",
        className
      )}
    >
      {/* Top Header: Index & SKU */}
      <div className="flex items-center justify-between text-[11px] font-mono z-10">
        {indexNumber && (
          <span className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
            #{indexNumber}
          </span>
        )}
        {sku && (
          <span className="text-[var(--color-steel-500)] font-semibold tracking-wide ml-auto">
            {sku}
          </span>
        )}
      </div>

      {/* Main Specimen Slot */}
      <div className="relative flex-1 flex items-center justify-center p-2 overflow-hidden">
        {children}
      </div>

      {/* Disabled Overlay Badge */}
      {state === "disabled" && (
        <div className="absolute inset-0 bg-[var(--color-steel-100)]/80 flex items-center justify-center z-20">
          <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-[var(--color-steel-800)] text-white rounded-sm uppercase tracking-wider">
            Discontinued
          </span>
        </div>
      )}

      {/* Bottom Dimension Callout */}
      {dimension && (
        <div className="z-10 pt-2 flex justify-center">
          <DimensionCallout dimension={dimension} />
        </div>
      )}
    </div>
  );
}
