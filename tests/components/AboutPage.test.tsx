import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  MilestoneRuler,
  CompanyValues,
  OperatingLocations,
} from "@/features/about";
import { AboutPage } from "@/routes/_site/about";

describe("About & Craft Origin Page Suite (P4-05)", () => {
  describe("<MilestoneRuler />", () => {
    it("renders timeline milestone items from 2007 through 2021", () => {
      render(<MilestoneRuler />);

      // Container exists
      expect(screen.getByTestId("milestone-ruler-container")).toBeInTheDocument();

      // Heading & eyebrow
      expect(screen.getByText("2007 — 2021 HISTORICAL TIMELINE")).toBeInTheDocument();
      expect(screen.getByText("8 AUDITED REGULATORY MILESTONES")).toBeInTheDocument();

      // Key milestone years
      expect(screen.getByText("2007")).toBeInTheDocument();
      expect(screen.getByText("2008")).toBeInTheDocument();
      expect(screen.getByText("2009")).toBeInTheDocument();
      expect(screen.getByText("2011")).toBeInTheDocument();
      expect(screen.getByText("2012")).toBeInTheDocument();
      expect(screen.getByText("2018")).toBeInTheDocument();
      expect(screen.getByText("2020")).toBeInTheDocument();
      expect(screen.getByText("2021")).toBeInTheDocument();

      // Milestone Titles
      expect(
        screen.getByText("Founding of Wrangler Surgical Works")
      ).toBeInTheDocument();
      expect(
        screen.getByText("European CE Marking & First EU Exports")
      ).toBeInTheDocument();
      expect(
        screen.getByText("US FDA Establishment Registration")
      ).toBeInTheDocument();
      expect(
        screen.getByText("SUSI Single-Use Sterile Cleanroom Pouching")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Cantabra Electrosurgery & EU MDR Transition")
      ).toBeInTheDocument();
    });
  });

  describe("<CompanyValues />", () => {
    it("renders all 4 core operational tenets and verification tags", () => {
      render(<CompanyValues />);

      expect(screen.getByTestId("company-values-container")).toBeInTheDocument();
      expect(screen.getByText("MANUFACTURING INTEGRITY & ETHICS")).toBeInTheDocument();

      // 4 Tenets
      expect(screen.getByText("Exacting Tolerance (±0.05 mm)")).toBeInTheDocument();
      expect(screen.getByText("Traceable Metallurgical Integrity")).toBeInTheDocument();
      expect(screen.getByText("Ethical Sialkot Manufacturing")).toBeInTheDocument();
      expect(screen.getByText("Direct Hospital Procurement")).toBeInTheDocument();

      // Calibrated tags
      expect(screen.getByText("CALIPER STANDARD")).toBeInTheDocument();
      expect(screen.getByText("GERMAN AISI 420")).toBeInTheDocument();
      expect(screen.getByText("ILO & CSR COMPLIANT")).toBeInTheDocument();
      expect(screen.getByText("ZERO BROKER MARKUP")).toBeInTheDocument();

      // Verified badges
      const verifiedLabels = screen.getAllByText("Verified Operational Policy");
      expect(verifiedLabels.length).toBe(4);
    });
  });

  describe("<OperatingLocations />", () => {
    it("renders Sambrial Works by default and toggles to Lahore hub", () => {
      render(<OperatingLocations />);

      expect(screen.getByTestId("operating-locations-container")).toBeInTheDocument();
      expect(screen.getByText("FAC-01-SKT")).toBeInTheDocument();
      expect(screen.getByText("Sambrial Works & Primary Forge")).toBeInTheDocument();
      expect(screen.getByText("32.4862° N, 74.3541° E")).toBeInTheDocument();
      expect(screen.getByText("+92 52 3550123")).toBeInTheDocument();
      expect(screen.getByText("35,000 sq ft covered floor")).toBeInTheDocument();

      // Check export corridors
      expect(screen.getByText("Bonded Global Export Corridors")).toBeInTheDocument();
      expect(
        screen.getByText("Frankfurt (FRA) & London Heathrow (LHR)")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Chicago O'Hare (ORD) & New York (JFK)")
      ).toBeInTheDocument();

      // Switch to Lahore facility
      const lahoreTab = screen.getByRole("tab", { name: /Lahore/i });
      fireEvent.click(lahoreTab);

      // Verify Lahore facility displayed
      expect(screen.getByText("FAC-02-LHE")).toBeInTheDocument();
      expect(
        screen.getByText("Gulberg Corporate & Air Logistics Hub")
      ).toBeInTheDocument();
      expect(screen.getByText("31.5102° N, 74.3444° E")).toBeInTheDocument();
      expect(screen.getByText("+92 42 35780000")).toBeInTheDocument();
      expect(screen.getByText("14-B, Main Boulevard, Gulberg III")).toBeInTheDocument();
    });
  });

  describe("<AboutPage />", () => {
    it("renders complete craft & origin route with header, manifesto, and audit CTAs", () => {
      render(<AboutPage />);

      // Page Header H1
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /The Caliper Standard: From Sialkot Forge to Operating Theatres Worldwide/i,
        })
      ).toBeInTheDocument();

      // Header Badges
      expect(screen.getByText("ISO 13485:2016 CERTIFIED")).toBeInTheDocument();
      expect(screen.getByText("FDA LISTED #3008912450")).toBeInTheDocument();

      // Caliper Standard Specs Plate
      expect(screen.getByText("Caliper Standard Specs")).toBeInTheDocument();
      expect(screen.getByText("±0.05 mm")).toBeInTheDocument();
      expect(screen.getByText("500+ Cycles")).toBeInTheDocument();
      expect(screen.getByText("50 – 54 HRC")).toBeInTheDocument();

      // Call-to-actions
      expect(
        screen.getByRole("heading", {
          level: 3,
          name: /Schedule an On-Site Forge Audit in Sialkot/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /Request Factory Audit/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /Request Technical Dossier/i })
      ).toBeInTheDocument();
    });
  });
});
