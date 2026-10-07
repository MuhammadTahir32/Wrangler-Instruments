import React from "react";
import type {
  Microscope} from "lucide-react";
import {
  CheckCircle2,
  FileCheck,
  Flame,
  FlaskConical,
  Hammer,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface QaStep {
  step: string;
  name: string;
  standard: string;
  methodology: string;
  inspectionGate: string;
  icon: typeof Microscope;
}

export const QA_PROTOCOL_STEPS: QaStep[] = [
  {
    step: "GATE 01",
    name: "Raw Material Ingot Spectrography",
    standard: "ASTM F899 / ISO 7153-1",
    methodology:
      "Every batch of imported German AISI 420 martensitic steel undergoes optical emission spectrometry (OES) to verify exact carbon (0.15–0.25%) and chromium (12.0–14.0%) chemical compositions before forging.",
    inspectionGate: "Pass requirement: 100% chemical conformity certificate or billet lot rejection.",
    icon: FlaskConical,
  },
  {
    step: "GATE 02",
    name: "Closed-Die Drop Forging & Grain Alignment",
    standard: "DIN 58298 Surgical Tooling",
    methodology:
      "Billet blanks are heated to 1,150°C and drop-forged under heavy pneumo-hydraulic presses. Hot working eliminates internal porosity and aligns steel grain flow along the shear stress axes of the instrument.",
    inspectionGate: "Pass requirement: Zero micro-cracks or cold shut folds under magnetic particle test.",
    icon: Hammer,
  },
  {
    step: "GATE 03",
    name: "CNC Wire-EDM & Box-Lock Lapping",
    standard: "Tolerance Standard: ±0.05 mm",
    methodology:
      "Instrument box-locks, ratchets, and scissor pivots are machined with 5-axis wire EDM and hand-lapped with diamond paste by master bench artisans to eliminate joint slop while ensuring smooth closure.",
    inspectionGate: "Pass requirement: 50x optical shadowgraph comparison against CAD reference profile.",
    icon: Scale,
  },
  {
    step: "GATE 04",
    name: "Atmospheric Vacuum Heat Hardening",
    standard: "Rockwell C Hardness: 50 – 54 HRC",
    methodology:
      "Instruments are heat-treated in computer-controlled vacuum furnaces followed by rapid nitrogen gas quenching and double-tempering to prevent brittle blade failure during heavy bone cutting.",
    inspectionGate: "Pass requirement: ASTM E18 Rockwell hardness indentation test across 5 sample points.",
    icon: Flame,
  },
  {
    step: "GATE 05",
    name: "ASTM A967 Chemical Nitric Passivation",
    standard: "ASTM A967 / ASTM F1089 Boiling Test",
    methodology:
      "Submerged in heated 20–25% nitric acid solution to dissolve free iron contaminants and precipitate a dense, self-healing chromium oxide passivation barrier across all microscopic tool facets.",
    inspectionGate: "Pass requirement: 30-minute boiling distilled water test with zero rust or pit corrosion.",
    icon: ShieldCheck,
  },
  {
    step: "GATE 06",
    name: "Cleanroom Inspection & Laser UDI Annealing",
    standard: "FDA 21 CFR 830 / GS1-128 DataMatrix",
    methodology:
      "Instruments are cleaned in multi-stage ultrasonic baths, microscopically deburred, and permanently surface-annealed with fiber lasers to record GS1 UDI codes, lot numbers, and CE markings.",
    inspectionGate: "Pass requirement: 100% barcode readability verification via ISO 15415 optical scanner.",
    icon: FileCheck,
  },
];

export const LAB_VERIFICATION_TESTS = [
  {
    name: "Copper Sulfate Corrosion Test",
    code: "ASTM F1089 Practice A",
    criteria: "Zero copper plating after 6 minutes copper-sulfate immersion.",
    status: "Verified Laboratory Protocol",
  },
  {
    name: "Boil & Autoclave Rust Test",
    code: "ISO 13402 Clause 7.2",
    criteria: "Zero pitting or rust bloom after 30-min distilled boil + 134°C autoclave.",
    status: "Verified Laboratory Protocol",
  },
  {
    name: "Rockwell Hardness Indentation",
    code: "ASTM E18 / ISO 6508",
    criteria: "Scissor blades: 50–54 HRC; Tungsten inserts: 65–68 HRC.",
    status: "Verified Laboratory Protocol",
  },
  {
    name: "Cutting Efficiency & Joint Shear Test",
    code: "DIN 58298 / BS 5194",
    criteria: "Clean shear cut through 4 layers of wet surgical gauze at tip without snag.",
    status: "Verified Laboratory Protocol",
  },
];

/**
 * QaProcessProtocol — 6-Gate Quality Inspection Pipeline
 * Details the metallurgical testing and QA standards of Wrangler Surgical Works.
 */
export function QaProcessProtocol(): React.JSX.Element {
  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="qa-process-container">
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-3xl space-y-3 mb-10">
          <Eyebrow index="QA PROTOCOL" variant="petrol">
            SIX-GATE METALLURGICAL ASSURANCE
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            How Every Millimeter of Steel is Verified.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            In human surgery, instrument failure is never an option. We operate six mandatory metallurgical inspection gates from raw billet receipt to sterile cleanroom dispatch.
          </p>
        </div>
      </Reveal>

      {/* 6 Gates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {QA_PROTOCOL_STEPS.map((gate, idx) => {
          const Icon = gate.icon;
          return (
            <Reveal key={gate.step} variant="up" delay={0.1 + (idx % 3) * 0.08}>
              <div className="p-7 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 h-full">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 border border-[var(--color-petrol-200)]">
                      {gate.step}
                    </span>
                    <Icon className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-mono text-[var(--color-steel-600)] uppercase font-semibold">
                      {gate.standard}
                    </div>
                    <h3 className="text-lg font-bold font-heading text-[var(--text-primary)] leading-snug">
                      {gate.name}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
                    {gate.methodology}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono uppercase text-[var(--color-steel-600)] block mb-1">
                    Release Criteria:
                  </span>
                  <p className="text-xs font-mono text-[var(--color-petrol-800)] font-medium leading-relaxed">
                    {gate.inspectionGate}
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Laboratory Verification Testing Standards */}
      <div className="mt-12 pt-12 border-t border-[var(--border-default)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Eyebrow index="LAB TESTING" variant="tungsten">
              STANDARDIZED BENCH ASSAYS
            </Eyebrow>
            <h3 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] mt-1">
              ASTM & ISO Standardized Laboratory Assays
            </h3>
          </div>
          <RulerEdge side="top" className="w-40 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LAB_VERIFICATION_TESTS.map((test) => (
            <div
              key={test.name}
              className="p-5 bg-[var(--surface)] border border-[var(--border-default)] space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[var(--color-petrol-700)]">{test.code}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success-solid)]" />
              </div>

              <h4 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                {test.name}
              </h4>

              <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                {test.criteria}
              </p>

              <div className="pt-2 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--color-success-solid)]">
                {test.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
