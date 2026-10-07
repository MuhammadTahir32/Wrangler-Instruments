import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  SolutionsLanesComparison,
  SolutionsOverview,
  SingleUseMdrSection,
} from "@/features/solutions";
import { SolutionsPage } from "@/routes/_site/solutions";
import { SingleUsePage } from "@/routes/_site/solutions-single-use";

describe("Solutions & Single-Use/MDR Suite (P4-06)", () => {
  describe("<SolutionsLanesComparison />", () => {
    it("renders all 3 calibrated manufacturing lanes with specs and indications", () => {
      render(<SolutionsLanesComparison />);

      expect(screen.getByTestId("solutions-lanes-container")).toBeInTheDocument();
      expect(screen.getByText("CLINICAL PROCUREMENT MATRIX")).toBeInTheDocument();

      // Check 3 lanes present
      expect(screen.getAllByText(/SUSI™/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/Triple-Forged™ Reusable/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/Cantabra™ Electrosurgical/i)[0]).toBeInTheDocument();

      // Check badges
      expect(screen.getAllByText("Class Is Sterile")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Flagship Reusable")[0]).toBeInTheDocument();
      expect(screen.getAllByText("High-Frequency Tech")[0]).toBeInTheDocument();

      // Check metallurgy & sterility specs
      expect(screen.getAllByText(/German AISI 420 Martensitic/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/ISO 11137 Gamma Radiation 25 kGy/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/TiAlN Ceramic Insulation/i)[0]).toBeInTheDocument();

      // Interactive tab test for mobile
      const reusableTab = screen.getByRole("tab", { name: "Reusable" });
      fireEvent.click(reusableTab);
      expect(screen.getAllByText("Flagship Reusable").length).toBeGreaterThan(0);
    });
  });

  describe("<SolutionsOverview />", () => {
    it("renders the 4 flagship manufacturing division cards with specs", () => {
      render(<SolutionsOverview />);

      expect(screen.getByTestId("solutions-overview-container")).toBeInTheDocument();
      expect(screen.getByText("MANUFACTURING SPECIALIZATIONS")).toBeInTheDocument();

      // Check 4 Division titles
      expect(screen.getByText("Triple-Forged™ Reusable Series")).toBeInTheDocument();
      expect(screen.getByText("SUSI™ Single-Use Sterile Series")).toBeInTheDocument();
      expect(screen.getByText("Cantabra™ Electrosurgery Series")).toBeInTheDocument();
      expect(screen.getByText("OEM & Private Label Manufacturing")).toBeInTheDocument();

      // Check Division codes
      expect(screen.getByText("SOL-01")).toBeInTheDocument();
      expect(screen.getByText("SOL-02")).toBeInTheDocument();
      expect(screen.getByText("SOL-03")).toBeInTheDocument();
      expect(screen.getByText("SOL-04")).toBeInTheDocument();

      // Check links
      expect(screen.getByText("View Reusable Instruments")).toBeInTheDocument();
      expect(screen.getByText("Explore SUSI & MDR Solutions")).toBeInTheDocument();
    });
  });

  describe("<SingleUseMdrSection />", () => {
    it("renders 5 clinical arguments, cleanroom architecture, and MDR regulatory card", () => {
      render(<SingleUseMdrSection />);

      expect(screen.getByTestId("single-use-mdr-container")).toBeInTheDocument();
      expect(screen.getByText("WHY HOSPITALS ARE TRANSITIONING TO SUSI™")).toBeInTheDocument();

      // Check 5 benefit titles
      expect(screen.getByText("Zero Cross-Contamination & Prion Risk")).toBeInTheDocument();
      expect(
        screen.getByText("Radical Elimination of CSSD Decontamination Costs")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Pristine Factory-Sharpness on Every Incision")
      ).toBeInTheDocument();
      expect(
        screen.getByText("EU MDR 2017/745 & UDI Digital Traceability")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Agile Outpatient & Ambulatory Day Clinics")
      ).toBeInTheDocument();

      // Check regulatory card
      expect(
        screen.getByText("EU MDR 2017/745 Class Is Certification")
      ).toBeInTheDocument();

      // Check 4 Cleanroom steps
      expect(screen.getByText("ISO Class 7 Cleanroom Packing")).toBeInTheDocument();
      expect(screen.getByText("Medical Tyvek® Blister Sealing")).toBeInTheDocument();
      expect(screen.getByText("ISO 11137 Gamma / EtO Sterilization")).toBeInTheDocument();
      expect(screen.getByText("Batch Certificate of Sterility (CoS)")).toBeInTheDocument();
    });
  });

  describe("<SolutionsPage />", () => {
    it("renders solutions overview page with header, overview, lanes, and CTA", () => {
      render(<SolutionsPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Medical Solutions Engineered for Modern Surgical Demands/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("4 DEDICATED PRODUCTION CELLS")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Build Quote Dossier/i })).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /View Single-Use \(MDR\) Specifications/i })
      ).toBeInTheDocument();
    });
  });

  describe("<SingleUsePage />", () => {
    it("renders merged single-use & MDR page with header, arguments, and sample CTA", () => {
      render(<SingleUsePage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /SUSI™ Single-Use Surgical Instruments & MDR Compliance/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("EU MDR CLASS Is CERTIFIED")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Request Sample Pack/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Browse All SUSI SKUs/i })).toBeInTheDocument();
    });
  });
});
