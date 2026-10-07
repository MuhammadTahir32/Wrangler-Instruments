import React from "react";
import { cn } from "@/lib/utils";

export interface EyebrowProps {
  index?: string;
  children: React.ReactNode;
  variant?: "tungsten" | "petrol" | "muted" | "white";
  className?: string;
}

/**
 * Eyebrow — Calibrated Specimen & Section Indicator
 * Monospaced uppercase micro-label for engineering drawings and catalog orientation.
 */
export function Eyebrow({
  index,
  children,
  variant = "muted",
  className,
}: EyebrowProps): React.JSX.Element {
  const variantStyles = {
    tungsten: "text-[var(--color-tungsten-400)]",
    petrol: "text-[var(--color-petrol-400)]",
    muted: "text-[var(--text-muted)]",
    white: "text-[var(--color-steel-50)]",
  };

  return (
    <div
      className={cn(
        "font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.08em] flex items-center gap-2",
        variantStyles[variant],
        className
      )}
    >
      {index && (
        <span className="opacity-80">
          {index}
          <span className="mx-1.5 opacity-60">/</span>
        </span>
      )}
      <span>{children}</span>
    </div>
  );
}
