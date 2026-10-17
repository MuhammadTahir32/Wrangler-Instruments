import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildOrganizationJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader, Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { MilestoneRuler, CompanyValues, OperatingLocations } from "@/features/about";
import { Award, FileText, Hammer, Sparkles } from "lucide-react";

export const aboutRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/about",
  head: () =>
    buildSeoMeta({
      title: "Craft & Origin — Sialkot Surgical Heritage Since 2007",
      description:
        "Discover Wrangler Surgical Instruments' manufacturing heritage in Sialkot, Pakistan. Drop-forged German AISI 420 stainless steel, verified ISO 13485:2016 quality, and direct global hospital supply.",
      canonical: "https://wranglersurgical.com/about",
      jsonLd: buildCombinedJsonLd([
        buildOrganizationJsonLd(),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ]),
      ]),
    }),
  component: AboutPage,
});

export function AboutPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Landmark Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Craft & Origin" },
        ]}
        eyebrow="EST. 2007 • SIALKOT, PAKISTAN"
        title="The Caliper Standard: From Sialkot Forge to Operating Theatres Worldwide"
        description="For nearly two decades, Wrangler Surgical has shaped surgical stainless steel with uncompromising discipline. Combining the multi-generational metallurgical heritage of Sialkot with European regulatory standards, we forge instruments that surgeons trust with human life."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Award className="w-3.5 h-3.5" />
              ISO 13485:2016 CERTIFIED
            </span>
            <span className="text-[var(--color-steel-300)]">
              FDA LISTED #3008912450
            </span>
            <span className="text-[var(--color-steel-300)]">
              EU MDR 2017/745 COMPLIANT
            </span>
            <span className="text-[var(--color-steel-400)]">
              SAMBRIAL FORGE & CLEANROOM WORKS
            </span>
          </div>
        }
      />

      {/* Main Content Sections */}
      <main id="main-content" className="container-page py-12 md:py-20 space-y-16 md:space-y-24">
        {/* Section 1: Metallurgical Manifesto & Sialkot Heritage */}
        <section aria-labelledby="heritage-manifesto-heading" className="space-y-8">
          <Reveal variant="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <Eyebrow index="MANIFESTO" variant="petrol">
                  HERITAGE & CRAFTSMANSHIP
                </Eyebrow>
                <h2
                  id="heritage-manifesto-heading"
                  className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight leading-tight"
                >
                  Sialkot is Where Surgical Steel Was Born. We Keep Its Promise.
                </h2>
                <div className="space-y-4 text-sm sm:text-base text-[var(--text-secondary)] font-light leading-relaxed">
                  <p>
                    For over a century, the city of Sialkot, Pakistan has forged over 70% of the world’s handheld surgical instruments. The tactile intuition of our bench artisans cannot be replicated by fully automated assembly lines: the exact resistance of an artery clamp, the microscopic scissor shear, the balance point of a Mayo needle holder.
                  </p>
                  <p>
                    At Wrangler Surgical, we fuse this generational craftsmanship with rigorous German engineering science. Every instrument begins with certified German AISI 420 martensitic stainless steel billets, heated to 1,150°C and drop-forged to molecular alignment. After hand-lapping and ultrasonic cleaning, each unit undergoes ASTM A967 nitric acid passivation to seal the chromium oxide barrier against surgical corrosion.
                  </p>
                </div>
              </div>

              {/* Technical Calibrated Metric Plate */}
              <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border-default)] p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <span className="text-xs font-mono font-bold text-[var(--color-petrol-700)] uppercase">
                    Caliper Standard Specs
                  </span>
                  <Hammer className="w-4 h-4 text-[var(--color-tungsten-500)]" />
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Mechanical Machining Tolerance</div>
                    <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">±0.05 mm</div>
                    <div className="text-xs text-[var(--text-muted)]">Verified via 50x optical shadowgraph comparison.</div>
                  </div>

                  <div className="space-y-1 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Autoclave Sterilization Resilience</div>
                    <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">500+ Cycles</div>
                    <div className="text-xs text-[var(--text-muted)]">134°C pressurized steam cycles without joint galling.</div>
                  </div>

                  <div className="space-y-1 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Rockwell Hardness (HRC)</div>
                    <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">50 – 54 HRC</div>
                    <div className="text-xs text-[var(--text-muted)]">Tungsten Carbide inserts hardened up to 68 HRC.</div>
                  </div>
                </div>

                <div className="pt-2">
                  <RulerEdge side="top" className="w-full" />
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Section 2: Calibrated Milestone Ruler (2007–2021) */}
        <section aria-labelledby="milestone-timeline-heading">
          <MilestoneRuler />
        </section>

        {/* Section 3: Company Operational Principles & Ethics */}
        <section aria-labelledby="core-values-heading">
          <CompanyValues />
        </section>

        {/* Section 4: Dual Operating Facilities & Corridors */}
        <section id="export-map" aria-labelledby="facilities-heading">
          <OperatingLocations />
        </section>

        {/* Section 5: Technical Consultation & Factory Audit CTA */}
        <section aria-labelledby="factory-audit-cta-heading" className="pt-8">
          <Reveal variant="up">
            <div className="p-8 sm:p-12 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Sparkles className="w-64 h-64 text-white" />
              </div>

              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-tungsten-400)] font-semibold">
                  INSTITUTIONAL QUALIFICATION & PROCUREMENT
                </span>
                <h3
                  id="factory-audit-cta-heading"
                  className="text-2xl sm:text-3xl font-bold font-heading tracking-tight"
                >
                  Schedule an On-Site Forge Audit in Sialkot.
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                  We welcome hospital biomedical committees, regulatory notified bodies, and international medical distributors to inspect our drop-forging halls, passivation baths, and ISO Class 7 cleanrooms in Sambrial.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <a
                    href="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <span>Request Factory Audit</span>
                  </a>
                  <a
                    href="/quote"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                  >
                    <FileText className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                    <span>Request Technical Dossier</span>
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
