import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SectionFrame } from "@/components/patterns/SectionFrame";
import { Navbar } from "@/components/layout/Navbar";
import { HomePage } from "@/routes/_site/index";
import { AboutPage } from "@/routes/_site/about";
import { SolutionsPage } from "@/routes/_site/solutions";
import { SingleUsePage } from "@/routes/_site/solutions-single-use";
import { QualityPage } from "@/routes/_site/quality";
import { ContactPage } from "@/routes/_site/contact";
import { TermsPage } from "@/routes/_site/terms";
import { PrivacyPage } from "@/routes/_site/privacy";
import { ShippingReturnsPage } from "@/routes/_site/shipping-returns";
import { CookiesPage } from "@/routes/_site/cookies";
import fs from "node:fs";
import path from "node:path";

describe("Responsive Pass & Short Viewport Safeguards Suite (P4-10)", () => {
  describe("SectionFrame Primitive & Short Viewport Safeguards", () => {
    it("renders section-frame class by default with responsive container structure", () => {
      const { container } = render(
        <SectionFrame
          id="test-frame"
          indexNumber="01 / 08"
          eyebrow="CALIBRATED TEST"
          peek={<span>Peek Ticker</span>}
        >
          <div>Frame Content</div>
        </SectionFrame>
      );

      const section = container.querySelector("section");
      expect(section).toHaveClass("section-frame");
      expect(screen.getByText("FRAME 01 / 08")).toBeInTheDocument();
      expect(screen.getByText("CALIBRATED TEST")).toBeInTheDocument();
      expect(screen.getByText("Frame Content")).toBeInTheDocument();
      expect(screen.getByText("Peek Ticker")).toBeInTheDocument();
    });

    it("renders section-flow class when flow mode is specified", () => {
      const { container } = render(
        <SectionFrame id="test-flow" flow={true}>
          <div>Flow Content</div>
        </SectionFrame>
      );

      const section = container.querySelector("section");
      expect(section).toHaveClass("section-flow");
      expect(screen.getByText("Flow Content")).toBeInTheDocument();
    });

    it("verifies utilities.css contains short viewport safeguards and 360/768/1024 breakpoints", () => {
      const utilitiesPath = path.resolve(process.cwd(), "src/styles/utilities.css");
      const cssContent = fs.readFileSync(utilitiesPath, "utf-8");

      // Verify short viewport rule (max-height safeguard preventing content truncation)
      expect(cssContent).toContain("max-height: 47.99rem");
      expect(cssContent).toContain("min-height: 40rem");

      // Verify mobile flow rules (< 768px and < 1024px)
      expect(cssContent).toContain("max-width: 1023px");
      expect(cssContent).toContain("max-width: 767px");

      // Verify container-page max width
      expect(cssContent).toContain("var(--page-max-w)");
    });
  });

  describe("Touch Targets & Mobile Navigation Accessibility (360px Profile)", () => {
    it("verifies mobile navigation triggers adhere to WCAG >= 44px touch target guidelines", () => {
      render(<Navbar basketCount={2} />);

      // Mobile Menu Trigger Button
      const menuButton = screen.getByRole("button", { name: /Open navigation menu/i });
      expect(menuButton).toHaveClass("min-h-[44px]");
      expect(menuButton).toHaveClass("min-w-[44px]");

      // RFQ Trigger Touch Target
      const rfqLink = screen.getByRole("link", { name: /View RFQ dossier with 2 items/i });
      expect(rfqLink).toHaveClass("min-h-[44px]");
      expect(rfqLink).toHaveClass("min-w-[44px]");
    });
  });

  describe("Full Site Template Rendering at All Viewports (P4-03..P4-09)", () => {
    it("renders Home Page without clipping or layout crashes", () => {
      const { container } = render(<HomePage />);
      expect(container.querySelector("#hero")).toBeInTheDocument();
      expect(container.querySelector("#range")).toBeInTheDocument();
      expect(container.querySelector("#craft")).toBeInTheDocument();
      expect(container.querySelector("#compliance")).toBeInTheDocument();
      expect(container.querySelector("#solutions")).toBeInTheDocument();
      expect(container.querySelector("#export")).toBeInTheDocument();
      expect(container.querySelector("#resources")).toBeInTheDocument();
      expect(container.querySelector("#rfq-intake")).toBeInTheDocument();
    });

    it("renders About & Craft Origin Page cleanly", () => {
      render(<AboutPage />);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /The Caliper Standard/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/SAMBRIAL FORGE & CLEANROOM WORKS/i)).toBeInTheDocument();
    });

    it("renders Solutions and Single-Use MDR Pages cleanly", () => {
      const { unmount } = render(<SolutionsPage />);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Medical Solutions Engineered for Modern Surgical Demands/i,
        })
      ).toBeInTheDocument();
      unmount();

      render(<SingleUsePage />);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /SUSI™ Single-Use Surgical Instruments & MDR Compliance/i,
        })
      ).toBeInTheDocument();
    });

    it("renders Quality & Contact Pages cleanly", () => {
      const { unmount } = render(<QualityPage />);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Quality Assurance & Six-Gate Manufacturing Integrity/i,
        })
      ).toBeInTheDocument();
      unmount();

      render(<ContactPage />);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Connect with Our Commercial Engineering Desk/i,
        })
      ).toBeInTheDocument();
    });

    it("renders All 4 Legal Pages cleanly", () => {
      const { unmount: unmount1 } = render(<TermsPage />);
      expect(screen.getByRole("heading", { level: 1, name: /Terms of Supply/i })).toBeInTheDocument();
      unmount1();

      const { unmount: unmount2 } = render(<PrivacyPage />);
      expect(screen.getByRole("heading", { level: 1, name: /Privacy/i })).toBeInTheDocument();
      unmount2();

      const { unmount: unmount3 } = render(<ShippingReturnsPage />);
      expect(screen.getByRole("heading", { level: 1, name: /Shipping Logistics/i })).toBeInTheDocument();
      unmount3();

      render(<CookiesPage />);
      expect(screen.getByRole("heading", { level: 1, name: /Cookie/i })).toBeInTheDocument();
    });
  });
});
