import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TermsPage, termsRoute } from "@/routes/_site/terms";
import { PrivacyPage, privacyRoute } from "@/routes/_site/privacy";
import {
  ShippingReturnsPage,
  shippingReturnsRoute,
  shippingRedirectRoute,
} from "@/routes/_site/shipping-returns";
import { CookiesPage, cookiesRoute } from "@/routes/_site/cookies";

describe("Legal Pages Suite (P4-09)", () => {
  describe("Terms of Supply Page (/terms)", () => {
    it("renders document header, clauses, Incoterms, and metallurgy warranty", () => {
      render(<TermsPage />);

      // Verify Header and Document Metadata
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Terms of Supply & Institutional Procurement/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/REF: WRG-LEG-TOS-2026/i)).toBeInTheDocument();
      expect(screen.getByText(/VERSION: 1.0.4/i)).toBeInTheDocument();

      // Verify Table of Contents & Clauses
      expect(screen.getByText(/8 CLAUSES/i)).toBeInTheDocument();
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Scope, Clinical Intent & Acceptance of Terms/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Quotation Dossiers & Price Validity/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Incoterms 2020 & International Shipping Terms/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Quality Warranty, ASTM F899 Metallurgy & Batch Inspection/i,
        })
      ).toBeInTheDocument();

      // Verify Incoterms definitions
      expect(screen.getByText(/FOB \(Free on Board — Sialkot Airport \/ Karachi Port\):/i)).toBeInTheDocument();
      expect(screen.getByText(/EXW \(Ex Works — Sambrial Factory, Sialkot\):/i)).toBeInTheDocument();

      // Verify Domestic COD terms
      expect(screen.getByText(/PKR 50,000/i)).toBeInTheDocument();

      // Verify ASTM standards
      expect(screen.getByText("ASTM F899")).toBeInTheDocument();
      expect(screen.getByText("ASTM A967")).toBeInTheDocument();
      expect(screen.getByText("5-YEAR WARRANTY")).toBeInTheDocument();

      // Verify Legal Nav switcher links
      expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
      expect(screen.getByRole("link", { name: "Shipping & COD Policy" })).toHaveAttribute(
        "href",
        "/shipping-returns"
      );
      expect(screen.getByRole("link", { name: "Cookie Policy" })).toHaveAttribute("href", "/cookies");
    });

    it("has valid route configuration and SEO metadata", () => {
      expect(termsRoute.options.path).toBe("/terms");
      if (typeof termsRoute.options.head === "function") {
        const seo = termsRoute.options.head({});
        expect(seo.meta.find((m: { title?: string }) => m.title)?.title).toContain("Terms of Supply");
      }
    });
  });

  describe("Privacy Policy Page (/privacy)", () => {
    it("renders data minimization principle, Cloudflare Turnstile, and GDPR/PECA sections", () => {
      render(<PrivacyPage />);

      // Verify Header
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Privacy & Data Protection Policy/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/REF: WRG-LEG-PRV-2026/i)).toBeInTheDocument();

      // Verify Data Minimization pledge
      expect(screen.getByText(/CORE PRIVACY PLEDGE/i)).toBeInTheDocument();
      expect(screen.getByText(/No patient health data \(PHI\) is ever processed/i)).toBeInTheDocument();

      // Verify Turnstile Security
      expect(screen.getByText(/PRIVACY-PRESERVING BOT DETECTION/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Cloudflare Turnstile/i)[0]).toBeInTheDocument();

      // Verify Infrastructure disclosures
      expect(screen.getByText(/DATABASE & CLOUD INFRASTRUCTURE/i)).toBeInTheDocument();
      expect(screen.getByText(/DOMESTIC COURIER INTEGRATION/i)).toBeInTheDocument();

      // Verify Compliance Officer contact
      expect(screen.getByText(/privacy@wranglersurgical.com/i)).toBeInTheDocument();
    });

    it("has valid route configuration and SEO metadata", () => {
      expect(privacyRoute.options.path).toBe("/privacy");
      if (typeof privacyRoute.options.head === "function") {
        const seo = privacyRoute.options.head({});
        expect(seo.meta.find((m: { title?: string }) => m.title)?.title).toContain("Privacy");
      }
    });
  });

  describe("Shipping Logistics & Returns Page (/shipping-returns)", () => {
    it("renders domestic COD rules, Leopards/TCS couriers, PKR 10k free shipping, and medical return rules", () => {
      render(<ShippingReturnsPage />);

      // Verify Header
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Shipping Logistics & Returns Policy/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/REF: WRG-LEG-SHP-2026/i)).toBeInTheDocument();

      // Verify Domestic vs Export lanes
      expect(screen.getByText("DOMESTIC PAKISTAN SUPPLY LANE")).toBeInTheDocument();
      expect(screen.getByText("GLOBAL INSTITUTIONAL EXPORT LANE")).toBeInTheDocument();

      // Verify Courier Network & Free Shipping Threshold
      expect(screen.getByText(/Leopards Courier Service/i)).toBeInTheDocument();
      expect(screen.getByText(/TCS Express/i)).toBeInTheDocument();
      expect(screen.getByText("FREE DOMESTIC SHIPPING THRESHOLD")).toBeInTheDocument();
      expect(
        screen.getByText(/PKR 10,000 or greater/i)
      ).toBeInTheDocument();

      // Verify Air/Sea ports
      expect(screen.getByText(/AIR CARGO \(SIALKOT INTL - SKT\)/i)).toBeInTheDocument();
      expect(screen.getByText(/OCEAN CARGO \(PORT QASIM \/ KARACHI\)/i)).toBeInTheDocument();

      // Verify Medical Return Policy
      expect(screen.getByText("NON-RETURNABLE STERILE ITEMS")).toBeInTheDocument();
      expect(
        screen.getByText(/breached, opened, punctured, or compromised sterile Tyvek peel pouches/i)
      ).toBeInTheDocument();
    });

    it("has valid route configuration and alias redirect", () => {
      expect(shippingReturnsRoute.options.path).toBe("/shipping-returns");
      expect(shippingRedirectRoute.options.path).toBe("/shipping");
    });
  });

  describe("Cookie & Web Analytics Policy Page (/cookies)", () => {
    it("renders cookie disclosures table, local storage uses, and privacy-first analytics", () => {
      render(<CookiesPage />);

      // Verify Header
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Cookie & Web Analytics Policy/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/REF: WRG-LEG-CKI-2026/i)).toBeInTheDocument();

      // Verify Cookie Inventory Table
      expect(screen.getByText("sb-access-token")).toBeInTheDocument();
      expect(screen.getByText("sb-refresh-token")).toBeInTheDocument();
      expect(screen.getByText("wrg_theme")).toBeInTheDocument();
      expect(screen.getAllByText("Strictly Necessary").length).toBeGreaterThanOrEqual(2);

      // Verify Turnstile security
      expect(screen.getByText("CLOUDFLARE BOT VERIFICATION TOKENS")).toBeInTheDocument();

      // Verify localStorage disclosures
      expect(screen.getByText("wrangler_basket")).toBeInTheDocument();
      expect(screen.getByText("wrangler_recent_searches")).toBeInTheDocument();

      // Verify Privacy-First Analytics
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Privacy-First Analytics \(Zero Tracking Cookies\)/i,
        })
      ).toBeInTheDocument();
    });

    it("has valid route configuration and SEO metadata", () => {
      expect(cookiesRoute.options.path).toBe("/cookies");
      if (typeof cookiesRoute.options.head === "function") {
        const seo = cookiesRoute.options.head({});
        expect(seo.meta.find((m: { title?: string }) => m.title)?.title).toContain("Cookie");
      }
    });
  });
});
