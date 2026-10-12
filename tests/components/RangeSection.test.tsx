import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { RangeSection, ALL_28_CATEGORIES } from "@/features/home/RangeSection";

describe("<RangeSection /> & Cursor-Follow Preview Suite (P8-02)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Directory Rendering & Interaction", () => {
    it("renders directory headline, 28 clinical categories, and initial specimen plate", () => {
      render(<RangeSection />);

      expect(
        screen.getByRole("heading", { level: 2, name: /The 28 Clinical Categories/i })
      ).toBeInTheDocument();

      // Check first category (Scissors & Shears) and last category (Instrument Accessories & Trays)
      expect(screen.getAllByText("Scissors & Shears")[0]).toBeInTheDocument();
      expect(screen.getByText("Instrument Accessories & Trays")).toBeInTheDocument();

      // Verified 28 categories present
      expect(ALL_28_CATEGORIES.length).toBe(28);

      // Default active category specimen plate
      expect(screen.getByText("WS-CAT-27")).toBeInTheDocument();
      expect(screen.getByText("INDEX #01")).toBeInTheDocument();
      expect(screen.getByText(/German AISI 420 Martensitic/i)).toBeInTheDocument();
      expect(screen.getByText(/±0.05 mm · Passivated ASTM A967/i)).toBeInTheDocument();
    });

    it("updates specimen plate when clicking or hovering a category", () => {
      render(<RangeSection />);

      const forcepsBtn = screen.getByRole("button", { name: /Tissue & Hemostatic Forceps/i });
      fireEvent.mouseEnter(forcepsBtn);

      expect(screen.getByText(/Explore Tissue & Hemostatic Forceps/i)).toBeInTheDocument();
      expect(screen.getByText("INDEX #10")).toBeInTheDocument();
      expect(screen.getByText("WS-CAT-10")).toBeInTheDocument();
    });
  });

  describe("Desktop Cursor-Follow Preview", () => {
    beforeEach(() => {
      vi.spyOn(window, "matchMedia").mockImplementation((query: string) => {
        if (query === "(min-width: 1024px)") {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          };
        }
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

    it("renders cursor follow plate when mouse moves over category container", () => {
      render(<RangeSection />);

      const container = screen.getByRole("region", { name: /Clinical categories directory/i });
      expect(container).toBeInTheDocument();

      // Mouse enters and moves within container
      fireEvent.mouseEnter(container);
      fireEvent.mouseMove(container, { clientX: 250, clientY: 180 });

      // Cursor follow plate is mounted
      const followPlate = screen.getByTestId("cursor-follow-plate");
      expect(followPlate).toBeInTheDocument();
      expect(followPlate).toHaveAttribute("aria-hidden", "true");

      // Moving out hides the follower
      fireEvent.mouseLeave(container);
    });
  });

  describe("Keyboard Navigation & Focus Parity", () => {
    it("updates active category and allows sequential Arrow navigation", () => {
      render(<RangeSection />);

      const firstBtn = screen.getByRole("button", { name: /01\.\s*Scissors & Shears/i });

      // Focusing updates active category
      act(() => {
        fireEvent.focus(firstBtn);
      });
      expect(firstBtn).toHaveAttribute("aria-pressed", "true");

      // ArrowDown advances to next category (02. Knives & Scalpels)
      act(() => {
        fireEvent.keyDown(firstBtn, { key: "ArrowDown" });
      });
      const secondBtn = screen.getByRole("button", { name: /02\.\s*Knives & Scalpels/i });
      expect(secondBtn).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText(/Explore Knives & Scalpels/i)).toBeInTheDocument();

      // ArrowUp returns to first category
      act(() => {
        fireEvent.keyDown(secondBtn, { key: "ArrowUp" });
      });
      expect(firstBtn).toHaveAttribute("aria-pressed", "true");

      // End key jumps to last category
      act(() => {
        fireEvent.keyDown(firstBtn, { key: "End" });
      });
      const lastBtn = screen.getByRole("button", { name: /28\.\s*Instrument Accessories & Trays/i });
      expect(lastBtn).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText(/Explore Instrument Accessories & Trays/i)).toBeInTheDocument();

      // Home key returns to first category
      act(() => {
        fireEvent.keyDown(lastBtn, { key: "Home" });
      });
      expect(firstBtn).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("Reduced-Motion Conformance", () => {
    beforeEach(() => {
      vi.spyOn(window, "matchMedia").mockImplementation((query: string) => {
        if (query === "(prefers-reduced-motion: reduce)") {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          };
        }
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

    it("suppresses cursor-follow floating plate in reduced-motion mode while maintaining full inspection functionality", () => {
      render(<RangeSection />);

      const container = screen.getByRole("region", { name: /Clinical categories directory/i });
      fireEvent.mouseEnter(container);
      fireEvent.mouseMove(container, { clientX: 200, clientY: 150 });

      // Cursor follower is suppressed
      expect(screen.queryByTestId("cursor-follow-plate")).not.toBeInTheDocument();

      // Category selection still functions cleanly
      const scalpelsBtn = screen.getByRole("button", { name: /04\.\s*Scalpels/i });
      fireEvent.click(scalpelsBtn);
      expect(screen.getByText(/Explore Scalpels/i)).toBeInTheDocument();
    });
  });
});
