import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ComplianceSection, VERIFIABLE_CERTIFICATES } from "@/features/home/ComplianceSection";
import { CertTag } from "@/components/patterns/CertTag";

describe("<ComplianceSection /> & Evidence Tag Flip Suite (P8-03)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Compliance Section Rendering & Front Face", () => {
    it("renders section header and all 6 verifiable regulatory certificates", () => {
      render(<ComplianceSection />);

      expect(
        screen.getByRole("heading", { level: 2, name: /Audited Quality, Documented by Law/i })
      ).toBeInTheDocument();

      expect(screen.getByText(/VERIFIABLE REGULATORY REGISTRATIONS/i)).toBeInTheDocument();

      // All 6 certificates are present
      expect(VERIFIABLE_CERTIFICATES.length).toBe(6);
      expect(screen.getByText("ISO 13485:2016 Medical Quality")).toBeInTheDocument();
      expect(screen.getByText("CE MDR (EU 2017/745) Class Ir / Is")).toBeInTheDocument();
      expect(screen.getByText("UKCA Medical Devices Regulations 2002")).toBeInTheDocument();
      expect(screen.getByText("US FDA Establishment Registration")).toBeInTheDocument();
      expect(screen.getByText("ISO 14001:2015 Environmental Management")).toBeInTheDocument();
      expect(screen.getByText("EC REP European Authorized Representative")).toBeInTheDocument();

      // Issuing bodies
      expect(screen.getByText("TÜV SÜD Product Service")).toBeInTheDocument();
      expect(screen.getByText("BSI Notified Body (2797)")).toBeInTheDocument();
      expect(screen.getByText("SGS United Kingdom (0120)")).toBeInTheDocument();
    });

    it("renders active validity status pills and direct PDF verification links", () => {
      render(<ComplianceSection />);

      expect(screen.getByText(/Active · Valid to 2027-11/i)).toBeInTheDocument();
      expect(screen.getByText(/Active · Valid to 2028-05/i)).toBeInTheDocument();

      const pdfLinks = screen.getAllByRole("link", { name: /PDF/i });
      expect(pdfLinks.length).toBeGreaterThanOrEqual(6);
      expect(pdfLinks[0]).toHaveAttribute("target", "_blank");
      expect(pdfLinks[0]).toHaveAttribute("rel", "noopener noreferrer");
    });
  });

  describe("3D Flip / Expand Tag Interaction", () => {
    it("flips certificate card on click to reveal audited scope and device classes", () => {
      render(<ComplianceSection />);

      const isoCard = screen.getByRole("button", {
        name: /ISO 13485:2016 Medical Quality regulatory certificate card/i,
      });
      expect(isoCard).toHaveAttribute("aria-expanded", "false");

      // Click card to flip
      act(() => {
        fireEvent.click(isoCard);
      });

      expect(isoCard).toHaveAttribute("aria-expanded", "true");
      expect(screen.getAllByText(/AUDITED SCOPE SUMMARY/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/drop forging, precision machining, nitric passivation/i)).toBeInTheDocument();
      expect(screen.getAllByText("Class Ir").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Class Is").length).toBeGreaterThan(0);

      // Click again to flip back
      act(() => {
        fireEvent.click(isoCard);
      });
      expect(isoCard).toHaveAttribute("aria-expanded", "false");
    });

    it("supports accessible keyboard flip toggle via Enter and Space keys", () => {
      render(<ComplianceSection />);

      const mdrCard = screen.getByRole("button", {
        name: /CE MDR \(EU 2017\/745\) Class Ir \/ Is regulatory certificate card/i,
      });
      expect(mdrCard).toHaveAttribute("aria-expanded", "false");

      // Press Enter to flip
      act(() => {
        fireEvent.keyDown(mdrCard, { key: "Enter" });
      });
      expect(mdrCard).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByText(/reusable surgical instruments including scissors/i)).toBeInTheDocument();

      // Press Space to flip back
      act(() => {
        fireEvent.keyDown(mdrCard, { key: " " });
      });
      expect(mdrCard).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("Reduced-Motion Conformance", () => {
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

    it("renders accessible non-3D card layout and toggles scope view cleanly", () => {
      render(<ComplianceSection />);

      const fdaCard = screen.getByRole("article", {
        name: /US FDA Establishment Registration regulatory certificate card/i,
      });
      expect(fdaCard).toHaveAttribute("aria-expanded", "false");

      // Scope Details button is available
      const scopeBtn = screen.getAllByRole("button", { name: /Scope Details/i })[3]!;
      act(() => {
        fireEvent.click(scopeBtn);
      });

      expect(fdaCard).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByText(/Foreign Manufacturer Establishment Registration/i)).toBeInTheDocument();

      // Flip back button
      const backBtn = screen.getByRole("button", { name: /Back/i });
      act(() => {
        fireEvent.click(backBtn);
      });
      expect(fdaCard).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("<CertTag /> Isolated States (Loading & Renewal)", () => {
    it("renders loading skeleton state with aria-busy", () => {
      render(
        <CertTag
          name="ISO 13485"
          authority="TÜV SÜD"
          certificateNumber="MD-123"
          state="loading"
        />
      );

      const skeleton = screen.getByLabelText(/Loading regulatory certificate/i);
      expect(skeleton).toHaveAttribute("aria-busy", "true");
    });

    it("renders renewal status pill when status is renewal", () => {
      render(
        <CertTag
          name="ISO 13485"
          authority="TÜV SÜD"
          certificateNumber="MD-123"
          status="renewal"
        />
      );

      expect(screen.getByText(/Audit Renewal in Progress/i)).toBeInTheDocument();
    });
  });
});
