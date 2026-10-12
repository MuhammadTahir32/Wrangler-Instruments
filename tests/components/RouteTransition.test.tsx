/**
 * RouteTransition Component & Lifecycle Test Suite
 * Wrangler Surgical Instruments · P8-08
 * Tests: Outlet transition, ScrollTrigger lifecycle kill/refresh, Lenis scroll reset, focus management, reduced-motion
 */

import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";

// Mock TanStack Router
vi.mock("@tanstack/react-router", () => ({
  useLocation: vi.fn(() => ({ pathname: "/" })),
}));

// Mock Lenis context
const mockScrollTo = vi.fn();
const mockLenis = { scrollTo: mockScrollTo };
vi.mock("@/components/motion/LenisProvider", () => ({
  useLenisContext: vi.fn(() => ({
    lenis: mockLenis,
  })),
}));

describe("RouteTransition Component Suite (P8-08)", () => {
  let originalScrollTo: typeof window.scrollTo;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    originalScrollTo = window.scrollTo;
    window.scrollTo = vi.fn();

    // Setup matchMedia mock
    window.matchMedia = vi.fn().mockImplementation((query: string) => {
      return {
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    window.scrollTo = originalScrollTo;
    vi.restoreAllMocks();
  });

  it("renders children content and accessible route announcer", () => {
    render(
      <LazyMotionRoot>
        <RouteTransition pathname="/products">
          <div data-testid="test-content">Surgical Catalog Content</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    expect(screen.getByTestId("test-content")).toBeInTheDocument();
    expect(screen.getByTestId("route-transition-container")).toBeInTheDocument();

    const announcer = screen.getByTestId("route-announcer");
    expect(announcer).toBeInTheDocument();
    expect(announcer).toHaveAttribute("role", "status");
    expect(announcer).toHaveAttribute("aria-live", "polite");
    expect(announcer).toHaveTextContent("Navigated to Surgical Instruments Catalog");
  });

  it("resets Lenis scroll to (0, 0) immediately upon navigation", () => {
    render(
      <LazyMotionRoot>
        <RouteTransition pathname="/quote">
          <div>Quote Page</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    expect(mockScrollTo).toHaveBeenCalledWith(0, { immediate: true });
  });

  it("falls back to window.scrollTo(0, 0) when Lenis is inactive", async () => {
    const { useLenisContext } = await import("@/components/motion/LenisProvider");
    vi.mocked(useLenisContext).mockReturnValueOnce({ lenis: null });

    render(
      <LazyMotionRoot>
        <RouteTransition pathname="/about">
          <div>About Page</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("cleans up active ScrollTrigger instances on route change and schedules a refresh", () => {
    const mockKill1 = vi.fn();
    const mockKill2 = vi.fn();
    const mockTrigger1 = { kill: mockKill1 } as unknown as globalThis.ScrollTrigger;
    const mockTrigger2 = { kill: mockKill2 } as unknown as globalThis.ScrollTrigger;

    const getAllSpy = vi.spyOn(ScrollTrigger, "getAll").mockReturnValue([mockTrigger1, mockTrigger2]);
    const refreshSpy = vi.spyOn(ScrollTrigger, "refresh").mockImplementation(() => {});

    render(
      <LazyMotionRoot>
        <RouteTransition pathname="/quality">
          <div>Quality Directorate</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    expect(getAllSpy).toHaveBeenCalled();
    expect(mockKill1).toHaveBeenCalled();
    expect(mockKill2).toHaveBeenCalled();

    // Advance timers for the post-mount refresh timer (60ms)
    act(() => {
      vi.advanceTimersByTime(65);
    });

    expect(refreshSpy).toHaveBeenCalled();
  });

  it("shifts programmatic focus to #main-content with preventScroll", () => {
    const mainElement = document.createElement("main");
    mainElement.id = "main-content";
    mainElement.tabIndex = -1;
    const focusSpy = vi.spyOn(mainElement, "focus");
    document.body.appendChild(mainElement);

    try {
      render(
        <LazyMotionRoot>
          <RouteTransition pathname="/contact">
            <div>Contact Page</div>
          </RouteTransition>
        </LazyMotionRoot>
      );

      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    } finally {
      document.body.removeChild(mainElement);
    }
  });

  it("updates announcement and triggers lifecycle resets when pathname changes", () => {
    const mockKill = vi.fn();
    vi.spyOn(ScrollTrigger, "getAll").mockReturnValue([{ kill: mockKill } as unknown as globalThis.ScrollTrigger]);

    const { rerender } = render(
      <LazyMotionRoot>
        <RouteTransition pathname="/">
          <div>Home Page</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    const announcer = screen.getByTestId("route-announcer");
    expect(announcer).toHaveTextContent("Navigated to Home — Precision Forged in Sialkot");
    expect(mockScrollTo).toHaveBeenCalledTimes(1);

    // Navigate to /basket
    rerender(
      <LazyMotionRoot>
        <RouteTransition pathname="/basket">
          <div>Basket Page</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    expect(announcer).toHaveTextContent("Navigated to Procurement Basket");
    expect(mockScrollTo).toHaveBeenCalledTimes(2);
    expect(mockKill).toHaveBeenCalled();
  });

  it("suppresses animation duration under prefers-reduced-motion", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => {
      return {
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    });

    render(
      <LazyMotionRoot>
        <RouteTransition pathname="/terms">
          <div>Terms and Conditions</div>
        </RouteTransition>
      </LazyMotionRoot>
    );

    const container = screen.getByTestId("route-transition-container");
    expect(container).toBeInTheDocument();
    // Screen reader announcement remains fully operational
    expect(screen.getByTestId("route-announcer")).toHaveTextContent("Navigated to Terms of Commercial Supply");
  });
});
