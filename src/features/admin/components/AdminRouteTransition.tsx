/**
 * AdminRouteTransition — High-Performance Admin Route Transition Manager
 * Wrangler Surgical Instruments · P6
 * Provides smooth, clinical, eye-grabbing page-switch transitions for operations console.
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { useLocation } from "@tanstack/react-router";
import { m, AnimatePresence } from "motion/react";
import { useMotion } from "@/components/motion/useMotion";

export interface AdminRouteTransitionProps {
  children: React.ReactNode;
  className?: string;
  pathname?: string;
}

function useSafePathname(override?: string): string {
  if (override) return override;
  try {
    const loc = useLocation();
    return loc.pathname;
  } catch {
    if (typeof window !== "undefined") {
      return window.location.pathname || "/admin";
    }
    return "/admin";
  }
}

export function AdminRouteTransition({
  children,
  className = "",
  pathname: customPathname,
}: AdminRouteTransitionProps): React.JSX.Element {
  const currentPathname = useSafePathname(customPathname);
  const { prefersReducedMotion, canAnimate } = useMotion();

  const shouldAnimate = canAnimate && !prefersReducedMotion;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={currentPathname}
        initial={
          shouldAnimate
            ? { opacity: 0, y: 8 }
            : false
        }
        animate={{ opacity: 1, y: 0 }}
        exit={
          shouldAnimate
            ? { opacity: 0, y: -6 }
            : undefined
        }
        transition={{
          duration: shouldAnimate ? 0.22 : 0,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`w-full ${className}`}
        data-testid="admin-route-transition-container"
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
