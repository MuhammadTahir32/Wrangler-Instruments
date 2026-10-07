import React from "react";
import { ArrowRight, Flame, Hammer, Microscope, ShieldCheck } from "lucide-react";
import { Eyebrow, RulerEdge, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const CRAFT_STEPS = [
  {
    step: "01",
    title: "German AISI 420 Metallurgy",
    icon: Microscope,
    spec: "C: 0.15–0.36% · Cr: 12.0–14.0%",
    description:
      "Every production run begins with traceable German martensitic stainless steel billets, verified via optical emission spectrometry.",
  },
  {
    step: "02",
    title: "Triple-Forged Drop Stamping",
    icon: Flame,
    spec: "1,150°C Forging · Closed-Die",
    description:
      "Three successive high-tonnage hammer impacts compress the internal steel grain structure, completely eliminating internal porosity.",
  },
  {
    step: "03",
    title: "Master Artisan Joint Lapping",
    icon: Hammer,
    spec: "±0.05 mm Jaw Alignment · Zero Play",
    description:
      "Sialkot master craftsmen hand-hone cutting edges, file micro-serrations, and calibrate box-lock rivets for frictionless tactile feel.",
  },
  {
    step: "04",
    title: "Nitric Passivation (ASTM A967)",
    icon: ShieldCheck,
    spec: "Chromium-Oxide Barrier · 100% Rust-Proof",
    description:
      "Chemical immersion dissolves surface free iron, establishing a continuous chromium oxide barrier compliant with ASTM A967 and ISO 13485.",
  },
];

/**
 * Section 03: Triple-Forged Craft — Metallurgy Story
 * 4 progressive craftsmanship steps illustrating why Sialkot instruments endure 500+ autoclave cycles.
 */
export function CraftSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="craft"
      surface="dark"
      indexNumber="03 / 08"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="03" variant="tungsten">
            MANUFACTURING METALLURGY · SIALKOT, PAKISTAN
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)]">
          <div>Traceable Heat Numbers · 100% Visual Comparator Inspection</div>
          <a
            href="/about"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1"
          >
            <span>Read Complete Metallurgical Specification</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-10">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-white tracking-tight">
              Triple-Forged Martensitic Craft.
            </h2>
            <p className="text-base text-[var(--color-steel-300)] font-light leading-relaxed">
              Surgical instruments cannot flex or lose blade alignment during surgery. Our four-stage manufacturing protocol guarantees lifetime integrity.
            </p>
          </div>
        </Reveal>

        {/* 4-Step Metallurgy Process Grid */}
        <RulerEdge side="left" className="pl-6 border-l border-[var(--color-ink-800)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CRAFT_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.step} variant="up" delay={0.15 + idx * 0.1}>
                  <div className="p-5 rounded-sm bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-tungsten-400)]/60 transition-colors flex flex-col justify-between space-y-4 h-full">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[var(--color-tungsten-400)]">
                          STEP {step.step}
                        </span>
                        <Icon className="w-5 h-5 text-[var(--color-steel-400)]" />
                      </div>

                      <h3 className="text-base font-bold text-white font-heading">
                        {step.title}
                      </h3>

                      <div className="text-[11px] font-mono text-[var(--color-petrol-400)] bg-[var(--color-ink-950)] px-2 py-1 rounded">
                        {step.spec}
                      </div>

                      <p className="text-xs text-[var(--color-steel-300)] leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--color-ink-800)] text-[10px] font-mono text-[var(--color-steel-500)] flex items-center justify-between">
                      <span>STAGE #{step.step}</span>
                      <span>PASS QA ✓</span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </RulerEdge>
      </div>
    </SectionFrame>
  );
}
