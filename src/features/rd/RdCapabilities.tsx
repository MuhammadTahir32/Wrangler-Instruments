import React from "react";
import { Boxes, Cpu, Flame, Microscope } from "lucide-react";
import { Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export const RD_STAGES = [
  {
    step: "01",
    phase: "PHASE 01 · CAD MODELING",
    title: "Clinical Concept to 3D Parametric CAD",
    description:
      "Surgeons and OEM brand engineers supply hand-sketches, physical reference samples, or surgical notes. Our biomedical engineering team builds 3D parametric STEP models within 48 hours.",
    deliverable: "SolidWorks 3D model & FEA stress analysis report",
  },
  {
    step: "02",
    phase: "PHASE 02 · RAPID TOOLING",
    title: "5-Axis Wire-EDM & Prototype Forging",
    description:
      "Using high-precision wire electrical discharge machining (EDM), we cut custom closed forging dies and forge first-article samples from certified German AISI 420 martensitic steel.",
    deliverable: "First-article physical prototypes delivered within 14 days",
  },
  {
    step: "03",
    phase: "PHASE 03 · TACTILE TUNING",
    title: "Artisan Lapping & Ergonomic Tuning",
    description:
      "Master bench blacksmiths in Sambrial hand-lap the instrument joints, adjusting jaw closure resistance, finger ring angles, and balance point to match the lead surgeon's tactile preference.",
    deliverable: "Zero joint galling, ±0.05 mm mechanical precision",
  },
  {
    step: "04",
    phase: "PHASE 04 · REGULATORY COMPLIANCE",
    title: "Cleanroom Pilot Run & EU MDR Dossier",
    description:
      "Pilot manufacturing batch (50 to 500 units) in ISO Class 7 cleanrooms, complete with bioburden testing, accelerated aging reports, and CE MDR technical conformity documentation.",
    deliverable: "Class I / IIa CE Declaration & ISO 13485 audit file",
  },
];

export const RD_SPECIALIZATIONS = [
  {
    title: "Discontinued Tool Reverse Engineering",
    tag: "LEGACY RESTORATION",
    description:
      "Exact metallurgical replication of obsolete or out-of-production surgical patterns favored by senior surgical consultants. Optical 3D scanning captures 100% geometry.",
    icon: Boxes,
  },
  {
    title: "Custom Tungsten Carbide Inserts",
    tag: "TUNGSTEN METALLURGY",
    description:
      "Bespoke pyramidal jaw serrations (0.4 mm to 0.2 mm micro-pitch) vacuum-brazed into needle holders and vascular clamps for atraumatic needle grip without suture slippage.",
    icon: Microscope,
  },
  {
    title: "Minimally Invasive Laparoscopic Tooling",
    tag: "ENDOSURGERY",
    description:
      "Micro-machined 3 mm and 5 mm laparoscopic graspers, dissectors, and hook electrodes with 360° rotation and 3 kV dielectric insulation for MIS procedures.",
    icon: Cpu,
  },
  {
    title: "Bespoke Non-Stick Electrosurgery",
    tag: "HIGH-FREQUENCY COAGULATION",
    description:
      "Custom silver-alloy thermal dissipation tips and TiAlN ceramic insulated bipolar forceps engineered to reduce tissue eschar buildup during delicate neurosurgery.",
    icon: Flame,
  },
];

/**
 * RdCapabilities — Custom Prototyping & Surgical Tooling Architecture
 * Visualizes Wrangler's R&D capabilities, 4-step tooling cycle, and custom pattern development.
 */
export function RdCapabilities(): React.JSX.Element {
  return (
    <div className="py-12" data-testid="rd-capabilities-container">
      {/* 4-Phase R&D Prototyping Pipeline */}
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-3xl space-y-3 mb-10">
          <Eyebrow index="R&D PROTOCOL" variant="petrol">
            CUSTOM TOOLING & PROTOTYPING
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            From Surgeon Sketch to Sterile Operating Theatre.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            Standard catalogs do not cover every surgical technique. We partner with consultant surgeons, medical device startups, and NHS trusts to engineer bespoke surgical patterns from concept to CE-marked production.
          </p>
        </div>
      </Reveal>

      {/* 4 Steps Horizontal / Grid Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {RD_STAGES.map((stage) => (
          <div
            key={stage.step}
            className="p-6 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="font-mono text-2xl font-bold text-[var(--color-petrol-700)]">
                  {stage.step}
                </span>
                <span className="font-mono text-[10px] text-[var(--color-steel-600)] uppercase font-semibold">
                  {stage.phase}
                </span>
              </div>

              <h3 className="text-base font-bold font-heading text-[var(--text-primary)] leading-snug">
                {stage.title}
              </h3>

              <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                {stage.description}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono text-[var(--color-steel-600)] block uppercase mb-0.5">
                Target Deliverable:
              </span>
              <span className="text-xs font-mono text-[var(--color-petrol-800)] font-medium">
                {stage.deliverable}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 4 R&D Specializations Grid */}
      <div className="mt-12 pt-12 border-t border-[var(--border-default)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Eyebrow index="SPECIALIZATIONS" variant="tungsten">
              ENGINEERING CAPABILITIES
            </Eyebrow>
            <h3 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] mt-1">
              Custom Engineering & Tooling Capabilities
            </h3>
          </div>
          <RulerEdge side="top" className="w-40 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RD_SPECIALIZATIONS.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.title}
                className="p-5 bg-[var(--surface)] border border-[var(--border-default)] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                    {spec.tag}
                  </span>
                  <Icon className="w-4 h-4 text-[var(--color-petrol-600)]" />
                </div>

                <h4 className="text-sm font-bold font-heading text-[var(--text-primary)] leading-snug">
                  {spec.title}
                </h4>

                <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                  {spec.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
