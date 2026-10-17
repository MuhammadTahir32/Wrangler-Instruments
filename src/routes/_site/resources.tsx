import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildCollectionPageJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { ResourcesHub } from "@/features/resources";
import { BookOpen, ShieldCheck, Microscope } from "lucide-react";

export const resourcesRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/resources",
  head: () =>
    buildSeoMeta({
      title: "Technical Resources & Clinical Reprocessing Guides — Wrangler Surgical",
      description:
        "Peer-reviewed clinical guides, ASTM A967 sterilization protocols, electrosurgical RF physics, and surgical metallurgy whitepapers authored by Wrangler engineering.",
      canonical: "https://wranglersurgical.com/resources",
      jsonLd: buildCombinedJsonLd([
        buildCollectionPageJsonLd({
          name: "Technical Resources & Clinical Reprocessing Guides",
          description:
            "Authoritative technical dossiers on surgical instrument metallurgy, ISO 17664 CSSD autoclave cycles, RF electrosurgery dynamics, and ASTM passivation standards.",
          url: "https://wranglersurgical.com/resources",
        }),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
        ]),
      ]),
    }),
  component: ResourcesPage,
});

export function ResourcesPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Technical Resources & Guides" },
        ]}
        eyebrow="CLINICAL KNOWLEDGE BASE & METALLURGY DOSSIERS"
        title="Surgical Engineering Whitepapers & IFU Protocols"
        description="Authoritative technical dossiers on surgical instrument metallurgy, ISO 17664 CSSD autoclave cycles, RF electrosurgery dynamics, and ASTM passivation standards for clinical theater teams and procurement departments."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Microscope className="w-3.5 h-3.5" />
              PEER-REVIEWED TECHNICAL PAPERS
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              ISO 13485:2016 COMPLIANT IFU
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              ASTM A967 PASSIVATION STANDARDS
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20">
        <ResourcesHub />
      </main>
    </div>
  );
}
