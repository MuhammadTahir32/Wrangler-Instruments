/**
 * Motion Design Tokens — Mirroring CSS tokens in tokens.css
 * Follows "The Caliper Metaphor" (decelerating, zero-bounce, surgical precision).
 */

export const MOTION_DURATIONS = {
  fast: 0.15, // 150ms: hover, focus, micro-feedback
  instant: 0.3, // 300ms: menus, tabs, drawers, accordions
  slow: 0.7, // 700ms: section reveals, mask unmasking
  story: 1.1, // 1100ms: hero sequence, pinned scrub transitions
} as const;

export const MOTION_EASINGS = {
  // Entrances and arrivals: fast entry with long deceleration curve
  outExpo: "power4.out",
  // State changes and layout morphs: smooth symmetric acceleration/deceleration
  inOutQuart: "power3.inOut",
  // Linear for scrubbed timelines
  linear: "none",
  // CSS cubic-bezier definitions for inline styles or Motion v12
  cssOutExpo: [0.16, 1, 0.3, 1] as const,
  cssInOutQuart: [0.76, 0, 0.24, 1] as const,
} as const;

export const MOTION_DISTANCES = {
  sm: 8,
  md: 16,
  lg: 32,
} as const;
