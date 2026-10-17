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
import {
  OemProcessTimeline,
  OemCapabilitiesGrid,
  OemMoqTable,
  OemArtworkIntake,
} from "@/features/oem";
import { Award, Box, FileSpreadsheet, Sparkles } from "lucide-react";

export const privateLabelRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/private-label",
  head: () =>
    buildSeoMeta({
      title: "Private Label & OEM Surgical Manufacturing — Custom Laser Etching & Cleanroom Packaging",
      description:
        "Contract surgical instrument manufacturing in Sialkot, Pakistan. Turnkey private label programs from 50 units: MOPA fiber laser etching, custom die sinking, ISO Class 7 Tyvek pouching, and GS1 UDI compliance.",
      canonical: "https://wranglersurgical.com/private-label",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Private Label & OEM", path: "/private-label" },
        ]),
      ]),
    }),
  component: PrivateLabelPage,
});

/**
 * Route alias redirect from /solutions/private-label to /private-label
 */
export const solutionsPrivateLabelRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions/private-label",
  loader: () => redirect({ to: "/private-label" }),
});

export function PrivateLabelPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
          { label: "Private Label & OEM" },
        ]}
        eyebrow="CUSTOM BRANDING & CONTRACT FORGING"
        title="Private Label & OEM Surgical Instrument Manufacturing"
        description="Empower your surgical brand with factory-direct drop forging from Sialkot, Pakistan. Turnkey OEM solutions with permanent MOPA laser etching, custom anatomical tool dies, ISO Class 7 sterile pouching, and international GS1 UDI serialization."
        actions={
          <a
            href="#oem-intake"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono uppercase tracking-wider font-semibold rounded-sm transition-colors shadow-sm focus-visible"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
            <span>Initiate OEM Intake</span>
          </a>
        }
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              MOQ: 50 UNITS PER SKU
            </span>
            <span className="text-[var(--color-steel-300)]">
              ISO 13485:2016 & CE MDR 2017/745
            </span>
            <span className="text-[var(--color-steel-300)]">
              GS1-128 & 2D DATAMATRIX UDI
            </span>
            <span className="text-[var(--color-steel-400)]">
              BONDED SIALKOT EXPORT DOCK
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-24">
        {/* Section 1: 5-Stage OEM Manufacturing Pipeline */}
        <section aria-labelledby="oem-pipeline-heading">
          <OemProcessTimeline />
        </section>

        {/* Section 2: Technical Capabilities & Tooling Matrix */}
        <section aria-labelledby="oem-capabilities-heading">
          <OemCapabilitiesGrid />
        </section>

        {/* Section 3: MOQ Guidance & Volume Tiers */}
        <section aria-labelledby="oem-moq-heading">
          <OemMoqTable />
        </section>

        {/* Section 4: Artwork & Technical Intake Intake Form */}
        <section id="oem-intake" aria-labelledby="oem-intake-heading" className="scroll-mt-24">
          <OemArtworkIntake />
        </section>

        {/* Section 5: Global Logistics & RFQ Conversion Strip */}
        <section aria-labelledby="oem-cta-heading" className="pt-4">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  HOSPITAL TENDERS & DISTRIBUTOR PRIVATE LABEL
                </span>
                <h3
                  id="oem-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Need a Complete 500-Piece Custom Set or Container Consignment?
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  Our commercial engineering desk prepares formal proforma invoices, Incoterms 2020 freight calculations, and consular origin certificates for healthcare authorities worldwide.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/quote"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Build Quote Dossier (RFQ)</span>
                  </a>
                  <a
                    href="/solutions"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <Box className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>Explore All Solutions Lanes</span>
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
