import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { CertificateWall, ControlledDocumentsHub } from "@/features/quality";
import { Award, FileDown } from "lucide-react";

export const certificationsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/certifications",
  head: () =>
    buildSeoMeta({
      title: "Verifiable Certifications Wall — ISO 13485, CE MDR, UKCA & FDA",
      description:
        "Official medical device regulatory certifications for Wrangler Surgical: ISO 13485:2016, EU MDR 2017/745 Class Ir & Is, UKCA Medical Regulations, and US FDA establishment registration.",
      canonical: "https://wranglersurgical.com/certifications",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Quality Assurance", path: "/quality" },
          { name: "Certifications", path: "/certifications" },
        ]),
      ]),
    }),
  component: CertificationsPage,
});

/**
 * Route alias for /quality/certifications per PRD §7.1
 */
export const qualityCertificationsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/quality/certifications",
  loader: () => redirect({ to: "/certifications" }),
});

export function CertificationsPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Quality", href: "/quality" },
          { label: "Certifications Wall" },
        ]}
        eyebrow="STATUTORY ACCREDITATION & NOTIFIED BODIES"
        title="Verifiable Certificate Wall & Regulatory Compliance"
        description="Every certificate below is an audited, active registration issued by recognized European Notified Bodies, the US FDA, and the UK Approved Body. Download official audit documentation and Declarations of Conformity directly."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              TÜV SÜD · BSI · SGS AUDITED
            </span>
            <span className="text-[var(--color-steel-300)]">
              EU MDR 2017/745 CLASS Ir & Is
            </span>
            <span className="text-[var(--color-steel-300)]">
              US FDA FEI #3004819204
            </span>
            <span className="text-[var(--color-steel-400)]">
              UKCA 682014 APPROVED
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-20">
        {/* Certificate Wall Matrix */}
        <section aria-labelledby="all-certificates-heading">
          <CertificateWall />
        </section>

        {/* Controlled Documents & Declarations */}
        <section id="documents" aria-labelledby="downloadable-files-heading">
          <ControlledDocumentsHub />
        </section>

        {/* Hospital Audit & Tender Call-to-Action */}
        <section aria-labelledby="certifications-cta-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  TENDER AUDIT & COMPLIANCE VERIFICATION
                </span>
                <h3
                  id="certifications-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Need Consular Attestation or Direct Notified Body Verification?
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  Our regulatory affairs team in Lahore supplies Chamber of Commerce attestations, apostilled Declarations of Conformity, and EC REP mandate documentation within 24 hours.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/contact?type=compliance"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <span>Contact Regulatory Affairs</span>
                  </a>
                  <a
                    href="/quote"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileDown className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>Request Technical Dossier with RFQ</span>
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
