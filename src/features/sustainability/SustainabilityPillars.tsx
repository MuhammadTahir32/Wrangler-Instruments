import React from "react";
import { Recycle, Droplets, Package, RefreshCw, CheckCircle2 } from "lucide-react";
import type { EnvironmentalPillar } from "./types";
import { Reveal } from "@/components/motion/Reveal";

const PILLARS: EnvironmentalPillar[] = [
  {
    id: "green-metallurgy",
    code: "ENV-01",
    title: "100% Recyclable Green Metallurgy",
    subtitle: "Closed-loop martensitic and austenitic scrap remelting",
    metric: "94.2%",
    metricLabel: "Manufacturing Scrap Recovery Rate",
    description:
      "Precision drop-forging generates flash trimming scrap. All residual AISI 410, 420, and 316L cutoffs are segregated by alloy grade at our Sambrial facility and routed to certified induction remelting mills.",
    practices: [
      "Zero landfill disposal for metallurgical alloy cuttings",
      "Segregated collection for Tungsten Carbide brazing trim",
      "Spectrometric batch re-analysis verifying purity",
    ],
  },
  {
    id: "effluent-treatment",
    code: "ENV-02",
    title: "Zero Liquid Discharge (ZLD) Effluent Neutralization",
    subtitle: "Chemical passivation and electropolishing wastewater purification",
    metric: "pH 7.2",
    metricLabel: "Treated Discharge Neutrality",
    description:
      "Chemical passivation (ASTM A967) and acid pickling produce chemical rinse water. Our on-site multi-stage wastewater treatment facility utilizes flocculation, chemical neutralization, and reverse osmosis to purify 100% of process water.",
    practices: [
      "Total neutralization of citric and nitric acid rinses",
      "Heavy metal precipitation and sludge cake isolation",
      "80% closed-loop rinse water recycling back to pre-wash tanks",
    ],
  },
  {
    id: "plastic-minimization",
    code: "ENV-03",
    title: "Plastic Reduction & FSC Packaging",
    subtitle: "Biodegradable cushioning and unbleached kraft paper",
    metric: "78%",
    metricLabel: "Petroleum Plastic Reduction in Wholesale Consignments",
    description:
      "For non-sterile bulk export consignments, petroleum bubble film and polystyrene inserts have been replaced with 100% unbleached FSC-certified kraft cardboard and water-activated paper tape.",
    practices: [
      "FSC-certified virgin kraft transport cartons",
      "Bio-based polymer tip protectors replacing standard PVC guards",
      "Recyclable high-density polyethylene (HDPE) cleanroom pouches",
    ],
  },
  {
    id: "circular-lifecycle",
    code: "ENV-04",
    title: "Instrument Refurbishment & Longevity",
    subtitle: "Extending clinical theater service life to 15+ years",
    metric: "15+ YRS",
    metricLabel: "Calibrated Reusable Working Lifespan",
    description:
      "The most sustainable surgical instrument is the one that never needs early replacement. Our triple-forged construction supports factory re-sharpening, box-lock alignment, and passivation restoration over hundreds of autoclave cycles.",
    practices: [
      "Factory scissor blade regrinding and alignment services",
      "Tungsten carbide jaw insert replacement programs",
      "Hospital CSSD reconditioning support and acid bath audits",
    ],
  },
];

export function SustainabilityPillars(): React.JSX.Element {
  return (
    <div className="space-y-8" data-testid="sustainability-pillars">
      <div className="max-w-2xl space-y-2">
        <div className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
          CLOSED-LOOP INDUSTRIAL STEWARDSHIP
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Four Pillars of Responsible Surgical Manufacturing.
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
          Quantifiable environmental targets engineered into every drop-forge, chemical passivation bath, and export container from Sialkot.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PILLARS.map((pillar, idx) => (
          <Reveal key={pillar.id} variant="up" delay={0.05 * idx}>
            <div className="h-full p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-xs flex flex-col justify-between space-y-6 transition-all">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {idx === 0 && <Recycle className="w-5 h-5 text-[var(--color-petrol-600)]" />}
                    {idx === 1 && <Droplets className="w-5 h-5 text-[var(--color-petrol-600)]" />}
                    {idx === 2 && <Package className="w-5 h-5 text-[var(--color-petrol-600)]" />}
                    {idx === 3 && <RefreshCw className="w-5 h-5 text-[var(--color-petrol-600)]" />}
                    <span className="font-mono text-xs text-[var(--color-steel-500)]">
                      {pillar.code}
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-xl sm:text-2xl font-bold text-[var(--color-petrol-700)]">
                      {pillar.metric}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
                      {pillar.metricLabel}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-bold font-heading text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <div className="text-xs text-[var(--color-steel-600)] font-mono">
                    {pillar.subtitle}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-light leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  AUDITED PRACTICES
                </div>
                <ul className="space-y-1.5">
                  {pillar.practices.map((practice, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-600)] shrink-0 mt-0.5" />
                      <span>{practice}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
