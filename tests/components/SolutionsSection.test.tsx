import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SolutionsSection, SOLUTIONS_DATA } from "@/features/home/SolutionsSection";

describe("<SolutionsSection /> & Solutions Lanes Tabs Suite (P8-04)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("WAI-ARIA 1.2 Tabs Semantics & Initial Rendering", () => {
    it("renders tablist with horizontal orientation and correct accessible label", () => {
      render(<SolutionsSection />);

      const tablist = screen.getByRole("tablist", {
        name: /Clinical procurement solutions lanes/i,
      });
      expect(tablist).toBeInTheDocument();
      expect(tablist).toHaveAttribute("aria-orientation", "horizontal");
    });

    it("renders all 3 clinical procurement tabs with proper aria-selected and roving tabindex", () => {
      render(<SolutionsSection />);

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(3);

      // Default active tab is 'reusable'
      const susiTab = screen.getByTestId("solutions-tab-susi");
      const reusableTab = screen.getByTestId("solutions-tab-reusable");
      const electroTab = screen.getByTestId("solutions-tab-electrosurgery");

      expect(reusableTab).toHaveAttribute("aria-selected", "true");
      expect(reusableTab).toHaveAttribute("tabindex", "0");
      expect(reusableTab).toHaveAttribute("aria-controls", "solutions-tabpanel-reusable");

      expect(susiTab).toHaveAttribute("aria-selected", "false");
      expect(susiTab).toHaveAttribute("tabindex", "-1");
      expect(susiTab).toHaveAttribute("aria-controls", "solutions-tabpanel-susi");

      expect(electroTab).toHaveAttribute("aria-selected", "false");
      expect(electroTab).toHaveAttribute("tabindex", "-1");
      expect(electroTab).toHaveAttribute("aria-controls", "solutions-tabpanel-electrosurgery");
    });

    it("renders active tabpanel linked to selected tab", () => {
      render(<SolutionsSection />);

      const tabpanel = screen.getByRole("tabpanel");
      expect(tabpanel).toHaveAttribute("id", "solutions-tabpanel-reusable");
      expect(tabpanel).toHaveAttribute("aria-labelledby", "solutions-tab-reusable");
      expect(tabpanel).toHaveAttribute("tabindex", "0");

      // Verifies default reusable specs are displayed
      expect(screen.getByText("WS-FORGED-SET")).toBeInTheDocument();
      expect(screen.getByText("German AISI 420 Martensitic Steel")).toBeInTheDocument();
      expect(screen.getByText("500+ Validated Reprocessing Cycles")).toBeInTheDocument();
    });
  });

  describe("Tab Selection & Content Switching", () => {
    it("switches to Single-Use (SUSI) lane on click and updates specs", () => {
      render(<SolutionsSection />);

      const susiTab = screen.getByTestId("solutions-tab-susi");
      fireEvent.click(susiTab);

      expect(susiTab).toHaveAttribute("aria-selected", "true");
      expect(susiTab).toHaveAttribute("tabindex", "0");

      const reusableTab = screen.getByTestId("solutions-tab-reusable");
      expect(reusableTab).toHaveAttribute("aria-selected", "false");
      expect(reusableTab).toHaveAttribute("tabindex", "-1");

      // Verify Single-Use content in tabpanel
      expect(screen.getByText("WS-SUSI-PACK")).toBeInTheDocument();
      expect(screen.getByText("MDR Class Is (Sterile)")).toBeInTheDocument();
      expect(screen.getByText("AISI 410 / 420 Surgical Stainless")).toBeInTheDocument();
      expect(screen.getByText("Zero Cross-Contamination Liability")).toBeInTheDocument();
    });

    it("switches to Cantabra Electrosurgery lane on click and displays active device metrics", () => {
      render(<SolutionsSection />);

      const electroTab = screen.getByTestId("solutions-tab-electrosurgery");
      fireEvent.click(electroTab);

      expect(electroTab).toHaveAttribute("aria-selected", "true");
      expect(electroTab).toHaveAttribute("tabindex", "0");

      // Verify Electrosurgery content
      expect(screen.getByText("WS-CANT-BIPOLAR")).toBeInTheDocument();
      expect(screen.getByText("MDR Class IIb (Active Device)")).toBeInTheDocument();
      expect(screen.getByText("TiAlN Ceramic Coated Titanium Alloy")).toBeInTheDocument();
      expect(screen.getByText("Non-Stick Silver Alloy Thermal Core")).toBeInTheDocument();
      expect(screen.getByText("Zero Charring / Minimum Eschar Build-up")).toBeInTheDocument();
    });
  });

  describe("Keyboard Navigation (Roving Tabindex)", () => {
    it("navigates next and previous tabs using ArrowRight and ArrowLeft", () => {
      render(<SolutionsSection />);

      const reusableTab = screen.getByTestId("solutions-tab-reusable");
      reusableTab.focus();

      // From reusable (index 1), press ArrowRight -> moves to electrosurgery (index 2)
      fireEvent.keyDown(reusableTab, { key: "ArrowRight" });
      const electroTab = screen.getByTestId("solutions-tab-electrosurgery");
      expect(electroTab).toHaveAttribute("aria-selected", "true");

      // From electrosurgery (index 2), press ArrowLeft -> moves back to reusable (index 1)
      fireEvent.keyDown(electroTab, { key: "ArrowLeft" });
      expect(screen.getByTestId("solutions-tab-reusable")).toHaveAttribute("aria-selected", "true");
    });

    it("wraps around to first tab when pressing ArrowRight on the last tab", () => {
      render(<SolutionsSection />);

      const electroTab = screen.getByTestId("solutions-tab-electrosurgery");
      fireEvent.click(electroTab);

      // Press ArrowRight on last tab -> wraps to SUSI (index 0)
      fireEvent.keyDown(electroTab, { key: "ArrowRight" });
      const susiTab = screen.getByTestId("solutions-tab-susi");
      expect(susiTab).toHaveAttribute("aria-selected", "true");
    });

    it("jumps to first and last tabs using Home and End keys", () => {
      render(<SolutionsSection />);

      const reusableTab = screen.getByTestId("solutions-tab-reusable");

      // Press Home -> jumps to index 0 (SUSI)
      fireEvent.keyDown(reusableTab, { key: "Home" });
      expect(screen.getByTestId("solutions-tab-susi")).toHaveAttribute("aria-selected", "true");

      // Press End -> jumps to index 2 (Electrosurgery)
      const susiTab = screen.getByTestId("solutions-tab-susi");
      fireEvent.keyDown(susiTab, { key: "End" });
      expect(screen.getByTestId("solutions-tab-electrosurgery")).toHaveAttribute("aria-selected", "true");
    });
  });

  describe("Touch Swipe Gestures", () => {
    it("cycles to next lane when swiping left on tabpanel", () => {
      render(<SolutionsSection />);

      const tabpanel = screen.getByTestId("solutions-tabpanel");

      // Initial active is Reusable (index 1). Swipe left (deltaX = 100 - 200 = -100px) -> next is Electrosurgery
      fireEvent.touchStart(tabpanel, {
        changedTouches: [{ clientX: 200, clientY: 100 }],
      });
      fireEvent.touchEnd(tabpanel, {
        changedTouches: [{ clientX: 100, clientY: 100 }],
      });

      expect(screen.getByTestId("solutions-tab-electrosurgery")).toHaveAttribute(
        "aria-selected",
        "true"
      );
    });

    it("cycles to previous lane when swiping right on tabpanel", () => {
      render(<SolutionsSection />);

      const tabpanel = screen.getByTestId("solutions-tabpanel");

      // Initial active is Reusable (index 1). Swipe right (deltaX = 250 - 150 = +100px) -> prev is SUSI
      fireEvent.touchStart(tabpanel, {
        changedTouches: [{ clientX: 150, clientY: 100 }],
      });
      fireEvent.touchEnd(tabpanel, {
        changedTouches: [{ clientX: 250, clientY: 100 }],
      });

      expect(screen.getByTestId("solutions-tab-susi")).toHaveAttribute(
        "aria-selected",
        "true"
      );
    });

    it("ignores small touch movements below the 40px swipe threshold", () => {
      render(<SolutionsSection />);

      const tabpanel = screen.getByTestId("solutions-tabpanel");

      // DeltaX = 20px (under 40px threshold)
      fireEvent.touchStart(tabpanel, {
        changedTouches: [{ clientX: 100, clientY: 100 }],
      });
      fireEvent.touchEnd(tabpanel, {
        changedTouches: [{ clientX: 120, clientY: 100 }],
      });

      // Still Reusable
      expect(screen.getByTestId("solutions-tab-reusable")).toHaveAttribute(
        "aria-selected",
        "true"
      );
    });
  });

  describe("Accessibility & Reduced-Motion Compatibility", () => {
    it("renders cleanly without errors when prefers-reduced-motion is active", () => {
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

      render(<SolutionsSection />);

      expect(screen.getByRole("tablist")).toBeInTheDocument();
      expect(screen.getByRole("tabpanel")).toBeInTheDocument();

      // Clicking still functions reliably
      const susiTab = screen.getByTestId("solutions-tab-susi");
      fireEvent.click(susiTab);
      expect(susiTab).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("WS-SUSI-PACK")).toBeInTheDocument();
    });
  });
});
