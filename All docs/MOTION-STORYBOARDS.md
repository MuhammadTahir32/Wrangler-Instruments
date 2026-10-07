# Motion Storyboards & Interaction Architecture
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-08`)
**Parent PRD:** [`01-PRD.md` (§10, §13.1)](file:///W:/Wrangler/01-PRD.md) · **Brand Theme:** [`02-BRAND-THEME.md` (§10)](file:///W:/Wrangler/02-BRAND-THEME.md)

---

## 1. Motion Philosophy: "The Caliper Metaphor"

In surgical manufacturing, tolerance is measured in micrometers. A surgical clamp or dissecting scissor does not bounce, overshoot, or wobble; it closes with absolute precision, smooth mechanical resistance, and definitive lock-in.

Our interaction physics mirrors this **caliper standard**:
1. **Zero Bounce / Zero Spring:** We reject rubber-band bounce, wobble physics, or cartoonish elastic overshoots.
2. **Decelerating Easing (`out-expo`):** Fast entry with an elongated deceleration curve, mimicking physical instruments settling into a surgical tray.
3. **Restrained Distances:** Spatial translations are clamped between `12px` and `32px`—subtle, informative, and anchored.
4. **Transform & Opacity Only:** Every animated property runs exclusively on the GPU compositor thread (`transform`, `opacity`, `clip-path`) to guarantee 60–120 FPS across mobile and desktop.
5. **No Idle Loops:** No spinning decorative badges, looping floating items, or ambient particle noise. Motion is purposeful feedback to user intent or spatial scroll progress.

---

## 2. Motion Design Token System

All motion implementations across GSAP, Framer Motion, and CSS bind directly to the design tokens defined in [`02-BRAND-THEME.md`](file:///W:/Wrangler/02-BRAND-THEME.md):

```css
:root {
  /* Durations */
  --motion-duration-fast: 150ms;     /* Micro-interactions, hover highlights, checkbox ticks */
  --motion-duration-instant: 300ms;  /* Tooltips, accordions, tabs, drawer slide-ins */
  --motion-duration-slow: 700ms;     /* Viewport scroll reveals, mask wipes, counter runs */
  --motion-duration-story: 1100ms;   /* Hero sequence, pinned metallurgy steps */

  /* Easings */
  --motion-ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);    /* Entrances & arrivals */
  --motion-ease-in-out-quart: cubic-bezier(0.76, 0, 0.24, 1);/* State changes & layout morphs */
  --motion-ease-linear: cubic-bezier(0, 0, 1, 1);           /* ScrollTrigger scrub timelines */

  /* Distance Limits */
  --motion-distance-sm: 8px;
  --motion-distance-md: 16px;
  --motion-distance-lg: 32px;
}
```

---

## 3. Technology Integration Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│ WINDOW VIEWPORT / SCROLL ENGINE                                        │
│ Lenis Smooth Scroll (Normalized momentum, wheel normalization)         │
│          │                                                             │
│          ▼ (Single requestAnimationFrame loop)                         │
│ gsap.ticker (Coordinates frame updates, prevents tick tearing)        │
├──────────────────────────────────┬─────────────────────────────────────┤
│ GSAP 3 + ScrollTrigger           │ Framer Motion (Motion v11)          │
│ • Viewport-pinned scroll scrubs  │ • React layout animations           │
│ • Section 03 metallurgy steps    │ • Modal dialogs & Sheet drawers     │
│ • SVG ruler tick drawing         │ • Tab switching pills & accordions  │
│ • Section 06 export flight arcs  │ • Dropzone states & Toast alerts    │
└──────────────────────────────────┴─────────────────────────────────────┘
```

---

## 4. Homepage Per-Section Motion Storyboards (8 Calibrated Frames)

Every section adheres strictly to the required 7-dimension motion contract:

### Section 01: Hero Frame — *"Precision, Forged in Sialkot"*
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | 3-stage orchestrated stagger: <br>1. Eyebrow badge fades in (`0–200ms`, `16px` translate-y).<br>2. Headline text mask unmasks vertically (`100–800ms`, `clip-path: inset(0 0 0 0)` from bottom).<br>3. Primary specimen plate scales from `0.96` to `1.0` with subtle blur decay (`200–900ms`). |
| **Scroll** | As user initiates scroll, hero plate drifts upwards at `0.85x` parallax rate relative to copy (`1.0x`), creating subtle dimensional depth. |
| **Hover / Focus** | Cursor hover over hero plate triggers subtle 3D tilt (`max 2.5°` pitch/yaw via CSS `perspective: 1000px`). CTAs elevate `1px` on hover with hairline border brightening. |
| **Transition** | Bottom trust strip ticker moves at constant `24px/sec` on load, pausing smoothly on pointer hover. |
| **Exit** | Section translates upwards into Section 02 with `opacity` decay from `1.0` to `0.4` over final `12svh` of scroll. |
| **Reduced Motion** | Headline, copy, and plate appear instantly at `opacity: 1`, `translate: 0`. No parallax, no 3D tilt. Ticker is static multi-badge flex strip. |
| **Touch Adaptation**| Tilt disabled. Plate displays static calibrated millimeter tag. Tap on plate opens fullscreen 4K zoom dialog. |

---

### Section 02: The Range — *Typographic Index & Specimen Preview*
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | Section header reveals via `fade-in-up` (`slow` 700ms). Category index rows reveal in a rapid cascade stagger (`40ms` stagger between items, total 28 rows). |
| **Scroll** | Left index list stays sticky until user scrolls past all 28 authentic categories. |
| **Hover / Focus** | Hovering a category row highlights background to `#FFFFFF` (`fast` 150ms). Right-hand floating `240 × 300 px` specimen plate crossfades to that category's hero instrument (`instant` 300ms crossfade). |
| **Transition** | Active row receives a 3px Petrol-600 left accent bar that animates height from `0%` to `100%`. |
| **Exit** | Category index unpins smoothly and scrolls out naturally. |
| **Reduced Motion** | Index displays statically. Floating plate is replaced by inline thumbnail icons next to each category name. |
| **Touch Adaptation**| Horizontal snap carousel replacing vertical hover preview. Swiping snaps each category card cleanly with CSS scroll-snap. |

---

### Section 03: Metallurgy Story — *Pinned Scrub Sequence*
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | Section locks to top of viewport (`pin: true`, total scrub distance `240svh`). Calibrated vertical ruler ticks fade in on left border. |
| **Scroll** | **Step 1 (Raw Alloy):** Ingot billet graphic renders with crystal grain structure.<br>**Step 2 (Drop Forging):** Scroll scrubs drop-hammer stroke down onto red-hot billet; temperature readout updates from 20°C to 1,150°C.<br>**Step 3 (Hand Serration):** Focus zooms into micro-jaw teeth; hand-file stroke lines trace.<br>**Step 4 (Passivation & QA):** Instrument dips into nitric passivation tank; optical laser crosshairs verify micrometer tolerances. |
| **Hover / Focus** | Step navigation pills on right margin allow instant click-jump to any of the 4 steps with smooth scrub (`slow` 700ms). |
| **Transition** | Between steps, text copy fades out `12px` upwards while new step copy fades in from `12px` downwards (`in-out-quart`). |
| **Exit** | Upon completing Step 4, section unpins and flows smoothly into Section 04. |
| **Reduced Motion** | Pinned scrub completely disabled. Layout renders as a clean vertical sequence of 4 static cards with complete technical descriptions. |
| **Touch Adaptation**| Maintained as a swipeable horizontal card carousel with step indicators. |

---

### Section 04: Verifiable Compliance — *Certificate Wall*
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | 6 certificate ID-cards reveal with a 2-by-3 grid stagger (`60ms` per card). |
| **Scroll** | Cards remain anchored as trust seals softly brighten on intersection observer trigger. |
| **Hover / Focus** | Card elevates `2px` with a subtle hairline border glow in Petrol-500. Green active status dot pulses once softly (`scale: 1.2` ➔ `1.0`). |
| **Transition** | Clicking `"View Document PDF"` expands card into an inline preview modal with Framer Motion layout transition. |
| **Exit** | Standard upward viewport exit. |
| **Reduced Motion** | All cards static. Status dot is solid green with no pulse. |
| **Touch Adaptation**| Tap opens PDF datasheet in new tab immediately. |

---

### Section 05: Solutions Comparison Lanes
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | Tab bar and comparison frame reveal (`slow` 700ms). |
| **Scroll** | Natural scroll through comparison table rows. |
| **Hover / Focus** | Tab pills highlight on hover. Focus ring displays 2px Petrol-600 outline. |
| **Transition** | Switching tabs (`Single-Use SUSI` ↔ `Triple-Forged Reusable` ↔ `Electrosurgical`): Sliding background pill moves with Framer Motion `layoutId="activeTabPill"` (`instant` 300ms). Table rows crossfade with `opacity` swap. |
| **Exit** | Normal exit. |
| **Reduced Motion** | Tab pill changes state instantly without sliding animation. |
| **Touch Adaptation**| Horizontal swipe gesture switches between the 3 comparison lanes. |

---

### Section 06: Global Export & Private Label Map
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | World map vector renders with dark ink backdrop. Sialkot origin beacon (`32.49° N, 74.52° E`) initiates radial sonar ping. |
| **Scroll** | Entering viewport triggers SVG flight arc stroke animation (`stroke-dasharray` / `stroke-dashoffset` draws curved lines from Sialkot to Heathrow, Frankfurt, JFK, Dubai over `1200ms`). |
| **Hover / Focus** | Hovering destination port node expands tooltip card showing export transit time (e.g. *"London Heathrow: 3-5 Days Air Freight"*). |
| **Transition** | Port tooltips crossfade smoothly on hover change (`fast` 150ms). |
| **Exit** | Natural viewport exit. |
| **Reduced Motion** | Flight arcs are drawn statically at 100% stroke. Sonar ping is disabled; Sialkot marked with solid gold dot. |
| **Touch Adaptation**| Tap on destination hub reveals bottom modal sheet with port logistics information. |

---

### Section 07: Clinical Resources Hub
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | 3 editorial article cards reveal with vertical stagger (`80ms`). |
| **Scroll** | Natural scroll. |
| **Hover / Focus** | Card thumbnail zooms slightly (`scale: 1.03` inside `overflow-hidden` container over `instant` 300ms). Card title shifts to Petrol-600. |
| **Transition** | Article link arrow translates `4px` to the right on hover. |
| **Exit** | Natural exit. |
| **Reduced Motion** | Image zoom disabled. Title color shifts instantly. |
| **Touch Adaptation**| Standard tap navigation. |

---

### Section 08: Rapid RFQ Conversion Strip & Footer
| Dimension | Specification & Timeline |
|---|---|
| **Entry** | Conversion strip slides up from bottom edge (`slow` 700ms). |
| **Scroll** | Anchors into dual-location footer. |
| **Hover / Focus** | Input focus expands input border to 2px Petrol-600 with subtle background bright wash. Submit button elevates 1px. |
| **Transition** | On submission, button label shifts to spinner (`fast` 150ms), morphing into a green checkmark confirmation badge upon completion. |
| **Exit** | End of document. |
| **Reduced Motion** | State shifts happen instantly without layout morphing. |
| **Touch Adaptation**| Full-width 48px touch targets. |

---

## 5. Commerce Surfaces Micro-Interactions

### 5.1 Catalog Grid & Procurement Table Toggle
* When switching between **Grid Mode** and **Table Mode**, items do not abruptly reload or flash.
* Framer Motion `layout` prop handles smooth spatial transition: cards morph into table rows over `300ms` (`ease: [0.76, 0, 0.24, 1]`).
* No network request or layout shift penalty.

### 5.2 Facet Filter Bottom Drawer (Mobile < 1024px)
* Trigger: Floating button `[ ⚡ Filter Instruments (3) ]`.
* Animation: Driven by `vaul` drawer primitive. Slides up from `100% translateY` with physical finger drag tracking.
* Velocity dismissal: Swiping down past 30% viewport height or flicking downward snaps drawer closed.
* Scrim: Smooth ink-950 backdrop fades to 60% opacity.

### 5.3 PDP Optical Loupe Magnifier
* Interaction: Moving cursor over 4:5 specimen plate activates a circular loupe (`160px` diameter, hairline white border, `2.5x` optical zoom).
* Physics: Loupe center tracks mouse pointer coordinates with zero latency (`requestAnimationFrame` coordinate binding).
* Edge Clamp: Loupe stops smoothly at image boundaries without clipping.

### 5.4 Quote Builder Blueprint Drag-and-Drop Dropzone
* Hover State: Dragging a file over dropzone causes dashed border to turn solid Petrol-600, while inner surface pulses softly (`scale: 1.01`).
* Upload Progress: Active upload triggers linear SVG progress bar filling smoothly from `0%` to `100%`.
* Completion: Micro-checkmark burst confirms secure upload to Supabase bucket.

---

## 6. Admin Panel Interaction Storyboards

### 6.1 Ink Sidebar Collapse / Expand
* Action: Clicking sidebar toggle button or typing `⌘[`.
* Transition: Sidebar width interpolates between `260px` (Expanded) and `68px` (Icon Rail) over `200ms` (`ease: [0.16, 1, 0.3, 1]`).
* Navigation labels fade out over first `80ms`, followed by structural width contraction.

### 6.2 TanStack Table Row Hover & Bulk Action Dock
* Hover: Row background shifts to `#F0F5F6` with instant `100ms` transition.
* Bulk Selection: Selecting ≥1 checkbox triggers the floating bottom action bar to slide up from `translateY(100%)` to `translateY(0)` over `250ms` with subtle drop shadow settle.

### 6.3 KPI Card Sparkline Drawing
* On dashboard mount, the 7-point SVG sparkline stroke draws from left to right using `stroke-dashoffset` interpolation over `600ms`.
* Area fill underneath fades from `opacity: 0` to `opacity: 0.15` in Petrol-500.

### 6.4 6-Second Undo Toast Notification
* Trigger: Any status change (e.g. Order dispatched, SKU archived).
* Visual: Floating toast appears in bottom-right corner.
* Progress Bar: Hairline progress timer line at bottom of toast shrinks from `100%` to `0%` width over exactly `6,000ms`.
* Action: Clicking `[ Undo ]` immediately cancels the operation and reverts state.

---

## 7. Accessibility Contract: `prefers-reduced-motion`

We enforce a strict legal and architectural contract for vestibular disorders and motion sensitivity:

```tsx
// src/lib/motion/useReducedMotion.ts
import { useEffect, useState } from "react";

export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mediaQuery.matches);

    const listener = (event: MediaQueryListEvent) => setPrefersReduced(event.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  return prefersReduced;
}
```

### Motion Fallback Rules:
1. **Translations:** All `translateY`, `translateX`, and `scale` animations are set to `0` or `1.0`.
2. **Opacity:** Crossfades are replaced with immediate instantaneous state switches or minimal `100ms` opacity cuts.
3. **Parallax & Scrubbing:** Lenis momentum scroll and GSAP ScrollTrigger scrubs are completely deactivated.
4. **Pinned Sections:** Section 03 renders as a clean vertical sequence of 4 static informative cards.
5. **Tickers & Loops:** Marquee banners become static wrap grids.
