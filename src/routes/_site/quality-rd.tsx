import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader, Eyebrow } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { RdCapabilities } from "@/features/rd/RdCapabilities";
import { ContactForm } from "@/features/contact/ContactForm";
import { Cpu } from "lucide-react";

export const rdRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/quality/research-development",
  head: () =>
    buildSeoMeta({
      title: "Surgical Research & Development — Custom Tooling & CAD Prototyping",
      description:
        "Custom surgical instrument design, 3D CAD SolidWorks modeling, rapid wire-EDM prototyping, and bespoke CE MDR pilot batch manufacturing at Wrangler Surgical Works.",
      canonical: "https://wranglersurgical.com/quality/research-development",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Quality Assurance", path: "/quality" },
          { name: "Research & Development", path: "/quality/research-development" },
        ]),
      ]),
    }),
  component: RdPage,
});

/**
 * 301 Permanent Redirect from legacy /rd to /quality/research-development
 */
export const rdLegacyRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/rd",
  loader: () => redirect({ to: "/quality/research-development" }),
});

export function RdPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Quality", href: "/quality" },
          { label: "R&D & Prototyping" },
        ]}
        eyebrow="BESPOKE SURGICAL PATTERNS · RAPID TOOLING"
        title="Surgical Research, Prototyping & Custom Tooling"
        description="From SolidWorks 3D CAD modeling and wire-EDM die cutting to artisan hand-lapping and CE MDR Class I/IIa pilot manufacturing, we partner with surgeons and OEM medical device brands to engineer custom instruments."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Cpu className="w-3.5 h-3.5" />
              RAPID 14-DAY FIRST-ARTICLE TOOLING
            </span>
            <span className="text-[var(--color-steel-300)]">
              SOLIDWORKS & STEP CAD COMPATIBLE
            </span>
            <span className="text-[var(--color-steel-300)]">
              NON-DISCLOSURE AGREEMENT (NDA) PROTECTED
            </span>
            <span className="text-[var(--color-steel-400)]">
              ISO 13485:2016 VALIDATED DESIGN CONTROL
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-20">
        {/* Section 1: R&D Prototyping Capabilities & Pipeline */}
        <section aria-labelledby="rd-pipeline-heading">
          <RdCapabilities />
        </section>

        {/* Section 2: Direct Custom Tooling Inquiry Form */}
        <section id="custom-inquiry" aria-labelledby="custom-tooling-heading" className="pt-4">
          <Reveal variant="up">
            <div className="space-y-8">
              <div className="max-w-2xl space-y-3">
                <Eyebrow index="PROJECT INTAKE" variant="petrol">
                  SUBMIT SPECIFICATION OR CAD MODEL
                </Eyebrow>
                <h2
                  id="custom-tooling-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)]"
                >
                  Initiate a Custom Instrument Tooling Request.
                </h2>
                <p className="text-sm text-[var(--text-muted)] font-light leading-relaxed">
                  Submit your technical drawings, surgeon preferences, or legacy pattern references below. Our design engineering team signs two-way mutual NDAs prior to CAD model reviews.
                </p>
              </div>

              <ContactForm initialInquiryType="r_and_d_custom" />
            </div>
          </Reveal>
        </section>
      </main>
    </div>
  );
}
