import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PinnedStory, PinnedStoryStep } from "@/components/motion/PinnedStory";
import { CraftSection } from "@/features/home/CraftSection";

const SAMPLE_STEPS: PinnedStoryStep[] = [
  {
    id: "step-1",
    stepNumber: "01",
    badge: "BILLET",
    title: "German AISI 420 Metallurgy",
    subtitle: "High-Carbon Martensitic Stainless Steel",
    spec: "Cr: 12.0–14.0% · ASTM F899",
    description: "Traceable German martensitic stainless steel billets verified via spectrometry.",
    detailList: ["Traceable Heat Numbers", "Optical Emission Spectrometry (OES)"],
    media: <div data-testid="schematic-1">Billet Schematic</div>,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-2",
    stepNumber: "02",
    badge: "FORGING",
    title: "Triple-Forged Drop Stamping",
    subtitle: "Closed-Die Thermal Compaction at 1,150°C",
    spec: "1,150°C Forging · Closed-Die",
    description: "Three successive high-tonnage hammer impacts compress the internal steel grain structure.",
    detailList: ["1,150°C Peak Temp", "H13 Tool Steel Dies"],
    media: <div data-testid="schematic-2">Forging Schematic</div>,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-3",
    stepNumber: "03",
    badge: "ARTISAN",
    title: "Master Artisan Joint Lapping",
    subtitle: "Hand-Honed Box-Lock Alignment",
    spec: "±0.05 mm Jaw Alignment",
    description: "Sialkot master craftsmen hand-hone cutting edges and calibrate box-lock rivets.",
    detailList: ["Hand-Honed Serrations", "Zero Play Joint"],
    media: <div data-testid="schematic-3">Lapping Schematic</div>,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-4",
    stepNumber: "04",
    badge: "PASSIVATION",
    title: "Nitric Passivation (ASTM A967)",
    subtitle: "Chromium-Oxide Passivation Barrier",
    spec: "ASTM A967 · 500+ Autoclave Cycles",
    description: "Chemical immersion dissolves surface free iron, establishing a chromium oxide barrier.",
    detailList: ["Ultrasonic Degreasing", "Continuous Cr₂O₃ Shield"],
    media: <div data-testid="schematic-4">Passivation Schematic</div>,
    qaNote: "PASS QA ✓",
  },
];

describe("<PinnedStory /> & Craft Metallurgy Motion Suite (P8-01)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Static Fallback Mode (prefers-reduced-motion or mobile)", () => {
    it("renders complete static stacked narrative with all 4 stages accessible", () => {
      // By default in test environment, matchMedia returns matches: false for min-width: 1024px
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          storyTitle="Triple-Forged Martensitic Craft."
          storyEyebrow="MANUFACTURING METALLURGY · SIALKOT, PAKISTAN"
        />
      );

      // Section header
      expect(
        screen.getByRole("heading", { level: 2, name: /Triple-Forged Martensitic Craft/i })
      ).toBeInTheDocument();
      expect(screen.getByText(/MANUFACTURING METALLURGY/i)).toBeInTheDocument();

      // All 4 stages are rendered in the DOM as articles
      expect(screen.getByText("German AISI 420 Metallurgy")).toBeInTheDocument();
      expect(screen.getByText("Triple-Forged Drop Stamping")).toBeInTheDocument();
      expect(screen.getByText("Master Artisan Joint Lapping")).toBeInTheDocument();
      expect(screen.getByText("Nitric Passivation (ASTM A967)")).toBeInTheDocument();

      // Technical specs and detail items
      expect(screen.getByText(/Cr: 12.0–14.0% · ASTM F899/)).toBeInTheDocument();
      expect(screen.getByText("Optical Emission Spectrometry (OES)")).toBeInTheDocument();
      expect(screen.getByText("1,150°C Peak Temp")).toBeInTheDocument();

      // Schematics and QA badges
      expect(screen.getByTestId("schematic-1")).toBeInTheDocument();
      expect(screen.getByTestId("schematic-4")).toBeInTheDocument();
      expect(screen.getAllByText(/PASS QA ✓/).length).toBe(8);
    });

    it("renders custom footer peek if provided in static mode", () => {
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          peek={<div data-testid="custom-peek">Specimen Heat Sheet Link</div>}
        />
      );

      expect(screen.getByTestId("custom-peek")).toBeInTheDocument();
    });
  });

  describe("Desktop Pinned Mode & Calibrated Progress Ruler", () => {
    beforeEach(() => {
      // Mock desktop query matching
      window.matchMedia = vi.fn().mockImplementation((query: string) => {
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

    it("renders desktop pinned shell with carousel role and ruler navigation", () => {
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          storyTitle="Triple-Forged Martensitic Craft."
        />
      );

      // Carousel region
      const region = screen.getByRole("region", { name: /Triple-Forged Martensitic Craft/i });
      expect(region).toBeInTheDocument();
      expect(region).toHaveAttribute("aria-roledescription", "carousel");

      // Progress ruler millimetric labels
      expect(screen.getByText("00 MM (RAW BILLET)")).toBeInTheDocument();
      expect(screen.getByText("100 MM (QA PASS)")).toBeInTheDocument();

      // Step jump tabs
      const stageButtons = screen.getAllByRole("tab");
      expect(stageButtons.length).toBe(4);
      expect(stageButtons[0]).toHaveAttribute("aria-current", "step");
      expect(stageButtons[0]).toHaveAttribute("aria-selected", "true");
      expect(stageButtons[1]).not.toHaveAttribute("aria-current");
    });

    it("allows jumping to steps by clicking ruler navigation buttons", () => {
      const onStepChange = vi.fn();
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          onStepChange={onStepChange}
        />
      );

      const stage3Btn = screen.getByRole("tab", { name: /Jump to Stage 03/i });
      fireEvent.click(stage3Btn);

      expect(stage3Btn).toHaveAttribute("aria-current", "step");
      expect(onStepChange).toHaveBeenCalledWith(2);

      // Active stage indicator text
      expect(screen.getByText("STAGE 03 / 04")).toBeInTheDocument();
    });

    it("increments and decrements steps using previous and next buttons", () => {
      const onStepChange = vi.fn();
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          onStepChange={onStepChange}
        />
      );

      const nextBtn = screen.getByRole("button", { name: /Next metallurgy stage/i });
      const prevBtn = screen.getByRole("button", { name: /Previous metallurgy stage/i });

      expect(prevBtn).toBeDisabled();

      fireEvent.click(nextBtn);
      expect(onStepChange).toHaveBeenCalledWith(1);
      expect(screen.getByText("STAGE 02 / 04")).toBeInTheDocument();

      fireEvent.click(nextBtn);
      expect(onStepChange).toHaveBeenCalledWith(2);

      fireEvent.click(prevBtn);
      expect(onStepChange).toHaveBeenCalledWith(1);
    });

    it("handles keyboard step navigation (ArrowRight, ArrowLeft, Home, End, number keys)", () => {
      const onStepChange = vi.fn();
      render(
        <PinnedStory
          steps={SAMPLE_STEPS}
          onStepChange={onStepChange}
        />
      );

      const region = screen.getByRole("region", { name: /Triple-Forged Martensitic Craft/i });

      // ArrowRight advances to step 2
      fireEvent.keyDown(region, { key: "ArrowRight" });
      expect(onStepChange).toHaveBeenCalledWith(1);
      expect(screen.getByText("STAGE 02 / 04")).toBeInTheDocument();

      // ArrowLeft goes back to step 1
      fireEvent.keyDown(region, { key: "ArrowLeft" });
      expect(onStepChange).toHaveBeenCalledWith(0);
      expect(screen.getByText("STAGE 01 / 04")).toBeInTheDocument();

      // End key jumps to step 4
      fireEvent.keyDown(region, { key: "End" });
      expect(onStepChange).toHaveBeenCalledWith(3);
      expect(screen.getByText("STAGE 04 / 04")).toBeInTheDocument();

      // Home key jumps back to step 1
      fireEvent.keyDown(region, { key: "Home" });
      expect(onStepChange).toHaveBeenCalledWith(0);
      expect(screen.getByText("STAGE 01 / 04")).toBeInTheDocument();

      // Number key 3 jumps directly to step 3
      fireEvent.keyDown(region, { key: "3" });
      expect(onStepChange).toHaveBeenCalledWith(2);
      expect(screen.getByText("STAGE 03 / 04")).toBeInTheDocument();
    });
  });

  describe("<CraftSection /> Integration Suite", () => {
    it("renders the 4 authentic Sialkot metallurgy stages and technical schematics", () => {
      render(<CraftSection />);

      expect(
        screen.getByRole("heading", { level: 2, name: /Triple-Forged Martensitic Craft/i })
      ).toBeInTheDocument();

      expect(screen.getByText("German AISI 420 Metallurgy")).toBeInTheDocument();
      expect(screen.getByText("Triple-Forged Drop Stamping")).toBeInTheDocument();
      expect(screen.getByText("Master Artisan Joint Lapping")).toBeInTheDocument();
      expect(screen.getByText("Nitric Passivation (ASTM A967)")).toBeInTheDocument();

      // Schematics SVG roles or text
      expect(screen.getByRole("img", { name: /Crystalline Martensite/i })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /Triple-Forging Closed-Die/i })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /Box-Lock Joint Blueprint/i })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /Laser Optical Comparator/i })).toBeInTheDocument();

      // Footer callout link
      expect(screen.getByText(/Read Complete Metallurgical Specification/i)).toBeInTheDocument();
    });
  });
});
