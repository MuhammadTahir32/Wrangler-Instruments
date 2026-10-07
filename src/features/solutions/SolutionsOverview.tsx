import React from "react";
import { ArrowRight, Flame, Layers, ShieldCheck, Zap } from "lucide-react";
import { Eyebrow } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface SolutionPillar {
  code: string;
  title: string;
  tagline: string;
  tag: string;
  icon: typeof Layers;
  specs: { label: string; value: string }[];
  description: string;
  catalogHref: string;
  catalogLabel: string;
}

export const SOLUTION_PILLARS: SolutionPillar[] = [
  {
    code: "SOL-01",
    title: "Triple-Forged™ Reusable Series",
    tagline: "Drop-forged German AISI 420 steel engineered for 500+ autoclave cycles.",
    tag: "FLAGSHIP METALLURGY",
    icon: Layers,
    specs: [
      { label: "Steel Grade", value: "German AISI 420 Martensitic" },
      { label: "Autoclave Cycles", value: "500+ Cycles (134°C Steam)" },
      { label: "Joint Tolerance", value: "±0.05 mm Hand-Lapped" },
      { label: "Hardness", value: "50 – 54 HRC (TC up to 68)" },
    ],
    description:
      "Our premier surgical line for major hospital operating theatres. Forged from high-carbon German martensitic steel billets at 1,150°C and double-tempered to eliminate blade deflection and joint galling.",
    catalogHref: "/products?grade=Triple+Forged+Premium",
    catalogLabel: "View Reusable Instruments",
  },
  {
    code: "SOL-02",
    title: "SUSI™ Single-Use Sterile Series",
    tagline: "Sterile individually sealed instruments eliminating hospital reprocessing liability.",
    tag: "INFECTION CONTROL",
    icon: ShieldCheck,
    specs: [
      { label: "Sterility", value: "ISO 11137 Gamma (SAL 10⁻⁶)" },
      { label: "MDR Class", value: "Class Is Sterile Device" },
      { label: "Packaging", value: "Medical Tyvek® Peel Pouch" },
      { label: "Barcode", value: "GS1-128 2D DataMatrix UDI" },
    ],
    description:
      "Pre-sterilized single-patient instruments that eradicate cross-contamination risk, reduce sterile processing operating expenses, and ensure consistent, factory-calibrated sharpness on every cut.",
    catalogHref: "/solutions/single-use",
    catalogLabel: "Explore SUSI & MDR Solutions",
  },
  {
    code: "SOL-03",
    title: "Cantabra™ Electrosurgery Series",
    tagline: "Silver alloy heat-dissipation tips with TiAlN ceramic coating preventing tissue adhesion.",
    tag: "HIGH-FREQUENCY COAGULATION",
    icon: Zap,
    specs: [
      { label: "Coating", value: "TiAlN Ceramic Insulation" },
      { label: "Dielectric Test", value: "3,000 V (3 kV) Rated" },
      { label: "Tip Material", value: "Silver Alloy Non-Stick" },
      { label: "Thermal Spread", value: "Reduced Lateral Heat" },
    ],
    description:
      "Advanced electrosurgical forceps and electrodes preventing charring, smoke generation, and tissue tearing during high-frequency coagulation. Fully compatible with major hospital generator systems.",
    catalogHref: "/solutions/electrosurgery",
    catalogLabel: "View Electrosurgical Range",
  },
  {
    code: "SOL-04",
    title: "OEM & Private Label Manufacturing",
    tagline: "Direct drop-forging, custom laser annealing, and technical CE/FDA dossiers.",
    tag: "CONTRACT FORGING",
    icon: Flame,
    specs: [
      { label: "Contract MOQ", value: "From 100 Units / SKU" },
      { label: "Laser Marking", value: "Custom Logo + GS1 UDI" },
      { label: "Documentation", value: "CE MDR Technical Files" },
      { label: "Packaging", value: "Custom Box & Peel Pouches" },
    ],
    description:
      "We partner directly with medical device brands, hospital procurement consortia, and international distributors to manufacture custom surgical patterns with full technical documentation and consular certificates.",
    catalogHref: "/solutions/private-label",
    catalogLabel: "Discover OEM Capabilities",
  },
];

/**
 * SolutionsOverview — 4 Operational Pillar Cards
 * High-level presentation of Wrangler's product-line capabilities.
 */
export function SolutionsOverview(): React.JSX.Element {
  return (
    <div className="py-12" data-testid="solutions-overview-container">
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-3xl space-y-3 mb-10">
          <Eyebrow index="DIVISIONS" variant="petrol">
            MANUFACTURING SPECIALIZATIONS
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            Engineered Across 4 Surgical Disciplines.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            From heavy drop-forged theatre trays to sterile outpatient blister packs, our Sialkot manufacturing floor operates dedicated production cells for each surgical category.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {SOLUTION_PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <Reveal key={pillar.code} variant="up" delay={0.1 + (idx % 2) * 0.1}>
              <div className="p-8 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6 h-full">
                <div className="space-y-4">
                  {/* Header Row */}
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                    <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                      {pillar.tag}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-[var(--color-petrol-600)]" />
                      {pillar.code}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-light leading-relaxed">
                    {pillar.description}
                  </p>

                  {/* Spec Strip */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border-subtle)] font-mono text-xs">
                    {pillar.specs.map((spec) => (
                      <div key={spec.label} className="p-2.5 bg-[var(--canvas)] border border-[var(--border-subtle)]">
                        <span className="text-[var(--text-muted)] text-[10px] uppercase block">{spec.label}</span>
                        <span className="font-semibold text-[var(--text-primary)] text-xs">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <a
                    href={pillar.catalogHref}
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-500)] transition-colors group"
                  >
                    <span>{pillar.catalogLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
