import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildOrganizationJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import {
  QaProcessProtocol,
  CertificateWall,
  ControlledDocumentsHub,
} from "@/features/quality";
import { Award, FileText } from "lucide-react";

export const qualityRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/quality",
  head: () =>
    buildSeoMeta({
      title: "Quality Assurance & Metallurgy Inspection — Sialkot Surgical Works",
      description:
        "Comprehensive 6-gate surgical instrument quality inspection protocol: German AISI 420 spectrography, ±0.05 mm box-lock tolerance, ASTM A967 nitric passivation, and ISO 13485:2016 compliance.",
      canonical: "https://wranglersurgical.com/quality",
      jsonLd: buildCombinedJsonLd([
        buildOrganizationJsonLd(),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Quality Assurance", path: "/quality" },
        ]),
      ]),
    }),
  component: QualityPage,
});

export function QualityPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Quality Assurance" },
        ]}
        eyebrow="SURGICAL METALLURGY & INSPECTION"
        title="Quality Assurance & Six-Gate Manufacturing Integrity"
        description="Every surgical instrument that leaves our Sialkot forge floor passes through six mandatory inspection gates. From German AISI 420 spectrography to ASTM A967 chemical passivation, we guarantee surgical reliability without compromise."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              ISO 13485:2016 CERTIFIED
            </span>
            <span className="text-[var(--color-steel-300)]">
              ASTM A967 NITRIC PASSIVATION
            </span>
            <span className="text-[var(--color-steel-300)]">
              ±0.05 MM BOX-LOCK TOLERANCE
            </span>
            <span className="text-[var(--color-steel-400)]">
              100% OPTICAL COMPARATOR VERIFIED
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-20">
        {/* Section 1: 6-Gate Inspection Pipeline */}
        <section aria-labelledby="qa-gates-heading">
          <QaProcessProtocol />
        </section>

        {/* Section 2: Verifiable Certificates Wall */}
        <section id="certifications" aria-labelledby="certificates-heading">
          <CertificateWall />
        </section>

        {/* Section 3: Controlled Documents Hub */}
        <section id="documents" aria-labelledby="documents-heading">
          <ControlledDocumentsHub />
        </section>

        {/* Section 4: Factory Audit Inquiry CTA */}
        <section aria-labelledby="qa-cta-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  AUDIT READINESS & REGULATORY INQUIRIES
                </span>
                <h3
                  id="qa-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Request Batch Inspection Logs or Audit Our Sialkot Labs.
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  We supply full metallurgical mill test certificates (MTR), copper sulfate test sheets, and bioburden validation data for hospital tender dossiers and notified body audits.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/contact?type=audit"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <span>Request Laboratory Audit</span>
                  </a>
                  <a
                    href="/certifications"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileText className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>View All Verifiable Certificates</span>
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
