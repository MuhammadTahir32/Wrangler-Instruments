import React from "react";
import { cn } from "@/lib/utils";

export interface RulerEdgeProps {
  side?: "left" | "right" | "top" | "bottom";
  className?: string;
  children?: React.ReactNode;
}

/**
 * RulerEdge — Fine Ticked Edge Indicator
 * Signature brand device rendering calibrated hairline measurement marks.
 */
export function RulerEdge({
  side = "left",
  className,
  children,
}: RulerEdgeProps): React.JSX.Element {
  const sideStyles = {
    left: "ruler-edge pl-4",
    right: "border-r border-[var(--border-default)] pr-4 relative before:content-[''] before:absolute before:top-0 before:right-0 before:bottom-0 before:w-[6px] before:[background-image:repeating-linear-gradient(to_bottom,var(--border-strong)_0,var(--border-strong)_1px,transparent_1px,transparent_8px)]",
    top: "border-t border-[var(--border-default)] pt-4 relative before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[6px] before:[background-image:repeating-linear-gradient(to_right,var(--border-strong)_0,var(--border-strong)_1px,transparent_1px,transparent_8px)]",
    bottom: "border-b border-[var(--border-default)] pb-4 relative before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:[background-image:repeating-linear-gradient(to_right,var(--border-strong)_0,var(--border-strong)_1px,transparent_1px,transparent_8px)]",
  };

  return (
    <div className={cn("relative", sideStyles[side], className)}>
      {children}
    </div>
  );
}
