import React from "react";
import { ShieldAlert, BookOpen, GraduationCap, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

export function ChildLabourPolicySection(): React.JSX.Element {
  return (
    <div className="space-y-8" data-testid="child-labour-policy-section">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>CSR PILLAR 02: VERIFIABLE CHILD LABOUR PROHIBITION</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Zero-Tolerance Child Labour Policy & Educational Sponsorship.
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
          Wrangler Surgical maintains a legally enforced zero-tolerance policy against child and forced labour across all manufacturing, forging, subcontracting, and packaging operations. Every craftsman must be at least 18 years of age.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: ILO Compliance */}
        <Reveal variant="up" delay={0.05}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-rose-700 font-semibold">
                INTERNATIONAL CONVENTIONS
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                ILO 138 & 182 Mandates
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              We operate strictly under the International Labour Organization (ILO) Convention 138 (Minimum Age Convention) and Convention 182 (Worst Forms of Child Labour Convention), as well as Pakistan&apos;s Employment of Children Act.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Strict minimum working age of 18 years</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero subcontracting to unauthorized home units</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Binding contractual vendor compliance covenants</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 2: Biometric Verification */}
        <Reveal variant="up" delay={0.1}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <BookOpen className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                GATE ENFORCEMENT
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Biometric & NADRA Smart Card Verification
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Before onboarding, every employee&apos;s age and national identity are authenticated against the National Database and Registration Authority (NADRA) biometric database. Automated digital turnstiles enforce authorized access.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Physical NADRA smart card check on hire</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Biometric fingerprint access turnstiles</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Full personnel records maintained for audits</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 3: Education Trust */}
        <Reveal variant="up" delay={0.15}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <GraduationCap className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                COMMUNITY EDUCATION
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Wrangler Educational Trust
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Preventing child labour requires eliminating the economic pressure on families. The Wrangler Educational Trust sponsors school tuition, uniforms, and textbooks for the children of all our manufacturing workers.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>100% tuition coverage through secondary school</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Annual textbook and academic supply grants</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Vocational engineering scholarships for youth</span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>

      {/* SCCI Verification Banner */}
      <div className="p-6 bg-[var(--surface-sunken)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
        <div className="space-y-1">
          <span className="font-semibold text-[var(--text-primary)]">
            SIALKOT CHAMBER OF COMMERCE & INDUSTRY (SCCI) REGISTERED
          </span>
          <div className="text-[var(--text-muted)]">
            Participating in the Child Labour Elimination Action Program in collaboration with the International Labour Organization (ILO).
          </div>
        </div>
        <div className="text-[var(--color-steel-600)] font-bold">
          CERTIFICATE OF SOCIAL CONFORMANCE: SCCI-CSR-2026
        </div>
      </div>
    </div>
  );
}
