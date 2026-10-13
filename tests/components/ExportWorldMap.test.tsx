import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ExportWorldMap, SIALKOT_ORIGIN } from "@/components/motion/ExportWorldMap";
import { ExportOemSection } from "@/features/home/ExportOemSection";

describe("<ExportWorldMap /> & Global Export Corridors Suite (P8-05)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Radar Map HUD & SVG Elements", () => {
    it("renders Sialkot origin beacon with geographic coordinates and status", () => {
      render(<ExportWorldMap />);

      expect(screen.getByTestId("export-world-map")).toBeInTheDocument();
      expect(screen.getByText("SIALKOT EXPORT RADAR")).toBeInTheDocument();
      expect(screen.getByText(SIALKOT_ORIGIN.coords)).toBeInTheDocument();
      expect(screen.getByText(/4 BONDED AIRWAYS ACTIVE/i)).toBeInTheDocument();
      expect(screen.getByText("SIALKOT HQ (FORGE)")).toBeInTheDocument();
    });

    it("renders all 4 destination airport nodes with badges and accessibility labels", () => {
      render(<ExportWorldMap />);

      expect(screen.getByTestId("map-node-uk")).toHaveAttribute(
        "aria-label",
        expect.stringContaining("London LHR")
      );
      expect(screen.getByTestId("map-node-eu")).toHaveAttribute(
        "aria-label",
        expect.stringContaining("Frankfurt FRA")
      );
      expect(screen.getByTestId("map-node-us")).toHaveAttribute(
        "aria-label",
        expect.stringContaining("New York JFK")
      );
      expect(screen.getByTestId("map-node-me")).toHaveAttribute(
        "aria-label",
        expect.stringContaining("Dubai DXB")
      );

      // Verify 4 airport code pills on SVG
      expect(screen.getByText("LHR")).toBeInTheDocument();
      expect(screen.getByText("FRA")).toBeInTheDocument();
      expect(screen.getByText("JFK")).toBeInTheDocument();
      expect(screen.getByText("DXB")).toBeInTheDocument();
    });
  });

  describe("Hover & Click Interactions on Radar Map", () => {
    it("reveals corridor inspection details when hovering an airport node", () => {
      render(<ExportWorldMap />);

      const lhrNode = screen.getByTestId("map-node-uk");
      fireEvent.mouseEnter(lhrNode);

      expect(screen.getByText("Heathrow World Cargo Centre")).toBeInTheDocument();
      expect(screen.getByText("3–5 Days Air Freight")).toBeInTheDocument();
      expect(screen.getByText("UKCA Compliant")).toBeInTheDocument();
      expect(screen.getByText("Daily Direct Freight")).toBeInTheDocument();
    });

    it("invokes onSelectCorridor when clicking an airport node", () => {
      const handleSelect = vi.fn();
      render(<ExportWorldMap onSelectCorridor={handleSelect} />);

      const jfkNode = screen.getByTestId("map-node-us");
      fireEvent.click(jfkNode);

      expect(handleSelect).toHaveBeenCalledWith("us");
    });

    it("supports keyboard selection via Enter and Space keys", () => {
      const handleSelect = vi.fn();
      render(<ExportWorldMap onSelectCorridor={handleSelect} />);

      const fraNode = screen.getByTestId("map-node-eu");
      fireEvent.keyDown(fraNode, { key: "Enter" });
      expect(handleSelect).toHaveBeenCalledWith("eu");

      fireEvent.keyDown(fraNode, { key: " " });
      expect(handleSelect).toHaveBeenCalledWith("eu");
    });
  });

  describe("Zoom, Pan, and Expand Interactive Controls", () => {
    it("zooms in and out with controls and updates scale", () => {
      render(<ExportWorldMap />);

      const zoomInBtn = screen.getByTestId("zoom-in");
      const zoomOutBtn = screen.getByTestId("zoom-out");

      expect(zoomOutBtn).toBeDisabled();
      expect(zoomInBtn).not.toBeDisabled();

      fireEvent.click(zoomInBtn);
      expect(zoomOutBtn).not.toBeDisabled();
      expect(screen.getByTestId("zoom-reset")).toBeInTheDocument();

      fireEvent.click(screen.getByTestId("zoom-reset"));
      expect(zoomOutBtn).toBeDisabled();
    });

    it("toggles expanded full-height view on expand button click", () => {
      render(<ExportWorldMap />);

      const expandBtn = screen.getByTestId("map-expand");
      expect(expandBtn).toHaveAttribute("aria-label", "Expand full world map");

      fireEvent.click(expandBtn);
      expect(expandBtn).toHaveAttribute("aria-label", "Collapse map height");
      expect(screen.getByRole("dialog", { name: /Full World Map Inspection View/i })).toBeInTheDocument();

      fireEvent.click(expandBtn);
      expect(expandBtn).toHaveAttribute("aria-label", "Expand full world map");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("supports mouse wheel zooming on map viewport", () => {
      render(<ExportWorldMap />);

      const viewport = screen.getByTestId("world-map-viewport");
      fireEvent.wheel(viewport, { deltaY: -100 });

      expect(screen.getByText("135%")).toBeInTheDocument();
      expect(screen.getByTestId("zoom-reset")).toBeInTheDocument();

      fireEvent.wheel(viewport, { deltaY: 100 });
      expect(screen.getByText("100%")).toBeInTheDocument();
    });

    it("activates magnifier loupe lens mode and tracks cursor reticle", () => {
      render(<ExportWorldMap />);

      const loupeBtn = screen.getByTestId("magnifier-toggle");
      expect(loupeBtn).toHaveAttribute("aria-label", "Enable Magnifier Lens");

      fireEvent.click(loupeBtn);
      expect(loupeBtn).toHaveAttribute("aria-label", "Disable Magnifier Lens");

      const viewport = screen.getByTestId("world-map-viewport");
      fireEvent.pointerMove(viewport, { clientX: 200, clientY: 150 });

      expect(screen.getByText("MAGNIFIER 2.5X")).toBeInTheDocument();

      fireEvent.click(loupeBtn);
      expect(screen.queryByText("MAGNIFIER 2.5X")).not.toBeInTheDocument();
    });

    it("closes full screen modal explorer when Escape key is pressed", () => {
      render(<ExportWorldMap />);

      const expandBtn = screen.getByTestId("map-expand");
      fireEvent.click(expandBtn);
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("<ExportOemSection /> Integrated Interactions", () => {
    it("renders ExportWorldMap radar alongside corridor and OEM step cards", () => {
      render(<ExportOemSection />);

      expect(screen.getByTestId("export-world-map")).toBeInTheDocument();
      expect(screen.getByTestId("corridor-card-uk")).toBeInTheDocument();
      expect(screen.getByTestId("corridor-card-eu")).toBeInTheDocument();
      expect(screen.getByTestId("corridor-card-us")).toBeInTheDocument();
      expect(screen.getByTestId("corridor-card-me")).toBeInTheDocument();

      expect(screen.getByTestId("oem-step-01")).toBeInTheDocument();
      expect(screen.getByTestId("oem-step-02")).toBeInTheDocument();
      expect(screen.getByTestId("oem-step-03")).toBeInTheDocument();
      expect(screen.getByTestId("oem-step-04")).toBeInTheDocument();
    });

    it("switches active corridor on card hover or click and displays route details", () => {
      render(<ExportOemSection />);

      const usCard = screen.getByTestId("corridor-card-us");
      fireEvent.click(usCard);

      expect(
        screen.getByText(/Consular manifest with direct FDA Device Listing verification/i)
      ).toBeInTheDocument();
    });

    it("elevates OEM step cards when hovered", () => {
      render(<ExportOemSection />);

      const step1 = screen.getByTestId("oem-step-01");
      fireEvent.mouseEnter(step1);
      expect(screen.getByText("Fiber Laser Annealing · 0.02 mm Depth")).toBeInTheDocument();

      fireEvent.mouseLeave(step1);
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

      render(<ExportWorldMap activeCorridorId="uk" />);

      expect(screen.getByTestId("export-world-map")).toBeInTheDocument();
      expect(screen.getByText("Heathrow World Cargo Centre")).toBeInTheDocument();
    });
  });
});
