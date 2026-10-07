import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./useMotion";
import { MOTION_DURATIONS, MOTION_EASINGS } from "./tokens";

gsap.registerPlugin(ScrollTrigger);

interface RevealProps {
  children: React.ReactNode;
  variant?: "up" | "fade" | "mask";
  delay?: number;
  className?: string;
}

/**
 * Reveal — Viewport scroll reveal primitive respecting prefers-reduced-motion.
 */
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: RevealProps): React.JSX.Element {
  const elementRef = useRef<HTMLDivElement>(null);
  const { canAnimate } = useMotion();

  useEffect(() => {
    if (!canAnimate || !elementRef.current) return;

    const el = elementRef.current;
    let tween: gsap.core.Tween;

    if (variant === "up") {
      gsap.set(el, { opacity: 0, y: 20 });
      tween = gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: MOTION_DURATIONS.slow,
        delay,
        ease: MOTION_EASINGS.outExpo,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      });
    } else if (variant === "fade") {
      gsap.set(el, { opacity: 0 });
      tween = gsap.to(el, {
        opacity: 1,
        duration: MOTION_DURATIONS.slow,
        delay,
        ease: MOTION_EASINGS.outExpo,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      });
    } else if (variant === "mask") {
      gsap.set(el, { clipPath: "inset(0 0 100% 0)" });
      tween = gsap.to(el, {
        clipPath: "inset(0 0 0% 0)",
        duration: MOTION_DURATIONS.story,
        delay,
        ease: MOTION_EASINGS.outExpo,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      });
    }

    return () => {
      tween?.kill();
    };
  }, [variant, delay, canAnimate]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
}
