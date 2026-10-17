import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { SolutionsOverview, SolutionsLanesComparison } from "@/features/solutions";
import { Award, FileText, PackageCheck } from "lucide-react";

export const solutionsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions",
  head: () =>
    buildSeoMeta({
      title: "Surgical Manufacturing Solutions — Reusable, Single-Use & OEM",
      description:
        "Comprehensive surgical instrument manufacturing solutions by Wrangler Surgical: Triple-Forged reusable, SUSI single-use sterile, Cantabra electrosurgery, and private-label contract forging.",
      canonical: "https://wranglersurgical.com/solutions",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Clinical Solutions", path: "/solutions" },
        ]),
      ]),
    }),
  component: SolutionsPage,
});

export function SolutionsPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions" },
        ]}
        eyebrow="MANUFACTURING DISCIPLINES"
        title="Medical Solutions Engineered for Modern Surgical Demands"
        description="Whether equipping central sterile hospital departments with durable German AISI 420 instruments or eliminating CSSD decontamination overheads with sterile SUSI packs, we manufacture instruments calibrated to your exact clinical workflow."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              4 DEDICATED PRODUCTION CELLS
            </span>
            <span className="text-[var(--color-steel-300)]">
              REUSABLE · SINGLE-USE (SUSI) · ELECTROSURGICAL · OEM
            </span>
            <span className="text-[var(--color-steel-400)]">
              ISO 13485:2016 & EU MDR 2017/745 COMPLIANT
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-20">
        {/* Section 1: 4 Core Solution Pillars */}
        <section aria-labelledby="solutions-overview-heading">
          <SolutionsOverview />
        </section>

        {/* Section 2: Procurement Lanes Matrix */}
        <section aria-labelledby="lanes-comparison-heading">
          <SolutionsLanesComparison />
        </section>

        {/* Section 3: Institutional Procurement & Sample Pack CTA */}
        <section aria-labelledby="solutions-cta-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  HOSPITAL TENDERS & DISTRIBUTOR SUPPLY
                </span>
                <h3
                  id="solutions-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Configure a Custom Instrument Set or Request Evaluation Samples.
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  Our biomedical engineering team works directly with clinical department heads to build standardized operating theatre trays, outpatient packs, and custom laser-engraved sets.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/quote"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <PackageCheck className="w-4 h-4" />
                    <span>Build Quote Dossier</span>
                  </a>
                  <a
                    href="/solutions/single-use"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileText className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>View Single-Use (MDR) Specifications</span>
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
