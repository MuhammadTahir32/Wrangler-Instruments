import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { SingleUseMdrSection, SolutionsLanesComparison } from "@/features/solutions";
import { Award, CheckCircle2, Package } from "lucide-react";

export const singleUseRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions/single-use",
  head: () =>
    buildSeoMeta({
      title: "SUSI™ Single-Use Surgical Instruments & EU MDR Compliance",
      description:
        "Sterile single-use surgical instruments (SUSI) certified under EU MDR 2017/745 Class Is. Eliminate autoclave reprocessing costs and cross-contamination with gamma-sterilized precision tools.",
      canonical: "https://wranglersurgical.com/solutions/single-use",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Clinical Solutions", path: "/solutions" },
          { name: "Single-Use Instruments (SUSI)", path: "/solutions/single-use" },
        ]),
      ]),
    }),
  component: SingleUsePage,
});

/**
 * 301 Permanent Redirect from legacy /mdr to /solutions/single-use
 * per PRD §4.2 and REDIRECTS-AND-SEO-MAP.md
 */
export const mdrRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/mdr",
  loader: () => redirect({ to: "/solutions/single-use" }),
});

export function SingleUsePage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
          { label: "Single-Use & MDR" },
        ]}
        eyebrow="EU MDR 2017/745 CLASS Is · ISO 11137 STERILE"
        title="SUSI™ Single-Use Surgical Instruments & MDR Compliance"
        description="Eliminate central sterile reprocessing liabilities, prion contamination hazards, and autoclave wear. Precision drop-forged single-use instruments packaged in ISO Class 7 cleanrooms with individual GS1-128 DataMatrix barcodes."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              EU MDR CLASS Is CERTIFIED
            </span>
            <span className="text-[var(--color-steel-300)]">
              ISO 11137 GAMMA STERILIZATION (SAL 10⁻⁶)
            </span>
            <span className="text-[var(--color-steel-300)]">
              GS1-128 UDI TRACEABLE
            </span>
            <span className="text-[var(--color-steel-400)]">
              ZERO AUTOCLAVE REPROCESSING REQUIRED
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-20">
        {/* Section 1: Single-Use Arguments & Cleanroom Protocol */}
        <section aria-labelledby="single-use-benefits-heading">
          <SingleUseMdrSection />
        </section>

        {/* Section 2: Manufacturing Lanes Comparison Matrix */}
        <section aria-labelledby="comparison-matrix-heading">
          <SolutionsLanesComparison />
        </section>

        {/* Section 3: Hospital Sample Pack & Quotation CTA */}
        <section aria-labelledby="sample-pack-cta-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  CLINICAL EVALUATION FOR SURGICAL DIRECTORS
                </span>
                <h3
                  id="sample-pack-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Request a Sterile SUSI™ Hospital Evaluation Pack.
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  We supply complimentary sample sets of our most frequently requested single-use instruments (Metzenbaum scissors, Adson forceps, Crile hemostats) in retail-ready Tyvek pouches for NHS and international clinical trials.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/quote"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <Package className="w-4 h-4" />
                    <span>Request Sample Pack</span>
                  </a>
                  <a
                    href="/products?grade=Disposable+Single+Use"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>Browse All SUSI SKUs</span>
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
