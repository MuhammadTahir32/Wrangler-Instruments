import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./useMotion";
import { MOTION_DURATIONS, MOTION_EASINGS } from "./tokens";

gsap.registerPlugin(ScrollTrigger);

export interface SplitHeadingProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  className?: string;
  delay?: number;
  stagger?: number;
  triggerOnScroll?: boolean;
}

/**
 * SplitHeading — Unmasks heading lines/words with precision caliper deceleration.
 *
 * Physics & Tokens:
 * - Deceleration curve: out-expo (power4.out)
 * - Restrained duration: slow (700ms)
 * - Accessibility: aria-label preserves clean text for screen readers while
 *   animated spans are aria-hidden.
 * - Reduced Motion: Completely bypasses clipping masks and animations if reduced motion is requested.
 */
export function SplitHeading({
  children,
  as: Component = "h2",
  className = "",
  delay = 0,
  stagger = 0.08,
  triggerOnScroll = true,
}: SplitHeadingProps): React.JSX.Element {
  const containerRef = useRef<HTMLElement>(null);
  const { canAnimate } = useMotion();

  // Split plain text by newline or space-delimited words into tokens
  const words = typeof children === "string" ? children.split(" ") : [];

  useEffect(() => {
    if (!canAnimate || !containerRef.current || words.length === 0) return;

    const el = containerRef.current;
    const targets = el.querySelectorAll(".split-heading-token");

    if (targets.length === 0) return;

    gsap.set(targets, { yPercent: 110, opacity: 0 });

    const tween = gsap.to(targets, {
      yPercent: 0,
      opacity: 1,
      duration: MOTION_DURATIONS.slow,
      stagger,
      delay,
      ease: MOTION_EASINGS.outExpo,
      scrollTrigger: triggerOnScroll
        ? {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none none",
          }
        : undefined,
    });

    return () => {
      tween.kill();
    };
  }, [canAnimate, children, delay, stagger, triggerOnScroll, words.length]);

  if (!canAnimate) {
    return (
      <Component ref={containerRef as React.RefObject<HTMLHeadingElement>} className={className}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      ref={containerRef as React.RefObject<HTMLHeadingElement>}
      className={className}
      aria-label={children}
    >
      <span aria-hidden="true" className="inline-block">
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-top mr-[0.28em] last:mr-0"
          >
            <span className="split-heading-token inline-block will-change-transform">
              {word}
            </span>
          </span>
        ))}
      </span>
    </Component>
  );
}
