import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { buildSeoMeta } from "@/lib/seo";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";

export const homeRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/",
  head: () =>
    buildSeoMeta({
      title: "Precision Surgical Instruments Manufacturer",
      description:
        "Sialkot master-forged medical instruments. Single-use SUSI, reusable surgical sets, and OEM private label solutions compliant with EU MDR 2017/745 and ISO 13485:2016.",
      canonical: "https://wranglersurgical.com",
    }),
  component: HomePage,
});

function HomePage(): React.JSX.Element {
  return (
    <div>
      {/* Frame 01: Hero Section Shell */}
      <section className="section-frame bg-[var(--surface-inverse)] text-[var(--text-inverse)] px-6 py-20 flex flex-col justify-between">
        <div className="container-page">
          <Reveal variant="fade" delay={0.1}>
            <div className="eyebrow text-[var(--color-tungsten-400)] mb-4">
              01 / SIALKOT, PAKISTAN
            </div>
          </Reveal>
          <SplitHeading
            as="h1"
            className="text-4xl sm:text-6xl font-bold font-heading max-w-3xl leading-tight mb-6"
            delay={0.15}
          >
            Precision Instruments, Forged for Global Surgery.
          </SplitHeading>
          <Reveal variant="up" delay={0.3}>
            <p className="text-lg text-[var(--color-steel-300)] max-w-2xl font-light mb-8">
              Manufactured from German AISI 420 Martensitic Stainless Steel in Sialkot, Pakistan.
              Supplying audited healthcare institutions across the UK, Europe, and the United States.
            </p>
          </Reveal>
          <Reveal variant="up" delay={0.45}>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/quote"
                className="px-6 py-3.5 rounded-sm bg-[var(--color-petrol-600)] text-white text-sm font-semibold tracking-wide hover:bg-[var(--color-petrol-700)] transition-colors focus-visible"
              >
                Request a Quotation (RFQ)
              </a>
              <a
                href="/products"
                className="px-6 py-3.5 rounded-sm bg-[var(--color-steel-50)] text-[var(--color-ink-950)] text-sm font-semibold tracking-wide hover:bg-white transition-colors focus-visible"
              >
                Explore 28 Clinical Categories
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal variant="fade" delay={0.5}>
          <div className="container-page pt-12 border-t border-[var(--color-ink-800)] flex flex-wrap gap-6 text-xs font-mono text-[var(--color-steel-400)]">
            <span>● ISO 13485:2016</span>
            <span>● CE MDR CLASS Ir</span>
            <span>● UKCA COMPLIANT</span>
            <span>● FDA REGISTERED</span>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
