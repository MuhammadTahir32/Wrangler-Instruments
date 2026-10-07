import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  QaProcessProtocol,
  CertificateWall,
  ControlledDocumentsHub,
} from "@/features/quality";
import { QualityPage } from "@/routes/_site/quality";
import { CertificationsPage } from "@/routes/_site/quality-certifications";

describe("Quality & Certifications Suite (P4-07)", () => {
  describe("<QaProcessProtocol />", () => {
    it("renders all 6 metallurgical inspection gates and laboratory assays", () => {
      render(<QaProcessProtocol />);

      expect(screen.getByTestId("qa-process-container")).toBeInTheDocument();
      expect(screen.getByText("SIX-GATE METALLURGICAL ASSURANCE")).toBeInTheDocument();

      // Check 6 gates
      expect(screen.getByText("Raw Material Ingot Spectrography")).toBeInTheDocument();
      expect(screen.getByText("Closed-Die Drop Forging & Grain Alignment")).toBeInTheDocument();
      expect(screen.getByText("CNC Wire-EDM & Box-Lock Lapping")).toBeInTheDocument();
      expect(screen.getByText("Atmospheric Vacuum Heat Hardening")).toBeInTheDocument();
      expect(screen.getByText("ASTM A967 Chemical Nitric Passivation")).toBeInTheDocument();
      expect(screen.getByText("Cleanroom Inspection & Laser UDI Annealing")).toBeInTheDocument();

      // Check Gate numbers
      expect(screen.getByText("GATE 01")).toBeInTheDocument();
      expect(screen.getByText("GATE 02")).toBeInTheDocument();
      expect(screen.getByText("GATE 03")).toBeInTheDocument();
      expect(screen.getByText("GATE 04")).toBeInTheDocument();
      expect(screen.getByText("GATE 05")).toBeInTheDocument();
      expect(screen.getByText("GATE 06")).toBeInTheDocument();

      // Check Standardized Lab Assays
      expect(screen.getByText("ASTM & ISO Standardized Laboratory Assays")).toBeInTheDocument();
      expect(screen.getByText("Copper Sulfate Corrosion Test")).toBeInTheDocument();
      expect(screen.getByText("Boil & Autoclave Rust Test")).toBeInTheDocument();
      expect(screen.getByText("Rockwell Hardness Indentation")).toBeInTheDocument();
      expect(screen.getByText("Cutting Efficiency & Joint Shear Test")).toBeInTheDocument();
    });
  });

  describe("<CertificateWall />", () => {
    it("renders verified certificate records with validity status and supports region filtering", () => {
      render(<CertificateWall />);

      expect(screen.getByTestId("certificate-wall-container")).toBeInTheDocument();
      expect(screen.getByText("STATUTORY CONFORMITY & NOTIFIED BODIES")).toBeInTheDocument();

      // Check all 6 verified records present initially
      expect(screen.getByText("ISO 13485:2016 Medical Devices QMS")).toBeInTheDocument();
      expect(screen.getByText(/EU MDR 2017\/745 Class Ir & Is Certification/i)).toBeInTheDocument();
      expect(screen.getByText("US FDA Establishment Registration & Listing")).toBeInTheDocument();
      expect(screen.getByText("UKCA Medical Devices Regulations 2002")).toBeInTheDocument();
      expect(screen.getByText("ISO 14001:2015 Environmental Management")).toBeInTheDocument();
      expect(screen.getByText(/Authorized European Representative \(EC REP\) Mandate/i)).toBeInTheDocument();

      // Check validity indicators
      const activeBadges = screen.getAllByText("Validated & Active");
      expect(activeBadges.length).toBe(6);

      // Filter by US region
      const usTab = screen.getByRole("tab", { name: "US" });
      fireEvent.click(usTab);

      // Now only US FDA certificate should be visible
      expect(screen.getByText("US FDA Establishment Registration & Listing")).toBeInTheDocument();
      expect(screen.queryByText("UKCA Medical Devices Regulations 2002")).not.toBeInTheDocument();

      // Filter back to ALL
      const allTab = screen.getByRole("tab", { name: "ALL" });
      fireEvent.click(allTab);
      expect(screen.getByText("UKCA Medical Devices Regulations 2002")).toBeInTheDocument();
    });
  });

  describe("<ControlledDocumentsHub />", () => {
    it("renders controlled regulatory documents and download actions", () => {
      render(<ControlledDocumentsHub />);

      expect(screen.getByTestId("controlled-documents-container")).toBeInTheDocument();
      expect(screen.getByText("CONTROLLED TECHNICAL DOSSIERS & IFUS")).toBeInTheDocument();

      // Check key documents
      expect(
        screen.getByText("Master Instructions for Use (IFU) & CSSD Autoclave Protocol")
      ).toBeInTheDocument();
      expect(
        screen.getByText("ASTM A967 Nitric Passivation & Corrosion Resistance Dossier")
      ).toBeInTheDocument();
      expect(
        screen.getByText("EU MDR 2017/745 Summary of Technical Documentation (STED)")
      ).toBeInTheDocument();
      expect(
        screen.getByText("General Surgical Instrumentation Master Product Catalog")
      ).toBeInTheDocument();

      // Check download links
      const downloadLinks = screen.getAllByRole("link", { name: /Download Controlled File/i });
      expect(downloadLinks.length).toBe(6);
    });
  });

  describe("<QualityPage />", () => {
    it("renders complete quality assurance route with header, 6 gates, certificates, and CTA", () => {
      render(<QualityPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Quality Assurance & Six-Gate Manufacturing Integrity/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("SURGICAL METALLURGY & INSPECTION")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Request Laboratory Audit/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /View All Verifiable Certificates/i })).toBeInTheDocument();
    });
  });

  describe("<CertificationsPage />", () => {
    it("renders certifications wall route with header, certificate matrix, and tender CTA", () => {
      render(<CertificationsPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Verifiable Certificate Wall & Regulatory Compliance/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("STATUTORY ACCREDITATION & NOTIFIED BODIES")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Contact Regulatory Affairs/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Request Technical Dossier with RFQ/i })).toBeInTheDocument();
    });
  });
});
