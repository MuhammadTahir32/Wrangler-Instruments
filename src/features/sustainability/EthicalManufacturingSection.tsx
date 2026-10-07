import React from "react";
import { ShieldCheck, HeartHandshake, Scale, Award, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

export function EthicalManufacturingSection(): React.JSX.Element {
  return (
    <div className="space-y-8" data-testid="ethical-manufacturing-section">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
          <HeartHandshake className="w-4 h-4" />
          <span>CSR PILLAR 01: LABOUR STANDARDS & ARTISAN WELFARE</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Ethical Manufacturing & Living Wage Guarantees.
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
          Master surgical craftsmanship requires generational expertise. We protect our artisans through verified living wages, comprehensive health benefits, and strict workplace occupational safety at our Sambrial manufacturing works.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Living Wage */}
        <Reveal variant="up" delay={0.05}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <Scale className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                WAGE EQUALITY
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Fair Living Wage Standard
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Every master grinder, filer, and assembler earns a living wage that exceeds the statutory Punjab minimum wage rate by an average of <strong>38%</strong>, ensuring financial security and family prosperity.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>On-time direct digital payroll transfer</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Annual cost-of-living inflation adjustments</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Full overtime premium pay rates</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 2: Occupational Health & Safety */}
        <Reveal variant="up" delay={0.1}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                FACTORY HYGIENE
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Workplace Occupational Safety
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Drop forging and grinding produce high-velocity particulate dust. Our Sambrial workshop is outfitted with centralized industrial dust extraction hoods, acoustic dampening, and mandatory ergonomic PPE.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>HEPA air filtration at grinding benches</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Custom fitted eye and hearing protection</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero major lost-time incidents in 36 months</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 3: Social Security & Family Healthcare */}
        <Reveal variant="up" delay={0.15}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <Award className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                SOCIAL PROTECTION
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Artisan Social Security & Pension
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              All full-time staff are registered with Punjab Employees Social Security Institution (PESSI) and the Employees&apos; Old-Age Benefits Institution (EOBI), guaranteeing state pension entitlements.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Comprehensive family medical insurance</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Retirement pension and disability fund</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Paid annual, parental, and sick leave</span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>

      {/* Audit Readiness Notice */}
      <div className="p-6 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
        <div className="space-y-1">
          <div className="text-[var(--color-tungsten-400)] font-semibold">
            SEDEX SMETA 4-PILLAR & NHS LSAS AUDIT READY
          </div>
          <div className="text-[var(--color-steel-300)] font-light">
            International hospital buyers have full rights to commission unannounced third-party social audits at our facilities.
          </div>
        </div>
        <a
          href="/contact"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold whitespace-nowrap transition-colors focus-visible"
        >
          <span>Request Social Audit Dossier</span>
        </a>
      </div>
    </div>
  );
}
