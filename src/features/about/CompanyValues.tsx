import React from "react";
import { Check, Compass, HeartHandshake, Microscope, Scale } from "lucide-react";
import { Eyebrow } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const CORE_VALUES = [
  {
    title: "Exacting Tolerance (±0.05 mm)",
    icon: Scale,
    tag: "CALIPER STANDARD",
    description:
      "Surgical cutting and clamping mechanics demand absolute precision. Every box lock is hand-lapped and optical-comparator verified to prevent joint fatigue or blade misalignment in the operating theatre.",
  },
  {
    title: "Traceable Metallurgical Integrity",
    icon: Microscope,
    tag: "GERMAN AISI 420",
    description:
      "We never cut costs by blending cheap scrap steel. We import certified German AISI 420 martensitic steel billets, certifying exact chemical compositions (carbon and chromium) for 500+ autoclave cycles.",
  },
  {
    title: "Ethical Sialkot Manufacturing",
    icon: HeartHandshake,
    tag: "ILO & CSR COMPLIANT",
    description:
      "Strict zero child-labor policy with independent labor audits. Our master blacksmiths and bench artisans receive formal living wages, healthcare coverage, and safe ventilated forging workshops.",
  },
  {
    title: "Direct Hospital Procurement",
    icon: Compass,
    tag: "ZERO BROKER MARKUP",
    description:
      "We connect surgeons and NHS/hospital procurement committees directly to the Sialkot forge floor. You receive transparent factory pricing, consular export documentation, and custom OEM laser engraving.",
  },
];

/**
 * CompanyValues — 4 Core Operational Tenets
 * Details the ethical, metallurgical, and precision standards of Wrangler Surgical.
 */
export function CompanyValues(): React.JSX.Element {
  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="company-values-container">
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-2xl space-y-2 mb-10">
          <Eyebrow index="VALUES" variant="petrol">
            MANUFACTURING INTEGRITY & ETHICS
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            The Principles That Shape Our Steel.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            In an industry crowded with anonymous resellers, we build trust through direct metallurgical accountability and audited labor ethics.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CORE_VALUES.map((val, idx) => {
          const Icon = val.icon;
          return (
            <Reveal key={val.title} variant="up" delay={0.15 + (idx % 2) * 0.1}>
              <div className="p-7 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all rounded-none space-y-4 h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5 rounded">
                      {val.tag}
                    </span>
                    <Icon className="w-5 h-5 text-[var(--color-petrol-600)]" />
                  </div>

                  <h3 className="text-lg font-bold font-heading text-[var(--text-primary)]">
                    {val.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed font-light">
                    {val.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center gap-1.5 text-xs font-mono text-[var(--color-success-solid)]">
                  <Check className="w-3.5 h-3.5" />
                  <span>Verified Operational Policy</span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
