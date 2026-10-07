import React from "react";
import { Sparkles, Hammer, Cpu, ShieldAlert, Check } from "lucide-react";
import { Eyebrow } from "@/components/patterns";

export interface CapabilityItem {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  metric: string;
  features: string[];
  description: string;
}

export const OEM_CAPABILITIES: CapabilityItem[] = [
  {
    id: "laser-marking",
    title: "MOPA Pulsed Fiber Laser Annealing",
    subtitle: "ZERO CORROSION SURFACE MARKING",
    icon: Cpu,
    metric: "±0.01 mm Precision",
    description:
      "Unlike conventional engraving that cuts deep grooves and creates corrosion pits, our 20W MOPA lasers generate dark oxide annealing on passivated surgical steel without penetrating the passivation film.",
    features: [
      "Custom vector distributor logos & typography",
      "GS1 2D DataMatrix (UDI) down to 2.5 × 2.5 mm",
      "Immune to 500+ ultrasonic wash & autoclave cycles",
      "Direct Part Marking (DPM) per FDA UDI guidelines",
    ],
  },
  {
    id: "custom-tooling",
    title: "Proprietary Closed-Die Forging & Sinking",
    subtitle: "CUSTOM ANATOMICAL CURVATURES",
    icon: Hammer,
    metric: "14-Day Tooling Cycle",
    description:
      "We sink hardened H13 tool-steel forging dies on 5-axis CNC machining centers. We engineer bespoke jaw curvatures, atraumatic vascular teeth, and ergonomics tailored to your brand's surgeon feedback.",
    features: [
      "Rapid CAD model verification (STEP / DWG / IGES)",
      "Pilot test batch of 5 to 10 prototype units",
      "Grain-flow optimized for fracture resistance",
      "Full IP & design exclusivity protection",
    ],
  },
  {
    id: "pvd-finishes",
    title: "Specialty PVD & Anti-Glare Finishes",
    subtitle: "THEATRE ILLUMINATION ERGONOMICS",
    icon: Sparkles,
    metric: "HRC 80 Surface Hardness",
    description:
      "Surgeons operating under high-intensity LED surgical overhead lights require glare-free finishes. We offer physical vapor deposition (PVD) coatings and micro-bead blast satin treatments.",
    features: [
      "Satin Matte (Non-Reflective Glass Bead Blasted)",
      "High-Luster Mirror Polish (Low Debris Adhesion)",
      "Titanium Nitride (TiN Gold) for Tungsten-Carbide Jaws",
      "TiAlN Black Ceramic Coated for Electrosurgical Tips",
    ],
  },
  {
    id: "cleanroom-packing",
    title: "ISO Class 7 Cleanroom Blister Sealing",
    subtitle: "STERILE READY PACKAGING",
    icon: ShieldAlert,
    metric: "ISO 14644-1 Compliant",
    description:
      "Our medical packaging suite operates under continuous HEPA air filtration. We seal custom-branded Medical Tyvek® pouches and rigid PETG blisters ready for immediate terminal gamma radiation.",
    features: [
      "Custom printed Tyvek® lids with client branding",
      "Barcoded shelf cartons (5, 10, or 25 units)",
      "Validated ASTM F88 seal peel test strength",
      "Dual sterile barrier option for surgical trays",
    ],
  },
];

export function OemCapabilitiesGrid(): React.JSX.Element {
  return (
    <div data-testid="oem-capabilities-grid" className="space-y-8">
      <div className="space-y-3">
        <Eyebrow variant="tungsten">TECHNICAL SPECIFICATIONS & TOOLING</Eyebrow>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Engineering Capabilities Calibrated for Medical Brands.
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl font-light leading-relaxed">
          Our Sambrial factory integrates modern metallurgical machinery with multi-generational Sialkot artisan craftsmanship.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {OEM_CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          return (
            <article
              key={cap.id}
              className="p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-600)] transition-all space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                    {cap.subtitle}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold font-heading text-[var(--text-primary)]">
                    {cap.title}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-sm bg-[var(--color-steel-100)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[var(--color-petrol-600)]" />
                </div>
              </div>

              <div className="inline-block px-2.5 py-1 bg-[var(--color-steel-100)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--color-tungsten-700)] font-medium">
                {cap.metric}
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                {cap.description}
              </p>

              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                {cap.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
                    <Check className="w-3.5 h-3.5 text-[var(--color-success-solid)] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
