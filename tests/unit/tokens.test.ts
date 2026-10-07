import { describe, it, expect } from "vitest";
import { MOTION_DURATIONS, MOTION_EASINGS, MOTION_DISTANCES } from "@/components/motion/tokens";

describe("Motion Tokens", () => {
  it("defines caliper durations adhering to brand guidelines", () => {
    expect(MOTION_DURATIONS.fast).toBe(0.15); // 150ms
    expect(MOTION_DURATIONS.instant).toBe(0.3); // 300ms
    expect(MOTION_DURATIONS.slow).toBe(0.7); // 700ms
    expect(MOTION_DURATIONS.story).toBe(1.1); // 1100ms
  });

  it("defines surgical easings without bounce or overshoot", () => {
    expect(MOTION_EASINGS.outExpo).toBe("power4.out");
    expect(MOTION_EASINGS.inOutQuart).toBe("power3.inOut");
    expect(MOTION_EASINGS.linear).toBe("none");
  });

  it("restrains spatial translation distances under 32px", () => {
    expect(MOTION_DISTANCES.sm).toBe(8);
    expect(MOTION_DISTANCES.md).toBe(16);
    expect(MOTION_DISTANCES.lg).toBe(32);
    expect(MOTION_DISTANCES.lg).toBeLessThanOrEqual(32);
  });
});
