/**
 * RouteTransition — Calibrated SPA Route Transition & Lifecycle Manager
 * Wrangler Surgical Instruments · P8-08
 * Follows 01-PRD.md §10, 02-BRAND-THEME.md §10, and MOTION-STORYBOARDS.md §1
 * Strict TypeScript: Zero `any` policy
 */

import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { m, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./useMotion";
import { useLenisContext } from "./LenisProvider";

gsap.registerPlugin(ScrollTrigger);

export interface RouteTransitionProps {
  children: React.ReactNode;
  className?: string;
  /** Explicit pathname override for testing or manual route controls */
  pathname?: string;
}

/**
 * Maps known URL pathnames to accessible human-readable page announcements.
 */
const ROUTE_ANNOUNCEMENT_NAMES: Record<string, string> = {
  "/": "Home — Precision Forged in Sialkot",
  "/products": "Surgical Instruments Catalog",
  "/categories": "Surgical Specialties & Instrument Categories",
  "/quote": "Request for Quotation (RFQ) Dossier",
  "/basket": "Procurement Basket",
  "/checkout": "Direct Delivery COD Checkout",
  "/about": "About Wrangler Surgical Instruments",
  "/quality": "Quality Assurance & Metallurgy",
  "/quality-certifications": "Regulatory Certifications & Audits",
  "/quality-rd": "Research & Metallurgical Development",
  "/solutions": "Clinical Procurement Solutions",
  "/solutions-single-use": "Single-Use Surgical Solutions",
  "/private-label": "Private Label & OEM Manufacturing",
  "/resources": "Clinical Library & Reprocessing Guides",
  "/export-logistics": "Global Export Logistics & Air Corridors",
  "/contact": "Contact Surgical Sales Directorate",
  "/terms": "Terms of Commercial Supply",
  "/privacy": "Privacy Policy & GDPR Compliance",
  "/shipping-returns": "Shipping & Consignment Terms",
  "/cookies": "Cookie Policy",
  "/responsibility": "CSR & Social Compliance",
};

/**
 * Safely resolves current pathname even when rendered outside a TanStack Router context.
 */
function useSafePathname(override?: string): string {
  if (override) {
    return override;
  }
  try {
    const loc = useLocation();
    return loc.pathname;
  } catch {
    if (typeof window !== "undefined") {
      return window.location.pathname || "/";
    }
    return "/";
  }
}

/**
 * RouteTransition Component
 * Coordinates:
 * 1. Fast 180ms decelerating GPU outlet transition (instantaneous 0ms for reduced-motion).
 * 2. GSAP ScrollTrigger lifecycle: kills previous route triggers, refreshes for incoming DOM.
 * 3. Lenis / Window scroll-to-top reset on client-side navigation.
 * 4. WCAG 2.2 AA compliant focus management and aria-live polite route announcer.
 */
export function RouteTransition({
  children,
  className = "",
  pathname: customPathname,
}: RouteTransitionProps): React.JSX.Element {
  const currentPathname = useSafePathname(customPathname);
  const { prefersReducedMotion, canAnimate } = useMotion();
  const { lenis } = useLenisContext();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const prevPathnameRef = useRef<string>(currentPathname);
  const [announcement, setAnnouncement] = useState<string>("");

  useEffect(() => {
    const isNavigation = prevPathnameRef.current !== currentPathname;
    prevPathnameRef.current = currentPathname;

    if (!isNavigation && announcement) {
      return;
    }

    // 1. Lenis & Window scroll-to-top reset
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }

    // 2. ScrollTrigger lifecycle: kill old triggers to eliminate orphan scrubbers and memory leaks
    if (typeof window !== "undefined" && ScrollTrigger) {
      const activeTriggers = ScrollTrigger.getAll();
      activeTriggers.forEach((trigger) => trigger.kill());
    }

    // 3. Screen Reader Announcement
    const resolvedTitle =
      ROUTE_ANNOUNCEMENT_NAMES[currentPathname] ||
      (typeof document !== "undefined" && document.title ? document.title : `Page: ${currentPathname}`);
    setAnnouncement(`Navigated to ${resolvedTitle}`);

    // 4. Focus Management (Shift focus cleanly to main-content landmark)
    if (typeof document !== "undefined") {
      const mainContent = document.getElementById("main-content");
      if (mainContent) {
        mainContent.focus({ preventScroll: true });
      }
    }

    // 5. Post-mount ScrollTrigger refresh after DOM settles
    const refreshTimer = setTimeout(() => {
      if (typeof window !== "undefined" && ScrollTrigger) {
        ScrollTrigger.refresh();
      }
    }, 60);

    return () => {
      clearTimeout(refreshTimer);
    };
  }, [currentPathname]);

  const shouldAnimate = canAnimate && !prefersReducedMotion;

  return (
    <>
      {/* Accessible Route Announcer for assistive technology (WCAG 2.2 AA) */}
      <div
        id="route-announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-testid="route-announcer"
      >
        {announcement}
      </div>

      {/* Calibrated Outlet Transition */}
      <AnimatePresence mode="popLayout" initial={false}>
        <m.div
          key={currentPathname}
          initial={
            shouldAnimate
              ? { opacity: 0, y: 6 }
              : false
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            shouldAnimate
              ? { opacity: 0, y: -6 }
              : undefined
          }
          transition={{
            duration: shouldAnimate ? 0.18 : 0,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={`w-full ${className}`}
          data-testid="route-transition-container"
        >
          {children}
        </m.div>
      </AnimatePresence>
    </>
  );
}
