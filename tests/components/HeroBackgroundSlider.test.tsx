import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  HeroBackgroundSlider,
  HERO_SLIDES,
} from "@/features/home/HeroBackgroundSlider";

describe("<HeroBackgroundSlider /> Component Suite", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders all 4 hero images with calibrated metadata and initial active state", () => {
    render(<HeroBackgroundSlider />);

    const slider = screen.getByTestId("hero-background-slider");
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveAttribute("data-active-index", "0");

    // Verify all 4 slides exist in DOM
    HERO_SLIDES.forEach((slide, index) => {
      const slideEl = screen.getByTestId(`hero-bg-slide-${index}`);
      expect(slideEl).toBeInTheDocument();

      const img = slideEl.querySelector("img");
      expect(img).toHaveAttribute("src", slide.src);
      expect(img).toHaveAttribute("alt", slide.alt);
    });

    // First slide is visible, others are aria-hidden
    const slide0 = screen.getByTestId("hero-bg-slide-0");
    expect(slide0.className).toContain("opacity-100");
    expect(slide0).toHaveAttribute("aria-hidden", "false");

    const slide1 = screen.getByTestId("hero-bg-slide-1");
    expect(slide1.className).toContain("opacity-0");
    expect(slide1).toHaveAttribute("aria-hidden", "true");
  });

  it("automatically advances to the next image every 5 seconds (5000ms)", () => {
    render(<HeroBackgroundSlider intervalMs={5000} />);

    const slider = screen.getByTestId("hero-background-slider");
    expect(slider).toHaveAttribute("data-active-index", "0");

    // Advance 5000ms -> slide 1
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slider).toHaveAttribute("data-active-index", "1");

    // Advance 5000ms -> slide 2
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slider).toHaveAttribute("data-active-index", "2");

    // Advance 5000ms -> slide 3
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slider).toHaveAttribute("data-active-index", "3");

    // Advance 5000ms -> loops back to slide 0
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slider).toHaveAttribute("data-active-index", "0");
  });

  it("supports manual slide navigation via indicator buttons", () => {
    render(<HeroBackgroundSlider intervalMs={5000} />);

    const slider = screen.getByTestId("hero-background-slider");
    expect(slider).toHaveAttribute("data-active-index", "0");

    // Click indicator for slide 3 (index 2)
    const slide3Btn = screen.getByRole("tab", { name: /Show slide 3 of 4/i });
    fireEvent.click(slide3Btn);

    expect(slider).toHaveAttribute("data-active-index", "2");

    // Click indicator for slide 4 (index 3)
    const slide4Btn = screen.getByRole("tab", { name: /Show slide 4 of 4/i });
    fireEvent.click(slide4Btn);

    expect(slider).toHaveAttribute("data-active-index", "3");
  });

  it("cleans up timer interval on unmount to prevent memory leaks", () => {
    const { unmount } = render(<HeroBackgroundSlider intervalMs={5000} />);
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");

    unmount();
    expect(clearIntervalSpy).toHaveBeenCalled();
  });
});
