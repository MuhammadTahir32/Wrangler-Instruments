import React from "react";
import { Award, CheckCircle2 } from "lucide-react";
import { Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface BenefitBlock {
  number: string;
  title: string;
  summary: string;
  clinicalImpact: string;
}

export const SINGLE_USE_BENEFITS: BenefitBlock[] = [
  {
    number: "01",
    title: "Zero Cross-Contamination & Prion Risk",
    summary:
      "Conventional autoclaving cannot reliably deactivate transmissible spongiform encephalopathies (prions / CJD) or heat-resistant bacterial spores adhered to micro-crevices in box locks.",
    clinicalImpact: "100% elimination of surgical site pathogen transmission between patient cases.",
  },
  {
    number: "02",
    title: "Radical Elimination of CSSD Decontamination Costs",
    summary:
      "Central Sterile Services Departments (CSSD) carry heavy overheads: technician hourly wages, enzymatic detergent baths, deionized water, autoclave electricity, and annual equipment validation.",
    clinicalImpact: "Saves up to £18.50 / €21.00 per instrument in direct hospital reprocessing overheads.",
  },
  {
    number: "03",
    title: "Pristine Factory-Sharpness on Every Incision",
    summary:
      "Repeated autoclave heat cycles (134°C steam pressure) temper-soften surgical cutting edges, leading to tissue tearing and clamping slip. SUSI instruments deliver brand-new cutting tolerances every time.",
    clinicalImpact: "Consistently sharp Metzenbaum and Iris scissor blades with zero joint fatigue.",
  },
  {
    number: "04",
    title: "EU MDR 2017/745 & UDI Digital Traceability",
    summary:
      "Every single SUSI instrument is sealed in medical Tyvek® peel pouches pre-printed with GS1-128 2D DataMatrix barcodes, lot numbers, sterilization expiry dates, and Unique Device Identification (UDI).",
    clinicalImpact: "Instant electronic patient health record (EHR) scanning in the operating theatre.",
  },
  {
    number: "05",
    title: "Agile Outpatient & Ambulatory Day Clinics",
    summary:
      "Ambulatory surgery centers, emergency departments, and dental practices can eliminate on-site autoclaves completely. Stock sterile boxed units and deploy immediately on demand.",
    clinicalImpact: "Zero procedure delays caused by delayed sterilization turnarounds.",
  },
];

export const CLEANROOM_PROTOCOL = [
  {
    phase: "PHASE 01",
    title: "ISO Class 7 Cleanroom Packing",
    description: "Instruments undergo 7-stage ultrasonic degreasing before entering positive-pressure HEPA-filtered cleanrooms.",
  },
  {
    phase: "PHASE 02",
    title: "Medical Tyvek® Blister Sealing",
    description: "Heat-sealed under calibrated parameters (temperature, pressure, dwell time) with microbial barrier integrity verification.",
  },
  {
    phase: "PHASE 03",
    title: "ISO 11137 Gamma / EtO Sterilization",
    description: "Validated terminal sterilization ensuring a Sterility Assurance Level (SAL) of 10⁻⁶ across all batches.",
  },
  {
    phase: "PHASE 04",
    title: "Batch Certificate of Sterility (CoS)",
    description: "Biological indicators (Bacillus pumilus) verified before physical release and consignment dispatch.",
  },
];

/**
 * SingleUseMdrSection — Merged SUSI Single-Use & EU MDR Technical Core
 * Explains the 5 clinical arguments, cleanroom architecture, and MDR regulatory standards.
 */
export function SingleUseMdrSection(): React.JSX.Element {
  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="single-use-mdr-container">
      {/* 5 Clinical Arguments Section */}
      <Reveal variant="up" delay={0.1}>
        <div className="max-w-3xl space-y-3 mb-10">
          <Eyebrow index="MDR CLINICAL CASE" variant="petrol">
            WHY HOSPITALS ARE TRANSITIONING TO SUSI™
          </Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            5 Clinical & Economic Arguments for Single-Use.
          </h2>
          <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
            Healthcare compliance under EU MDR 2017/745 has increased decontamination audits and accountability. Wrangler SUSI delivers guaranteed sterile precision without hospital liability.
          </p>
        </div>
      </Reveal>

      {/* 5 Benefit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {SINGLE_USE_BENEFITS.map((benefit, idx) => (
          <Reveal key={benefit.number} variant="up" delay={0.1 + (idx % 3) * 0.08}>
            <div className="p-7 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all h-full flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-sm font-bold text-[var(--color-petrol-700)]">
                    {benefit.number} / 05
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-petrol-600)]" />
                </div>

                <h3 className="text-lg font-bold font-heading text-[var(--text-primary)] leading-snug">
                  {benefit.title}
                </h3>

                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
                  {benefit.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <div className="font-mono text-[11px] uppercase text-[var(--color-steel-600)] mb-1">
                  Clinical Outcome
                </div>
                <div className="font-mono text-xs text-[var(--color-success-solid)] font-medium leading-relaxed">
                  {benefit.clinicalImpact}
                </div>
              </div>
            </div>
          </Reveal>
        ))}

        {/* 6th Card: Regulatory Compliance Dossier Card */}
        <Reveal variant="up" delay={0.3}>
          <div className="p-7 bg-[var(--color-petrol-900)] text-white border border-[var(--color-petrol-700)] shadow-md flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--color-petrol-700)] pb-3">
                <span className="font-mono text-xs font-bold text-[var(--color-tungsten-400)] uppercase">
                  REGULATORY NOTIFIED BODY AUDITED
                </span>
                <Award className="w-4 h-4 text-[var(--color-tungsten-400)]" />
              </div>

              <h3 className="text-lg font-bold font-heading text-white leading-snug">
                EU MDR 2017/745 Class Is Certification
              </h3>

              <p className="text-xs text-[var(--color-petrol-200)] leading-relaxed font-light">
                Class Is sterile designation requires full technical documentation audit by European Notified Bodies, verifying cleanroom bioburden limits, packaging integrity, and sterilization efficacy.
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--color-petrol-700)]">
              <a
                href="/certifications#mdr"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--color-tungsten-300)] hover:text-white transition-colors"
              >
                <span>View Notified Body Technical File</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      {/* 4-Step Cleanroom Packaging & Sterilization Architecture */}
      <div className="mt-12 pt-12 border-t border-[var(--border-default)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Eyebrow index="STERILITY ASSURANCE" variant="tungsten">
              CLEANROOM TO SURGICAL THEATRE
            </Eyebrow>
            <h3 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] mt-1">
              Sterility Protocol Architecture (SAL 10⁻⁶)
            </h3>
          </div>
          <RulerEdge side="top" className="w-40 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLEANROOM_PROTOCOL.map((step) => (
            <div
              key={step.phase}
              className="p-5 bg-[var(--surface)] border border-[var(--border-default)] space-y-3"
            >
              <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 border border-[var(--color-petrol-200)] inline-block">
                {step.phase}
              </span>

              <h4 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                {step.title}
              </h4>

              <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
