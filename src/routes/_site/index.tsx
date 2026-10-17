import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildWebSiteJsonLd,
  buildOrganizationJsonLd,
} from "@/lib/seo";
import {
  HeroSection,
  RangeSection,
  CraftSection,
  ComplianceSection,
  SolutionsSection,
  ExportSection,
  OemSection,
  ResourcesSection,
  RfqBandSection,
} from "@/features/home";

export const homeRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/",
  head: () =>
    buildSeoMeta({
      title: "Precision Surgical Instruments Manufacturer",
      description:
        "Sialkot master-forged medical instruments. Single-use SUSI, reusable surgical sets, and OEM private label solutions compliant with EU MDR 2017/745 and ISO 13485:2016.",
      canonical: "https://wranglersurgical.com",
      jsonLd: buildCombinedJsonLd([
        buildWebSiteJsonLd(),
        buildOrganizationJsonLd(),
      ]),
    }),
  component: HomePage,
});

export function HomePage(): React.JSX.Element {
  return (
    <div className="flex flex-col">
      {/* Frame 01: Hero Viewport */}
      <HeroSection />

      {/* Frame 02: 28 Clinical Categories Typographic Index */}
      <RangeSection />

      {/* Frame 03: Metallurgy Story & Craftsmanship */}
      <CraftSection />

      {/* Frame 04: Verifiable Regulatory Certificates Wall */}
      <ComplianceSection />

      {/* Frame 05: Clinical Solutions Comparison Lanes */}
      <SolutionsSection />

      {/* Frame 06: Global Supply Corridors & World Radar */}
      <ExportSection />

      {/* Frame 06 / Frame 07 Calibrated Engineering Divider */}
      <div
        role="separator"
        aria-label="Frame 06 and Frame 07 Divider"
        className="w-full h-[2px] bg-gradient-to-r from-[var(--color-ink-950)] via-[var(--color-tungsten-500)]/60 to-[var(--color-ink-950)] relative z-20"
      />

      {/* Frame 07: OEM & Private Label Program */}
      <OemSection />

      {/* Frame 08: Technical Guides & Metallurgy Knowledge Base */}
      <ResourcesSection />

      {/* Frame 09: Direct RFQ Intake Conversion Strip */}
      <RfqBandSection />
    </div>
  );
}
