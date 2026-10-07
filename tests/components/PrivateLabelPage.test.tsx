import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  OemProcessTimeline,
  OemCapabilitiesGrid,
  OemMoqTable,
  OemArtworkIntake,
} from "@/features/oem";
import {
  PrivateLabelPage,
  privateLabelRoute,
  solutionsPrivateLabelRoute,
} from "@/routes/_site/private-label";

describe("Private Label & OEM Page Suite (P4-11)", () => {
  describe("<OemProcessTimeline />", () => {
    it("renders all 5 turnkey OEM stages with standards and technical specifications", () => {
      render(<OemProcessTimeline />);

      expect(screen.getByTestId("oem-process-timeline")).toBeInTheDocument();
      expect(screen.getByText("FIVE-STAGE CONTRACT MANUFACTURING PIPELINE")).toBeInTheDocument();

      // Check all 5 stages
      expect(screen.getByText("Metallurgical Alloy & Pattern Selection")).toBeInTheDocument();
      expect(screen.getByText("High-Precision MOPA Fiber Laser Marking")).toBeInTheDocument();
      expect(screen.getByText("Custom Sterile Barrier & Retail Packaging")).toBeInTheDocument();
      expect(screen.getByText("GS1-128 & 2D DataMatrix Serialization")).toBeInTheDocument();
      expect(screen.getByText("Consular Legalization & Bonded Export")).toBeInTheDocument();

      // Check standards badges
      expect(screen.getByText(/ASTM F899/i)).toBeInTheDocument();
      expect(screen.getByText(/ISO 15223-1/i)).toBeInTheDocument();
      expect(screen.getAllByText(/ISO 11607/i)[0]).toBeInTheDocument();
      expect(screen.getByText(/GS1 Standard/i)).toBeInTheDocument();
      expect(screen.getByText(/Incoterms® 2020/i)).toBeInTheDocument();
    });
  });

  describe("<OemCapabilitiesGrid />", () => {
    it("renders the 4 engineering capability cards with tolerances and hardness specs", () => {
      render(<OemCapabilitiesGrid />);

      expect(screen.getByTestId("oem-capabilities-grid")).toBeInTheDocument();
      expect(screen.getByText("TECHNICAL SPECIFICATIONS & TOOLING")).toBeInTheDocument();

      // Check 4 capabilities
      expect(screen.getByText("MOPA Pulsed Fiber Laser Annealing")).toBeInTheDocument();
      expect(screen.getByText("Proprietary Closed-Die Forging & Sinking")).toBeInTheDocument();
      expect(screen.getByText("Specialty PVD & Anti-Glare Finishes")).toBeInTheDocument();
      expect(screen.getByText("ISO Class 7 Cleanroom Blister Sealing")).toBeInTheDocument();

      // Check key metrics
      expect(screen.getByText("±0.01 mm Precision")).toBeInTheDocument();
      expect(screen.getByText("14-Day Tooling Cycle")).toBeInTheDocument();
      expect(screen.getByText("HRC 80 Surface Hardness")).toBeInTheDocument();
      expect(screen.getByText("ISO 14644-1 Compliant")).toBeInTheDocument();
    });
  });

  describe("<OemMoqTable />", () => {
    it("renders transparent MOQ tiers and prototype policy note", () => {
      render(<OemMoqTable />);

      expect(screen.getByTestId("oem-moq-table")).toBeInTheDocument();
      expect(screen.getByText("TRANSPARENT VOLUME TIERS & TIMELINES")).toBeInTheDocument();

      // Check 4 tiers
      expect(screen.getByText("Standard Catalog Private Label")).toBeInTheDocument();
      expect(screen.getByText("Branded Procedure Trays & Sets")).toBeInTheDocument();
      expect(screen.getByText("Custom Die Forging & Modifications")).toBeInTheDocument();
      expect(screen.getByText("Institutional Tender / Container Runs")).toBeInTheDocument();

      // Check MOQs
      expect(screen.getByText("50 Units / SKU")).toBeInTheDocument();
      expect(screen.getByText("25 Sets")).toBeInTheDocument();
      expect(screen.getByText("100 Units / Pattern")).toBeInTheDocument();
      expect(screen.getByText("1,000+ Units")).toBeInTheDocument();

      // Check advisory note
      expect(screen.getByText("PRE-PRODUCTION PROTOTYPE POLICY")).toBeInTheDocument();
    });
  });

  describe("<OemArtworkIntake />", () => {
    it("renders interactive form and transmits OEM specification dossier", async () => {
      const onSuccessSpy = vi.fn();
      render(<OemArtworkIntake onSuccess={onSuccessSpy} />);

      expect(screen.getByTestId("oem-artwork-intake")).toBeInTheDocument();
      expect(screen.getByLabelText(/Representative Name \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Work \/ Company Email \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Company \/ Medical Brand Name \*/i)).toBeInTheDocument();

      // Fill form
      fireEvent.change(screen.getByLabelText(/Representative Name \*/i), {
        target: { value: "Dr. Alistair Vance" },
      });
      fireEvent.change(screen.getByLabelText(/Work \/ Company Email \*/i), {
        target: { value: "a.vance@vancemedical.co.uk" },
      });
      fireEvent.change(screen.getByLabelText(/Company \/ Medical Brand Name \*/i), {
        target: { value: "Vance Medical UK" },
      });
      fireEvent.change(screen.getByLabelText(/Country ISO Code/i), {
        target: { value: "GB" },
      });
      fireEvent.change(screen.getByLabelText(/Laser Etching Mark/i), {
        target: { value: "VANCE SURGICAL • CE 2797" },
      });

      // Submit form
      const submitBtn = screen.getByRole("button", { name: /Transmit OEM Dossier/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId("oem-artwork-success")).toBeInTheDocument();
      });

      expect(
        screen.getByText(/OEM Specification Dossier Successfully Received/i)
      ).toBeInTheDocument();
      expect(onSuccessSpy).toHaveBeenCalled();
    });
  });

  describe("<PrivateLabelPage />", () => {
    it("renders complete private-label page with header, process, capabilities, MOQ, and CTA", () => {
      render(<PrivateLabelPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Private Label & OEM Surgical Instrument Manufacturing/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("MOQ: 50 UNITS PER SKU")).toBeInTheDocument();
      expect(screen.getByText("BONDED SIALKOT EXPORT DOCK")).toBeInTheDocument();
      expect(screen.getByTestId("oem-process-timeline")).toBeInTheDocument();
      expect(screen.getByTestId("oem-capabilities-grid")).toBeInTheDocument();
      expect(screen.getByTestId("oem-moq-table")).toBeInTheDocument();
      expect(screen.getByTestId("oem-artwork-intake")).toBeInTheDocument();
    });

    it("has valid route configuration and SEO metadata", () => {
      expect(privateLabelRoute.options.path).toBe("/private-label");
      expect(solutionsPrivateLabelRoute.options.path).toBe("/solutions/private-label");

      if (typeof privateLabelRoute.options.head === "function") {
        const seo = privateLabelRoute.options.head({});
        expect(
          seo.meta.find((m: { title?: string }) => m.title)?.title
        ).toContain("Private Label & OEM");
      }
    });
  });
});
