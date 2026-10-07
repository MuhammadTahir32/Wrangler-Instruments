import React from "react";
import { ArrowRight, Box, Globe, PackageCheck, QrCode, Truck } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const EXPORT_CORRIDORS = [
  { region: "United Kingdom & NHS Trusts", hub: "London Heathrow (LHR)", leadTime: "3–5 Days Air Freight", spec: "UKCA Compliant" },
  { region: "European Union & EEA", hub: "Frankfurt (FRA) / Amsterdam (AMS)", leadTime: "4–6 Days Transit", spec: "CE MDR Ir/Is" },
  { region: "North America (US & Canada)", hub: "New York (JFK) / Chicago (ORD)", leadTime: "5–7 Days Door-to-Door", spec: "FDA Listed" },
  { region: "Middle East & GCC", hub: "Dubai (DXB) / Riyadh (RUH)", leadTime: "2–4 Days Direct Flight", spec: "MOH Registered" },
];

const OEM_WORKFLOW = [
  { step: "01", name: "Custom Laser Etching", desc: "Private distributor logo, custom part numbering, and ISO 15223 symbols.", icon: QrCode },
  { step: "02", name: "Cleanroom Pouching", desc: "ISO Class 7 cleanroom pouching in chevron Tyvek peel-pouches.", icon: Box },
  { step: "03", name: "UDI Barcode Serialization", desc: "GS1-128 and 2D DataMatrix barcode assignment for regulatory tracking.", icon: PackageCheck },
  { step: "04", name: "Export Customs & Logistics", desc: "Complete consular certification, Bill of Lading, and air/sea freight routing.", icon: Truck },
];

/**
 * Section 06: Private Label & Global Export Map
 * Illustrates manufacturing origin in Sialkot, Pakistan and global export corridors.
 */
export function ExportOemSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="export"
      surface="dark"
      indexNumber="06 / 08"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="06" variant="tungsten">
            GLOBAL SUPPLY CORRIDORS & OEM CAPABILITY
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)]">
          <div>Incoterms 2020: FOB Karachi / CIF London, Frankfurt, New York</div>
          <a
            href="/solutions/private-label"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Learn About Private Label Programs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Column: Sialkot Origin & Global Corridors (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <Reveal variant="up" delay={0.1}>
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold font-heading text-white tracking-tight">
                From Sialkot to 42 Healthcare Markets.
              </h2>
              <p className="text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                Sialkot produces over 70% of the world's hand-held surgical instruments. We operate direct bonded export channels connecting our forge to major clinical hubs.
              </p>
            </div>
          </Reveal>

          {/* Export Flight Corridors */}
          <div className="space-y-2.5">
            <div className="eyebrow text-[var(--color-tungsten-400)] text-[11px]">
              ESTABLISHED AIR & SEA CORRIDORS
            </div>
            <div className="space-y-2">
              {EXPORT_CORRIDORS.map((corridor) => (
                <div
                  key={corridor.region}
                  className="p-3 rounded-sm bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{corridor.region}</div>
                    <div className="text-[11px] font-mono text-[var(--color-steel-400)]">
                      Transit Hub: {corridor.hub}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-[var(--color-petrol-400)]">{corridor.leadTime}</span>
                    <span className="bg-[var(--color-ink-950)] px-1.5 py-0.5 rounded text-[var(--color-steel-400)] border border-[var(--color-ink-800)]">
                      {corridor.spec}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: OEM & Private Label 4-Step Rail (6 cols) */}
        <div className="lg:col-span-6 space-y-5 bg-[var(--color-ink-900)]/70 p-6 sm:p-8 rounded-sm border border-[var(--color-ink-800)]">
          <div className="flex items-center justify-between border-b border-[var(--color-ink-800)] pb-4">
            <div>
              <div className="eyebrow text-[var(--color-petrol-400)] text-xs">
                CONTRACT MANUFACTURING (OEM)
              </div>
              <h3 className="text-lg font-bold text-white font-heading mt-0.5">
                White-Label & Custom Branding
              </h3>
            </div>
            <Globe className="w-6 h-6 text-[var(--color-tungsten-400)]" />
          </div>

          {/* 4-Step OEM Workflow */}
          <div className="space-y-3">
            {OEM_WORKFLOW.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-sm bg-[var(--color-ink-950)] border border-[var(--color-ink-800)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[var(--color-petrol-400)]" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[var(--color-tungsten-400)] font-semibold">
                        {item.step}
                      </span>
                      <h4 className="text-xs font-semibold text-white">{item.name}</h4>
                    </div>
                    <p className="text-[11px] text-[var(--color-steel-400)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--color-ink-800)]">
            <a
              href="/contact?type=oem"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
            >
              <span>Consult with OEM Engineering Lead</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
