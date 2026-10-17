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
  SustainabilityPillars,
  CsrNavigationTabs,
} from "@/features/sustainability";
import { ShieldCheck, Leaf, HeartHandshake, FileText } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

export const sustainabilityRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/company/sustainability",
  head: () =>
    buildSeoMeta({
      title: "Sustainability & CSR — Ethical Surgical Manufacturing & ESG Stewardship",
      description:
        "Wrangler Surgical's ESG commitments: 94% alloy recycling circularity, zero liquid discharge chemical effluent treatment, living wage artisan welfare, and zero-tolerance child labour policy in Sialkot, Pakistan.",
      canonical: "https://wranglersurgical.com/company/sustainability",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Sustainability & CSR", path: "/company/sustainability" },
        ]),
      ]),
    }),
  component: SustainabilityPage,
});

/**
 * 301 Permanent Redirect from legacy /sustainability to /company/sustainability
 */
export const legacySustainabilityRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability",
  loader: () => redirect({ to: "/company/sustainability" }),
});

export function SustainabilityPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Company", href: "/about" },
          { label: "Sustainability & CSR" },
        ]}
        eyebrow="ENVIRONMENTAL & SOCIAL GOVERNANCE (ESG)"
        title="Responsible Surgical Manufacturing & Artisan Welfare"
        description="Precision surgical instruments manufactured with environmental stewardship and social accountability. Audited under NHS Labour Standards Assurance Systems (LSAS), ILO child labour conventions, and ISO environmental management."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Leaf className="w-3.5 h-3.5" />
              94.2% ALLOY RECOVERY RATE
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              ZERO LIQUID DISCHARGE (ZLD)
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <HeartHandshake className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              ILO 138/182 CHILD LABOUR BAN
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-24">
        {/* Section 1: Four Environmental Engineering Pillars */}
        <section aria-labelledby="environmental-pillars-heading">
          <SustainabilityPillars />
        </section>

        {/* Section 2: Tabbed CSR Responsibility Initiatives */}
        <section aria-labelledby="csr-initiatives-heading">
          <CsrNavigationTabs />
        </section>

        {/* Section 3: Hospital Tender ESG Compliance Dossier & Audit Callout */}
        <section aria-labelledby="tender-compliance-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  PUBLIC HEALTHCARE TENDER ASSURANCE
                </span>
                <h3
                  id="tender-compliance-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Require Verifiable ESG & Labour Audits for Your Procurement Dossier?
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  Our compliance team provides third-party audit reports (SEDEX SMETA, PESSI social insurance records, and ZLD wastewater laboratory tests) to support hospital consortium tenders worldwide.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Request ESG Audit Dossier</span>
                  </a>
                  <a
                    href="/quality/certifications"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <span>View Regulatory Certificates</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
    </div>
  );
}
