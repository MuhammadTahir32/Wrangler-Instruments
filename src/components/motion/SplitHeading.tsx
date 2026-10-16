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
  filter?: boolean;
  triggerOnScroll?: boolean;
}

/**
 * SplitHeading — Unmasks heading words with precision caliper deceleration.
 *
 * Physics & Tokens:
 * - Deceleration curve: out-expo (cubic-bezier(0.16, 1, 0.3, 1))
 * - When triggerOnScroll=false (Hero entrance): delegates to smooth GPU CSS Blur-In
 * - When triggerOnScroll=true (Body sections): drives scroll-triggered unmasking
 * - Accessibility: aria-label preserves clean text for screen readers while
 *   animated spans are aria-hidden.
 * - Reduced Motion: Completely bypasses blur and offsets when reduced motion is active.
 */
export function SplitHeading({
  children,
  as: Component = "h2",
  className = "",
  delay = 0,
  stagger = 0.06,
  filter = true,
  triggerOnScroll = true,
}: SplitHeadingProps): React.JSX.Element {
  const containerRef = useRef<HTMLElement>(null);
  const { canAnimate } = useMotion();

  // Split plain text by newline or space-delimited words into tokens
  const words = typeof children === "string" ? children.split(" ") : [];

  useEffect(() => {
    // In Hero entrance (triggerOnScroll === false), CSS compositor animation handles the unblur
    if (!canAnimate || !containerRef.current || words.length === 0 || !triggerOnScroll) return;

    const el = containerRef.current;
    const targets = el.querySelectorAll(".split-heading-token");
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          opacity: 0,
          filter: filter ? "blur(10px)" : "none",
          y: 8,
        },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: MOTION_DURATIONS.slow,
          stagger,
          delay: delay || (triggerOnScroll ? 0 : 0.18),
          ease: MOTION_EASINGS.outExpo,
          scrollTrigger: triggerOnScroll
            ? {
                trigger: el,
                start: "top 90%",
                toggleActions: "play none none none",
              }
            : undefined,
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [canAnimate, children, delay, filter, stagger, triggerOnScroll, words.length]);

  return (
    <Component
      ref={containerRef as React.RefObject<HTMLHeadingElement>}
      className={className}
      aria-label={children}
    >
      <span aria-hidden="true" className="inline-block">
        {words.map((word, index) => (
          <React.Fragment key={`${word}-${index}`}>
            <span className="inline-block align-top">
              <span className="split-heading-token inline-block will-change-[filter,opacity,transform]">
                {word}
              </span>
            </span>
            {index < words.length - 1 && " "}
          </React.Fragment>
        ))}
      </span>
    </Component>
  );
}
