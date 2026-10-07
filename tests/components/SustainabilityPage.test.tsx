import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  SustainabilityPillars,
  EthicalManufacturingSection,
  ChildLabourPolicySection,
  HealthAwarenessSection,
  CsrNavigationTabs,
} from "@/features/sustainability";
import { SustainabilityPage } from "@/routes/_site/sustainability";
import {
  EthicalManufacturingPage,
  ChildLabourPolicyPage,
  BreastCancerAwarenessPage,
} from "@/routes/_site/responsibility";

describe("Sustainability & CSR Suite (P4-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<SustainabilityPillars /> Component", () => {
    it("renders all four environmental engineering pillars with quantifiable metrics", () => {
      render(<SustainabilityPillars />);

      expect(screen.getByTestId("sustainability-pillars")).toBeInTheDocument();
      expect(screen.getByText("ENV-01")).toBeInTheDocument();
      expect(screen.getByText("ENV-02")).toBeInTheDocument();
      expect(screen.getByText("ENV-03")).toBeInTheDocument();
      expect(screen.getByText("ENV-04")).toBeInTheDocument();

      // Check verified engineering metrics
      expect(screen.getByText("94.2%")).toBeInTheDocument();
      expect(screen.getByText("pH 7.2")).toBeInTheDocument();
      expect(screen.getByText("78%")).toBeInTheDocument();
      expect(screen.getByText("15+ YRS")).toBeInTheDocument();

      // Check titles
      expect(screen.getByText(/100% recyclable green metallurgy/i)).toBeInTheDocument();
      expect(screen.getByText(/zero liquid discharge \(zld\) effluent neutralization/i)).toBeInTheDocument();
      expect(screen.getByText(/plastic reduction & fsc packaging/i)).toBeInTheDocument();
      expect(screen.getByText(/instrument refurbishment & longevity/i)).toBeInTheDocument();
    });
  });

  describe("<EthicalManufacturingSection /> Component", () => {
    it("renders living wage benchmarks, workplace safety, and SEDEX audit readiness", () => {
      render(<EthicalManufacturingSection />);

      expect(screen.getByTestId("ethical-manufacturing-section")).toBeInTheDocument();
      expect(screen.getByText(/fair living wage standard/i)).toBeInTheDocument();
      expect(screen.getByText(/38%/i)).toBeInTheDocument();
      expect(screen.getAllByText(/workplace occupational safety/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/artisan social security & pension/i)).toBeInTheDocument();
      expect(screen.getByText(/sedex smeta 4-pillar & nhs lsas audit ready/i)).toBeInTheDocument();
    });
  });

  describe("<ChildLabourPolicySection /> Component", () => {
    it("renders ILO conventions 138/182 mandates, biometric gate checks, and educational trust", () => {
      render(<ChildLabourPolicySection />);

      expect(screen.getByTestId("child-labour-policy-section")).toBeInTheDocument();
      expect(screen.getByText(/ilo 138 & 182 mandates/i)).toBeInTheDocument();
      expect(screen.getByText(/biometric & nadra smart card verification/i)).toBeInTheDocument();
      expect(screen.getAllByText(/wrangler educational trust/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/sialkot chamber of commerce & industry \(scci\) registered/i)).toBeInTheDocument();
    });
  });

  describe("<HealthAwarenessSection /> Component", () => {
    it("renders mammography screening campaigns, oncology tool donations, and health kits", () => {
      render(<HealthAwarenessSection />);

      expect(screen.getByTestId("health-awareness-section")).toBeInTheDocument();
      expect(screen.getByText(/mobile mammography screening clinics/i)).toBeInTheDocument();
      expect(screen.getByText(/over 1,200 women screened since 2021/i)).toBeInTheDocument();
      expect(screen.getByText(/oncology surgical tool donations/i)).toBeInTheDocument();
      expect(screen.getByText(/rural health center equipment kits/i)).toBeInTheDocument();
      expect(screen.getByText(/partnership with shaukat khanum cancer memorial/i)).toBeInTheDocument();
    });
  });

  describe("<CsrNavigationTabs /> Component", () => {
    it("allows interactive switching between CSR initiatives", () => {
      render(<CsrNavigationTabs initialTab="all" />);

      // Initially all three sections are visible
      expect(screen.getByTestId("ethical-manufacturing-section")).toBeInTheDocument();
      expect(screen.getByTestId("child-labour-policy-section")).toBeInTheDocument();
      expect(screen.getByTestId("health-awareness-section")).toBeInTheDocument();

      // Switch to Child Labour Policy tab
      const childTab = screen.getByRole("tab", { name: /child labour policy/i });
      fireEvent.click(childTab);

      expect(screen.getByTestId("child-labour-policy-section")).toBeInTheDocument();
      expect(screen.queryByTestId("ethical-manufacturing-section")).not.toBeInTheDocument();
      expect(screen.queryByTestId("health-awareness-section")).not.toBeInTheDocument();

      // Switch to Cancer Awareness tab
      const cancerTab = screen.getByRole("tab", { name: /cancer awareness/i });
      fireEvent.click(cancerTab);

      expect(screen.getByTestId("health-awareness-section")).toBeInTheDocument();
      expect(screen.queryByTestId("child-labour-policy-section")).not.toBeInTheDocument();

      // Switch to Ethical Manufacturing tab
      const ethicalTab = screen.getByRole("tab", { name: /ethical manufacturing/i });
      fireEvent.click(ethicalTab);

      expect(screen.getByTestId("ethical-manufacturing-section")).toBeInTheDocument();
      expect(screen.queryByTestId("health-awareness-section")).not.toBeInTheDocument();
    });
  });

  describe("Standalone CSR Pages", () => {
    it("renders <SustainabilityPage /> master hub cleanly", () => {
      render(<SustainabilityPage />);

      expect(
        screen.getByRole("heading", {
          name: /responsible surgical manufacturing & artisan welfare/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getByTestId("sustainability-pillars")).toBeInTheDocument();
      expect(screen.getByText(/require verifiable esg & labour audits/i)).toBeInTheDocument();
    });

    it("renders <EthicalManufacturingPage /> with page header and welfare section", () => {
      render(<EthicalManufacturingPage />);

      expect(
        screen.getByRole("heading", {
          name: /ethical manufacturing & artisan welfare/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getByTestId("ethical-manufacturing-section")).toBeInTheDocument();
    });

    it("renders <ChildLabourPolicyPage /> with page header and child labour policy", () => {
      render(<ChildLabourPolicyPage />);

      expect(
        screen.getByRole("heading", {
          name: /zero-tolerance child labour policy/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getByTestId("child-labour-policy-section")).toBeInTheDocument();
    });

    it("renders <BreastCancerAwarenessPage /> with page header and health outreach section", () => {
      render(<BreastCancerAwarenessPage />);

      expect(
        screen.getByRole("heading", {
          name: /breast cancer awareness & clinical tool donations/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getByTestId("health-awareness-section")).toBeInTheDocument();
    });
  });
});
