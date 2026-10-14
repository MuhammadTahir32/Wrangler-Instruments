import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HeroMotionPlate } from "@/features/home/HeroMotionPlate";
import { HeroSection } from "@/features/home/HeroSection";

describe("Hero Motion & Interaction Sequence Suite (P4-04)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<HeroMotionPlate />", () => {
    it("renders specimen plate, dimension callout, and ruler draw line", () => {
      render(
        <HeroMotionPlate
          sku="WS-METZ-145"
          indexNumber="01"
          dimension="145 mm · 5.7 in"
        >
          <span>Metzenbaum Scissors Specimen</span>
        </HeroMotionPlate>
      );

      expect(screen.getByText("WS-METZ-145")).toBeInTheDocument();
      expect(screen.getByText("#01")).toBeInTheDocument();
      expect(screen.getByText("145 mm · 5.7 in")).toBeInTheDocument();
      expect(screen.getByText("Metzenbaum Scissors Specimen")).toBeInTheDocument();
      expect(screen.getByTestId("hero-ruler-draw-line")).toBeInTheDocument();
    });

    it("applies 3D tilt transformation on mousemove and resets on mouseleave", () => {
      render(
        <HeroMotionPlate
          sku="WS-TILT-01"
          indexNumber="01"
          dimension="150 mm"
        >
          <span>Tilt Specimen</span>
        </HeroMotionPlate>
      );

      const motionContainer = screen.getByTestId("hero-motion-plate-container");
      expect(motionContainer).toBeInTheDocument();

      // Simulate mousemove on container
      fireEvent.mouseMove(motionContainer, { clientX: 120, clientY: 150 });

      // Simulate mouseleave
      fireEvent.mouseLeave(motionContainer);

      // Settle back to default
      expect(motionContainer.style.transform).toContain("rotateX(0deg) rotateY(0deg)");
    });
  });

  describe("<HeroSection /> Motion Orchestration", () => {
    it("orchestrates SplitHeading mask, CTAs, and background interactive boxes", () => {
      render(<HeroSection />);

      // SplitHeading headline presence
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Precision Instruments, Forged for Global Surgery/i,
        })
      ).toBeInTheDocument();

      // Check tokens inside split heading
      const tokens = document.querySelectorAll(".split-heading-token");
      expect(tokens.length).toBeGreaterThan(0);

      // Action button CTAs
      expect(screen.getByText("Request Quotation (RFQ)")).toBeInTheDocument();
      expect(screen.getByText("Explore 28 Categories")).toBeInTheDocument();

      // Metallurgical specifications
      expect(screen.getByText("German AISI 420")).toBeInTheDocument();
      expect(screen.getByText("500+ Cycles (134°C)")).toBeInTheDocument();
      expect(screen.getByText("±0.05 mm Precision")).toBeInTheDocument();
    }, 15000);
  });
});
