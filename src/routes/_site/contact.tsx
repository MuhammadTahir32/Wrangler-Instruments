import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildContactPageJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { ContactForm } from "@/features/contact/ContactForm";
import {
  Building2,
  Clock,
  Compass,
  Factory,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Zap,
} from "lucide-react";

export const contactRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/contact",
  head: () =>
    buildSeoMeta({
      title: "Contact Works & Commercial Sales — Sialkot & Lahore Facilities",
      description:
        "Connect directly with Wrangler Surgical Instruments. Inquire regarding hospital tenders, private-label OEM manufacturing, distributor partnerships, or schedule a Sialkot factory audit.",
      canonical: "https://wranglersurgical.com/contact",
      jsonLd: buildCombinedJsonLd([
        buildContactPageJsonLd(),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Works", path: "/contact" },
        ]),
      ]),
    }),
  component: ContactPage,
});

export function ContactPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      {/* Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Contact Works" },
        ]}
        eyebrow="DIRECT FACTORY ACCESS · SIALKOT & LAHORE"
        title="Connect with Our Commercial Engineering Desk"
        description="Whether requesting factory-gate volume pricing, scheduling an in-person Sialkot forge audit, or submitting custom OEM tender specifications, our engineering team responds within 24 hours on business days."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              FACTORY-DIRECT PROCUREMENT
            </span>
            <span className="text-[var(--color-steel-300)]">
              AVERAGE RESPONSE TIME: &lt; 24 HOURS
            </span>
            <span className="text-[var(--color-steel-300)]">
              SAMBRIAL FORGE + LAHORE AIR CARGO DESK
            </span>
            <span className="text-[var(--color-steel-400)]">
              CONSULAR EXPORT DOCUMENTATION READY
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Interactive Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          {/* Right Column: Factory & Commercial Landmarks (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Primary Forge Landmark Card */}
            <div className="p-7 bg-[var(--surface)] border border-[var(--border-default)] space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                  FACILITY 01 · PRIMARY FORGE
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[var(--color-tungsten-500)]" />
                  32.4862° N, 74.3541° E
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Factory className="w-5 h-5 text-[var(--color-petrol-600)]" />
                  <h3 className="text-lg font-bold font-heading text-[var(--text-primary)]">
                    Sambrial Works & Cleanrooms
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Primary Forging, CNC Machining, Passivation & Cleanroom Packing
                </p>
              </div>

              <div className="space-y-3 pt-2 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0 mt-0.5" />
                  <span>Wazirabad Road, Sambrial Industrial Zone, Sialkot 51310, Punjab, Pakistan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <a
                    href="tel:+92523550123"
                    className="text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
                  >
                    +92 52 3550123
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <a
                    href="mailto:forge@wranglersurgical.com"
                    className="text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
                  >
                    forge@wranglersurgical.com
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <span>Mon – Sat: 08:00 – 18:00 PKT (UTC+5)</span>
                </div>
              </div>
            </div>

            {/* Corporate Logistics Office Landmark Card */}
            <div className="p-7 bg-[var(--surface)] border border-[var(--border-default)] space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                  FACILITY 02 · EXPORT LOGISTICS
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[var(--color-tungsten-500)]" />
                  31.5102° N, 74.3444° E
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[var(--color-petrol-600)]" />
                  <h3 className="text-lg font-bold font-heading text-[var(--text-primary)]">
                    Gulberg Corporate Office & Dispatch
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  International Commercial Contracting, Regulatory Affairs & Air Freight
                </p>
              </div>

              <div className="space-y-3 pt-2 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0 mt-0.5" />
                  <span>14-B, Main Boulevard, Gulberg III, Lahore 54660, Punjab, Pakistan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <a
                    href="tel:+924235780000"
                    className="text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
                  >
                    +92 42 35780000
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <a
                    href="mailto:export@wranglersurgical.com"
                    className="text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
                  >
                    export@wranglersurgical.com
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
                  <span>Mon – Fri: 09:00 – 18:00 PKT (UTC+5)</span>
                </div>
              </div>
            </div>

            {/* Procurement Information Strip */}
            <div className="p-6 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-tungsten-400)] font-bold uppercase">
                <Zap className="w-3.5 h-3.5" />
                Hospital Procurement Fast-Track
              </div>
              <p className="text-xs text-[var(--color-steel-300)] leading-relaxed font-light">
                For urgent theatre replenishment tenders, submit your Bill of Quantities (BOQ) with instrument catalog codes (e.g. Aesculap, Lawton, Integra reference numbers). Our cross-referencing desk provides matching Wrangler AISI 420 equivalents within 12 hours.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
