import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LenisProvider, useLenisContext } from "@/components/motion/LenisProvider";
import {
  HeroSection,
  RangeSection,
  CraftSection,
  ComplianceSection,
  SolutionsSection,
  ExportOemSection,
  ResourcesSection,
  RfqBandSection,
} from "@/features/home";

function TestLenisConsumer(): React.JSX.Element {
  const { lenis } = useLenisContext();
  return (
    <div data-testid="lenis-status">
      {lenis ? "LENIS_ACTIVE" : "LENIS_DISABLED"}
    </div>
  );
}

describe("Reduced-Motion & Touch Parity Audit Suite (P8-07)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Lenis Smooth Scroll Lifecycle & Bypass Paths", () => {
    it("bypasses Lenis initialization when disabled={true}", () => {
      render(
        <LenisProvider disabled={true}>
          <TestLenisConsumer />
        </LenisProvider>
      );

      expect(screen.getByTestId("lenis-status")).toHaveTextContent("LENIS_DISABLED");
    });

    it("bypasses Lenis initialization when prefers-reduced-motion is active", () => {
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

      render(
        <LenisProvider disabled={false}>
          <TestLenisConsumer />
        </LenisProvider>
      );

      expect(screen.getByTestId("lenis-status")).toHaveTextContent("LENIS_DISABLED");
    });
  });

  describe("Static Equivalents Under prefers-reduced-motion: reduce", () => {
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

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("renders Section 01 (Hero) with static headline and CTAs under reduced motion", () => {
      render(<HeroSection />);
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
      expect(screen.getByText("German AISI 420")).toBeInTheDocument();
      expect(screen.getByText("Request Quotation (RFQ)")).toBeInTheDocument();
    }, 15000);

    it("renders Section 02 (Range) with static category selector and suppresses cursor follow plate", () => {
      render(<RangeSection />);
      expect(screen.getAllByText("Scissors & Shears")[0]).toBeInTheDocument();
      expect(screen.getByText("WS-CAT-27")).toBeInTheDocument();

      // In reduced motion, cursor-follow floating plate is suppressed
      expect(screen.queryByTestId("cursor-follow-plate")).not.toBeInTheDocument();
    });

    it("renders Section 03 (Craft) with static stacked cards for all 4 metallurgy stages", () => {
      render(<CraftSection />);
      expect(screen.getByText("German AISI 420 Metallurgy")).toBeInTheDocument();
      expect(screen.getByText("Triple-Forged Drop Stamping")).toBeInTheDocument();
      expect(screen.getByText("Master Artisan Joint Lapping")).toBeInTheDocument();
      expect(screen.getByText("Nitric Passivation (ASTM A967)")).toBeInTheDocument();
    });

    it("renders Section 04 (Compliance) with static certificate cards and PDF links", () => {
      render(<ComplianceSection />);
      expect(screen.getByText(/MD-782910-PK/)).toBeInTheDocument();
      expect(screen.getByText(/CE-MDR-004128/)).toBeInTheDocument();
      expect(screen.getByText(/UKCA-9921-X/)).toBeInTheDocument();
    });

    it("renders Section 05 (Solutions) with static tab controls and specs", () => {
      render(<SolutionsSection />);
      expect(screen.getByTestId("solutions-tab-reusable")).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("WS-FORGED-SET")).toBeInTheDocument();
    });

    it("renders Section 06 (Export) with static world map radar and 4 corridors", () => {
      render(<ExportOemSection />);
      expect(screen.getByTestId("export-world-map")).toBeInTheDocument();
      expect(screen.getAllByText(/London Heathrow/i)[0]).toBeInTheDocument();
    });

    it("renders Section 07 (Resources) and Section 08 (RFQ) with complete static copy", () => {
      const { unmount } = render(<ResourcesSection />);
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Sterilization & Metallurgy Knowledge Base/i,
        })
      ).toBeInTheDocument();
      unmount();

      render(<RfqBandSection />);
      expect(screen.getByText(/Equip Your Theatres Directly from the Sialkot Forge/i)).toBeInTheDocument();
    });
  });

  describe("Touch & Tap Parity (No Hover-Only Content)", () => {
    beforeEach(() => {
      vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });
    it("allows certificate tags to flip and expose audited scope via direct click/tap", () => {
      render(<ComplianceSection />);

      // Under default motion, card is an accessible button trigger
      const isoCard = screen.getByRole("button", {
        name: /ISO 13485:2016 Medical Quality regulatory certificate card/i,
      });
      expect(isoCard).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(isoCard);
      expect(isoCard).toHaveAttribute("aria-expanded", "true");

      // Verifies back face audited scope is exposed
      expect(screen.getAllByText(/AUDITED SCOPE/i).length).toBeGreaterThan(0);
    });

    it("allows certificate scope toggle via direct Scope Details button in reduced-motion mode", () => {
      vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<ComplianceSection />);

      const scopeBtn = screen.getAllByRole("button", { name: /Scope Details/i })[0]!;
      fireEvent.click(scopeBtn);

      expect(screen.getAllByText(/AUDITED SCOPE/i).length).toBeGreaterThan(0);
    });

    it("allows category selection in Range Section via direct click/tap without mouse hover", () => {
      render(<RangeSection />);

      const forcepsBtn = screen.getByRole("button", { name: /Tissue & Hemostatic Forceps/i });
      fireEvent.click(forcepsBtn);

      expect(screen.getByText("INDEX #10")).toBeInTheDocument();
      expect(screen.getByText("WS-CAT-10")).toBeInTheDocument();
    });

    it("allows solutions lane selection via direct click/tap", () => {
      render(<SolutionsSection />);

      const susiTab = screen.getByTestId("solutions-tab-susi");
      fireEvent.click(susiTab);

      expect(susiTab).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("WS-SUSI-PACK")).toBeInTheDocument();
    });

    it("allows export corridor selection via direct click/tap", () => {
      render(<ExportOemSection />);

      const euCard = screen.getByTestId("corridor-card-eu");
      fireEvent.click(euCard);

      expect(
        screen.getByText(/Scheduled consolidation flights to Frankfurt CargoCity South/i)
      ).toBeInTheDocument();
    });
  });
});
