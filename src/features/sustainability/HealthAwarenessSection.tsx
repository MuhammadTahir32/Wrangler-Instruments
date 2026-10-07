import React from "react";
import { Heart, Activity, Stethoscope, Gift, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

export function HealthAwarenessSection(): React.JSX.Element {
  return (
    <div className="space-y-8" data-testid="health-awareness-section">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-600 font-semibold">
          <Heart className="w-4 h-4 fill-rose-600" />
          <span>CSR PILLAR 03: COMMUNITY HEALTHCARE & CANCER AWARENESS</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Breast Cancer Awareness, Early Detection Camps & Instrument Donations.
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
          As a medical instrument manufacturer, clinical health is at the core of our corporate purpose. We conduct annual preventive screening campaigns for women across the industrial district of Sialkot and donate specialized oncology surgical sets to regional charitable hospitals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Mobile Screening Camps */}
        <Reveal variant="up" delay={0.05}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Activity className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-rose-700 font-semibold">
                ANNUAL OCTOBER CAMPAIGN
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Mobile Mammography Screening Clinics
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Every October (Breast Cancer Awareness Month), Wrangler coordinates free, mobile clinical breast exam units and mammography screening for female artisans, administrative staff, and the families of all factory craftsmen.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Over 1,200 women screened since 2021</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Confidential diagnostic ultrasound referrals</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Urdu/Punjabi clinical self-exam educational guides</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 2: Hospital Instrument Donations */}
        <Reveal variant="up" delay={0.1}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <Gift className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                PHILANTHROPIC AID
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Oncology Surgical Tool Donations
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              We donate drop-forged biopsy punch sets, Langenbeck breast retractors, and fine Metzenbaum dissecting scissors directly to public oncology departments and non-profit hospitals, ensuring underprivileged patients receive precision surgical care.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Partnership with Shaukat Khanum Cancer Memorial</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Free tumor resection instrument replacements</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Over 2,500 specialized instruments donated</span>
              </li>
            </ul>
          </div>
        </Reveal>

        {/* Card 3: Community Dispensaries */}
        <Reveal variant="up" delay={0.15}>
          <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs space-y-4 h-full">
            <div className="w-10 h-10 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)]">
              <Stethoscope className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                RURAL OUTREACH
              </div>
              <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
                Rural Health Center Equipment Kits
              </h3>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              District basic health units (BHUs) frequently face equipment shortages. Wrangler equips local maternity wards and rural health centers with fully certified, autoclavable minor surgery and suture trays.
            </p>

            <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Complete suture removal and dressing packs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Maternal obstetric instrument tray donations</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>On-site CSSD autoclave maintenance assistance</span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>

      {/* Pink Ribbon Commitment Banner */}
      <div className="p-6 bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-rose-200 text-rose-700 flex items-center justify-center font-bold text-sm">
            🎗
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-rose-900">
              CONTINUOUS HEALTH COMMITMENT
            </span>
            <div className="text-rose-700">
              100% of proceeds from our pink-accented specialty diagnostic sets directly fund cancer screening clinics in rural Punjab.
            </div>
          </div>
        </div>
        <a
          href="/contact"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-semibold transition-colors shrink-0"
        >
          <span>Support Health Initiatives</span>
        </a>
      </div>
    </div>
  );
}
