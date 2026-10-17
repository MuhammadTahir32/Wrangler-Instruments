import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { OemProcessTimeline, OemCapabilitiesGrid, OemMoqTable } from "@/features/oem";
import { Globe, Plane, Ship, ShieldCheck, FileSpreadsheet, ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

export const exportLogisticsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/export-logistics",
  head: () =>
    buildSeoMeta({
      title: "OEM & Global Export Logistics — Air & Ocean Freight from Sialkot",
      description:
        "Worldwide surgical instrument export corridors from Sialkot and Lahore. Direct air freight to Heathrow, Frankfurt, and JFK, bonded consular export origin documents, and turnkey private label OEM programs.",
      canonical: "https://wranglersurgical.com/export-logistics",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Export Logistics", path: "/export-logistics" },
        ]),
      ]),
    }),
  component: ExportLogisticsPage,
});

export const solutionsExportLogisticsRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions/export-logistics",
  loader: () => redirect({ to: "/export-logistics" }),
});

export const solutionsContractForgingRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions/contract-forging",
  loader: () => redirect({ to: "/export-logistics" }),
});

export const oemExportLogisticsRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/oem-export-logistics",
  loader: () => redirect({ to: "/export-logistics" }),
});

const GLOBAL_CORRIDORS = [
  {
    region: "United Kingdom & NHS Procurement",
    airport: "London Heathrow (LHR) / Manchester (MAN)",
    transit: "3–5 Days Air Freight",
    compliance: "UKCA & MHRA Declaration",
    incoterm: "CIF London / DDP",
  },
  {
    region: "European Union & EEA",
    airport: "Frankfurt (FRA) / Amsterdam (AMS)",
    transit: "4–6 Days Air Transit",
    compliance: "CE MDR 2017/745 Ir/Is",
    incoterm: "CIF Frankfurt / FOB Karachi",
  },
  {
    region: "North America (USA & Canada)",
    airport: "New York (JFK) / Chicago (ORD)",
    transit: "5–7 Days Door-to-Door",
    compliance: "US FDA Establishment Listed",
    incoterm: "FOB Karachi / CIF New York",
  },
  {
    region: "Middle East & GCC Countries",
    airport: "Dubai (DXB) / Riyadh (RUH)",
    transit: "2–4 Days Direct Flight",
    compliance: "SFDA / MOH Registered",
    incoterm: "CIF Dubai / C&F",
  },
];

export function ExportLogisticsPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
          { label: "OEM & Export Logistics" },
        ]}
        eyebrow="GLOBAL HEALTHCARE SUPPLY CORRIDORS"
        title="OEM Contract Manufacturing & Worldwide Export Logistics"
        description="Connecting Sialkot's surgical drop-forge hub with 42 healthcare markets worldwide. Dedicated bonded air freight corridors, ocean container consignments, consular legalization, and turnkey private-label manufacturing."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/private-label"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
              <span>Configure Private Label Program</span>
            </a>
            <a
              href="/quote"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
              <span>Request Proforma Export Quote</span>
            </a>
          </div>
        }
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Globe className="w-3.5 h-3.5" />
              42 EXPORT DESTINATIONS
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <Plane className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              SIALKOT (SKT) & LAHORE (LHE) AIR CARGO
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <Ship className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              PORT QASIM (KHI) OCEAN FREIGHT
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              INCOTERMS 2020 COMPLIANT
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-24">
        {/* Section 1: Air & Sea Freight Corridors */}
        <section aria-labelledby="corridors-heading" className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
              SCHEDULED FLIGHT & MARITIME LANES
            </div>
            <h2 id="corridors-heading" className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Primary International Freight Corridors.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
              Consignments are inspected, cleared through Sialkot dry port customs, and dispatched with temperature-controlled air waybills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GLOBAL_CORRIDORS.map((corridor, idx) => (
              <Reveal key={corridor.region} variant="up" delay={0.05 * idx}>
                <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                      {corridor.region}
                    </h3>
                    <span className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                      {corridor.transit}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span className="text-[var(--text-muted)]">Entry Gateway:</span>
                      <span className="font-semibold text-[var(--text-primary)]">{corridor.airport}</span>
                    </div>
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span className="text-[var(--text-muted)]">Regulatory Clearance:</span>
                      <span className="text-emerald-700 font-semibold">{corridor.compliance}</span>
                    </div>
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span className="text-[var(--text-muted)]">Standard Incoterm:</span>
                      <span className="font-semibold">{corridor.incoterm}</span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section 2: Turnkey 5-Stage OEM Pipeline */}
        <section aria-labelledby="oem-pipeline-heading">
          <OemProcessTimeline />
        </section>

        {/* Section 3: Technical Capabilities Grid */}
        <section aria-labelledby="oem-capabilities-heading">
          <OemCapabilitiesGrid />
        </section>

        {/* Section 4: Minimum Order Quantities Table */}
        <section aria-labelledby="oem-moq-heading">
          <OemMoqTable />
        </section>

        {/* Section 5: Wholesale & Domestic COD Cross-Links */}
        <section aria-labelledby="cross-links-heading">
          <div className="p-8 sm:p-10 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-mono text-[var(--color-tungsten-400)] uppercase font-semibold">
                DUAL SUPPLY LANES
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-heading">
                Looking for Pakistani Domestic Delivery Instead?
              </h3>
              <p className="text-xs sm:text-sm text-[var(--color-steel-300)] leading-relaxed">
                If you are a hospital, surgical theater, or clinic in Pakistan, our domestic Cash on Delivery (COD) service delivers in 24–48 hours via Leopards and TCS with zero advance payment up to PKR 50,000.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="/domestic-cod"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase font-semibold transition-colors focus-visible"
              >
                <span>Domestic COD Order Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/shipping-returns"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase font-semibold transition-colors focus-visible"
              >
                <span>View Full Shipping Terms</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
