import { useEffect, useState } from "react";

export interface MotionCapabilities {
  prefersReducedMotion: boolean;
  isDesktop: boolean;
  isMobile: boolean;
  canAnimate: boolean;
}

/**
 * useMotion — Senses prefers-reduced-motion media query and viewport width
 * to govern GSAP and Motion execution safely across devices.
 */
export function useMotion(): MotionCapabilities {
  const [capabilities, setCapabilities] = useState<MotionCapabilities>(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return {
        prefersReducedMotion: false,
        isDesktop: true,
        isMobile: false,
        canAnimate: true,
      };
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    return {
      prefersReducedMotion: reduced,
      isDesktop: desktop,
      isMobile: !desktop,
      canAnimate: !reduced,
    };
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    const update = () => {
      const reduced = reducedMotionQuery.matches;
      const desktop = desktopQuery.matches;
      setCapabilities({
        prefersReducedMotion: reduced,
        isDesktop: desktop,
        isMobile: !desktop,
        canAnimate: !reduced,
      });
    };

    update();

    reducedMotionQuery.addEventListener("change", update);
    desktopQuery.addEventListener("change", update);

    return () => {
      reducedMotionQuery.removeEventListener("change", update);
      desktopQuery.removeEventListener("change", update);
    };
  }, []);

  return capabilities;
}
