import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import {
  EthicalManufacturingSection,
  ChildLabourPolicySection,
  HealthAwarenessSection,
} from "@/features/sustainability";
import { HeartHandshake, ShieldAlert, Heart } from "lucide-react";

/**
 * 1. Ethical Manufacturing Route
 */
export const ethicalManufacturingRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/company/responsibility/ethical-manufacturing",
  head: () =>
    buildSeoMeta({
      title: "Ethical Manufacturing & Living Wage Guarantees — Wrangler Surgical",
      description:
        "Artisan welfare standards in Sambrial, Sialkot: living wages 38% above statutory minimum, HEPA-filtered grinding ventilation, and PESSI/EOBI retirement social security.",
      canonical: "https://wranglersurgical.com/company/responsibility/ethical-manufacturing",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Sustainability", path: "/company/sustainability" },
          { name: "Ethical Manufacturing", path: "/company/responsibility/ethical-manufacturing" },
        ]),
      ]),
    }),
  component: EthicalManufacturingPage,
});

export const legacyEthicalManufacturingRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/ethical-manufacturing",
  loader: () => redirect({ to: "/company/responsibility/ethical-manufacturing" }),
});

export function EthicalManufacturingPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Sustainability", href: "/company/sustainability" },
          { label: "Ethical Manufacturing" },
        ]}
        eyebrow="CSR PILLAR 01: LABOUR STANDARDS"
        title="Ethical Manufacturing & Artisan Welfare"
        description="Fair wages, workplace occupational safety, HEPA dust extraction, and social security pensions for all craftsmen at our Sialkot manufacturing facilities."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <HeartHandshake className="w-3.5 h-3.5" />
              LIVING WAGE BENCHMARK: +38%
            </span>
            <span className="text-[var(--color-steel-300)]">
              SEDEX SMETA 4-PILLAR AUDIT READY
            </span>
          </div>
        }
      />
      <main id="main-content" className="container-page py-12 md:py-20">
        <EthicalManufacturingSection />
      </main>
    </div>
  );
}

/**
 * 2. Child Labour Policy Route
 */
export const childLabourPolicyRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/company/responsibility/child-labour-policy",
  head: () =>
    buildSeoMeta({
      title: "Zero-Tolerance Child Labour Policy — Wrangler Surgical",
      description:
        "Enforcing ILO Conventions 138 & 182 in surgical instrument drop-forging. NADRA biometric smart card age authentication and full educational trust sponsorships.",
      canonical: "https://wranglersurgical.com/company/responsibility/child-labour-policy",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Sustainability", path: "/company/sustainability" },
          { name: "Child Labour Policy", path: "/company/responsibility/child-labour-policy" },
        ]),
      ]),
    }),
  component: ChildLabourPolicyPage,
});

export const legacyChildLabourRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/child-labour-csr",
  loader: () => redirect({ to: "/company/responsibility/child-labour-policy" }),
});

export function ChildLabourPolicyPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Sustainability", href: "/company/sustainability" },
          { label: "Child Labour Policy" },
        ]}
        eyebrow="CSR PILLAR 02: LABOUR STANDARDS"
        title="Zero-Tolerance Child Labour Policy"
        description="Legally binding zero tolerance for child labour across all forging, filing, and finishing units. Biometric NADRA smart card verification and secondary school tuition sponsorships."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <ShieldAlert className="w-3.5 h-3.5" />
              ILO 138 & 182 COMPLIANT
            </span>
            <span className="text-[var(--color-steel-300)]">
              SCCI CHILD LABOUR ACTION PROGRAM
            </span>
          </div>
        }
      />
      <main id="main-content" className="container-page py-12 md:py-20">
        <ChildLabourPolicySection />
      </main>
    </div>
  );
}

/**
 * 3. Breast Cancer Awareness & Clinical Outreach Route
 */
export const breastCancerAwarenessRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/company/responsibility/breast-cancer-awareness",
  head: () =>
    buildSeoMeta({
      title: "Breast Cancer Screening & Clinical Instrument Donations — Wrangler Surgical",
      description:
        "Annual mobile mammography screening clinics in Sialkot district and specialized surgical biopsy tool donations to regional cancer hospitals in Pakistan.",
      canonical: "https://wranglersurgical.com/company/responsibility/breast-cancer-awareness",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Sustainability", path: "/company/sustainability" },
          { name: "Breast Cancer Awareness", path: "/company/responsibility/breast-cancer-awareness" },
        ]),
      ]),
    }),
  component: BreastCancerAwarenessPage,
});

export const legacyBreastCancerRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/breast-cancer-awareness",
  loader: () => redirect({ to: "/company/responsibility/breast-cancer-awareness" }),
});

export function BreastCancerAwarenessPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Sustainability", href: "/company/sustainability" },
          { label: "Cancer Awareness & Outreach" },
        ]}
        eyebrow="CSR PILLAR 03: COMMUNITY HEALTHCARE"
        title="Breast Cancer Awareness & Clinical Tool Donations"
        description="Providing free mobile mammography exams to women in industrial Sialkot and donating specialized surgical oncology sets to public and charitable cancer hospitals."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
              <Heart className="w-3.5 h-3.5 fill-rose-400" />
              OVER 1,200 WOMEN SCREENED
            </span>
            <span className="text-[var(--color-steel-300)]">
              SHAUKAT KHANUM CANCER MEMORIAL PARTNER
            </span>
          </div>
        }
      />
      <main id="main-content" className="container-page py-12 md:py-20">
        <HealthAwarenessSection />
      </main>
    </div>
  );
}
