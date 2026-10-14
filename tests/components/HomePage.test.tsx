import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  HeroSection,
  RangeSection,
  CraftSection,
  ComplianceSection,
  SolutionsSection,
  ExportSection,
  OemSection,
  ExportOemSection,
  ResourcesSection,
  RfqBandSection,
} from "@/features/home";

describe("Home Page Static Build Suite (P4-03)", () => {
  describe("<HeroSection /> (Section 01)", () => {
    it("renders headline, technical specs, and CTAs", () => {
      render(<HeroSection />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Precision Instruments, Forged for Global Surgery/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("German AISI 420")).toBeInTheDocument();
      expect(screen.getByText("500+ Cycles (134°C)")).toBeInTheDocument();
      expect(screen.getByText("±0.05 mm Precision")).toBeInTheDocument();
      expect(screen.getByText("Request Quotation (RFQ)")).toBeInTheDocument();
      expect(screen.getByText("Explore 28 Categories")).toBeInTheDocument();
    }, 15000);
  });

  describe("<RangeSection /> (Section 02)", () => {
    it("renders 28 categories and interactive specimen selection", () => {
      render(<RangeSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /The 28 Clinical Categories/i,
        })
      ).toBeInTheDocument();

      // Check first and another category
      expect(screen.getAllByText("Scissors & Shears")[0]).toBeInTheDocument();
      expect(screen.getByText("Biopsy Punches & Forceps")).toBeInTheDocument();

      // Click on a category to test state update
      const scissorsBtn = screen.getByRole("button", { name: /Scissors & Shears/i });
      fireEvent.click(scissorsBtn);

      expect(screen.getByText(/Explore Scissors & Shears/i)).toBeInTheDocument();
    });
  });

  describe("<CraftSection /> (Section 03)", () => {
    it("renders the 4 progressive craftsmanship metallurgy steps", () => {
      render(<CraftSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Triple-Forged Martensitic Craft/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("German AISI 420 Metallurgy")).toBeInTheDocument();
      expect(screen.getByText("Triple-Forged Drop Stamping")).toBeInTheDocument();
      expect(screen.getByText("Master Artisan Joint Lapping")).toBeInTheDocument();
      expect(screen.getByText("Nitric Passivation (ASTM A967)")).toBeInTheDocument();
    });
  });

  describe("<ComplianceSection /> (Section 04)", () => {
    it("renders verifiable regulatory certificates with IDs", () => {
      render(<ComplianceSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Audited Quality, Documented by Law/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText(/MD-782910-PK/)).toBeInTheDocument();
      expect(screen.getByText(/CE-MDR-004128/)).toBeInTheDocument();
      expect(screen.getByText(/UKCA-9921-X/)).toBeInTheDocument();
    });
  });

  describe("<SolutionsSection /> (Section 05)", () => {
    it("allows switching between Single-Use, Reusable, and Electrosurgery lanes", () => {
      render(<SolutionsSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Engineered for Every Clinical Theatre/i,
        })
      ).toBeInTheDocument();

      // Switch to Single-Use
      const susiTab = screen.getByRole("tab", { name: /Single-Use/i });
      fireEvent.click(susiTab);

      expect(screen.getByText(/MDR Class Is \(Sterile\)/i)).toBeInTheDocument();
      expect(screen.getByText("WS-SUSI-PACK")).toBeInTheDocument();
    });
  });

  describe("<ExportSection /> (Section 06)", () => {
    it("renders export corridors and world radar stage", () => {
      render(<ExportSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /From Sialkot to 42 Healthcare Markets/i,
        })
      ).toBeInTheDocument();

      expect(screen.getAllByText(/London Heathrow/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/Frankfurt/i)[0]).toBeInTheDocument();
      expect(screen.getByTestId("corridor-card-uk")).toBeInTheDocument();
    });
  });

  describe("<OemSection /> (Section 07)", () => {
    it("renders OEM private label 4-step workflow and consultation action", () => {
      render(<OemSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Private-Label & Custom Surgical Forging/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("Custom Laser Etching")).toBeInTheDocument();
      expect(screen.getByText("Cleanroom Pouching")).toBeInTheDocument();
      expect(screen.getByText("UDI Barcode Serialization")).toBeInTheDocument();
      expect(screen.getByText("Export Customs & Logistics")).toBeInTheDocument();
      expect(screen.getByText(/Consult with OEM Lead/i)).toBeInTheDocument();
    });
  });

  describe("<ResourcesSection /> (Section 08)", () => {
    it("renders technical guides with reading time and tags", () => {
      render(<ResourcesSection />);

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Sterilization & Metallurgy Knowledge Base/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText("Care & Sterilization Guide (ASTM A967 Standard)")
      ).toBeInTheDocument();
      expect(screen.getByText("REF-GUIDE-01")).toBeInTheDocument();
    });
  });

  describe("<RfqBandSection /> (Section 09)", () => {
    it("renders email intake form and handles submission", () => {
      render(<RfqBandSection />);

      const emailInput = screen.getByPlaceholderText(/Enter hospital or procurement email/i);
      expect(emailInput).toBeInTheDocument();

      fireEvent.change(emailInput, { target: { value: "procurement@nhs.uk" } });
      const submitBtn = screen.getByRole("button", { name: /Start RFQ/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/RFQ Intake Initiated/i)).toBeInTheDocument();
    });
  });
});
