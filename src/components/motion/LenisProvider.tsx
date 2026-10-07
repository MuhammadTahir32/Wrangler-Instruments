import React, { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./useMotion";

gsap.registerPlugin(ScrollTrigger);

interface LenisContextValue {
  lenis: Lenis | null;
}

const LenisContext = createContext<LenisContextValue>({ lenis: null });

export function useLenisContext(): LenisContextValue {
  return useContext(LenisContext);
}

interface LenisProviderProps {
  children: React.ReactNode;
  disabled?: boolean;
}

/**
 * LenisProvider — Synchronizes Lenis smooth scroll with gsap.ticker
 * in a single unified requestAnimationFrame loop to prevent tick tearing.
 */
export function LenisProvider({
  children,
  disabled = false,
}: LenisProviderProps): React.JSX.Element {
  const { prefersReducedMotion } = useMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Disable smooth scroll if requested, in admin, or when user prefers reduced motion
    if (disabled || prefersReducedMotion || typeof window === "undefined") {
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    // Connect Lenis scroll to GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // Single unified requestAnimationFrame loop via gsap.ticker
    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerUpdate);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled, prefersReducedMotion]);

  return (
    <LenisContext.Provider value={{ lenis: lenisRef.current }}>
      {children}
    </LenisContext.Provider>
  );
}
