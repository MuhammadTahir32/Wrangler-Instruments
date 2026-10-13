import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/components/motion/useMotion";
import { MOTION_DURATIONS, MOTION_EASINGS } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export interface TextGenerateEffectProps {
  words: string;
  className?: string;
  tokenClassName?: string;
  filter?: boolean;
  duration?: number;
  delay?: number;
  staggerDelay?: number;
  triggerOnScroll?: boolean;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
}

/**
 * TextGenerateEffect — Aceternity UI Text Generate Effect powered by GSAP
 *
 * Smooth text animation that unrolls text word-by-word with an optical
 * blur-to-clear transition on mount or viewport intersection.
 *
 * Fully accessible with WCAG 2.1 AA compliance:
 * - Container carries the clean un-split aria-label for screen readers
 * - Animated token spans are marked aria-hidden
 * - Honors prefers-reduced-motion by bypassing delays and blurs immediately
 */
export function TextGenerateEffect({
  words,
  className = "",
  tokenClassName = "",
  filter = true,
  duration,
  delay = 0,
  staggerDelay = 0.02,
  triggerOnScroll = false,
  as: Component = "p",
}: TextGenerateEffectProps): React.JSX.Element {
  const containerRef = useRef<HTMLElement>(null);
  const { canAnimate } = useMotion();
  const wordsArray = typeof words === "string" ? words.split(" ") : [];

  useEffect(() => {
    if (!canAnimate || !containerRef.current || wordsArray.length === 0) return;

    const el = containerRef.current;
    const tokens = el.querySelectorAll(".text-generate-token");
    if (tokens.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        tokens,
        {
          opacity: 0,
          filter: filter ? "blur(8px)" : "none",
          y: 4,
        },
        {
          opacity: 1,
          filter: filter ? "blur(0px)" : "none",
          y: 0,
          duration: duration ?? MOTION_DURATIONS.slow,
          delay,
          stagger: staggerDelay,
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
  }, [canAnimate, delay, duration, filter, staggerDelay, triggerOnScroll, wordsArray.length]);

  return (
    <Component
      ref={containerRef as React.RefObject<HTMLParagraphElement>}
      className={className}
      aria-label={words}
    >
      <span aria-hidden="true" className="inline">
        {wordsArray.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block align-baseline mr-[0.28em] last:mr-0"
          >
            <span
              className={cn(
                "split-heading-token text-generate-token inline-block will-change-[opacity,filter,transform]",
                tokenClassName
              )}
              style={
                canAnimate
                  ? {
                      opacity: 0,
                      filter: filter ? "blur(8px)" : "none",
                      transform: "translateY(4px)",
                    }
                  : undefined
              }
            >
              {word}
            </span>
          </span>
        ))}
      </span>
    </Component>
  );
}
