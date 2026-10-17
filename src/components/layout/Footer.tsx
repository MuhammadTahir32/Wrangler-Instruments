import React from "react";
import {
  ArrowRight,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { FOOTER_SECTIONS } from "./nav-data";

/**
 * Calibrated Industrial Footer
 * Features dual physical operating facilities (Sialkot Forge & Lahore Office),
 * verifiable legal certificates, and complete 28-category taxonomy navigation.
 */
export function Footer(): React.JSX.Element {
  return (
    <footer
      role="contentinfo"
      className="bg-[var(--color-ink-950)] text-[var(--color-steel-200)] border-t border-[var(--color-ink-800)]"
    >
      {/* Rapid RFQ Pre-Footer Conversion Strip */}
      <div className="border-b border-[var(--color-ink-800)] bg-[var(--color-ink-900)]/80 py-10 px-6">
        <div className="container-page flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-1">
            <div className="eyebrow text-[var(--color-tungsten-400)] text-xs">
              DIRECT FACTORY PROCUREMENT & RFQ DOSSIER
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight">
              Equip Your Hospital Theatres with Audited Sialkot Master-Forged Instruments.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-steel-400)] leading-relaxed">
              Serving NHS procurement trusts, EU distributors, and domestic Pakistani clinics with full batch traceability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/quote"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
            >
              <FileText className="w-4 h-4" />
              <span>Submit RFQ Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-[var(--color-steel-700)] hover:border-white text-[var(--color-steel-100)] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors focus-visible"
            >
              <span>Explore 28 Categories</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Multi-Column Layout */}
      <div className="container-page py-16 px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand & Operating Locations (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <a href="/" className="inline-block focus-visible rounded-sm">
                <img
                  src="/brand/wrangler-logo-white.png"
                  alt="Wrangler Surgical Instruments"
                  width={144}
                  height={36}
                  className="h-9 w-auto object-contain"
                />
              </a>
              <p className="mt-4 text-xs text-[var(--color-steel-400)] leading-relaxed max-w-sm">
                Master manufacturers of surgical, dental, electrosurgical, and single-use instruments.
                Triple-forged in Sialkot, Pakistan, adhering strictly to ISO 13485:2016 and EU MDR 2017/745.
              </p>
            </div>

            {/* Dual Physical Operating Facilities */}
            <div className="space-y-4 pt-2 border-t border-[var(--color-ink-800)] text-xs text-[var(--color-steel-300)]">
              <div>
                <div className="eyebrow text-[var(--color-tungsten-400)] text-[10px] mb-1">
                  MANUFACTURING FORGE & WORKS
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)] mt-0.5 shrink-0" />
                  <span>Sambrial Road, Sialkot 51310, Punjab, Pakistan</span>
                </div>
                <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-[var(--color-steel-400)]">
                  <Phone className="w-3 h-3 text-[var(--color-petrol-400)] shrink-0" />
                  <span>+92 52 3550123</span>
                </div>
              </div>

              <div>
                <div className="eyebrow text-[var(--color-steel-400)] text-[10px] mb-1">
                  CORPORATE OFFICE & LOGISTICS
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)] mt-0.5 shrink-0" />
                  <span>M.M. Alam Road, Gulberg III, Lahore 54660, Pakistan</span>
                </div>
                <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-[var(--color-steel-400)]">
                  <Mail className="w-3 h-3 text-[var(--color-petrol-400)] shrink-0" />
                  <span>export@wranglersurgical.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links (4 columns) */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-3">
              <div className="eyebrow text-[var(--color-tungsten-400)] text-[11px]">
                {section.title}
              </div>
              <ul className="space-y-2 pt-1 text-xs">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[var(--color-steel-400)] hover:text-white transition-colors focus-visible inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Regulatory Compliance Trust Strip */}
        <div className="mt-14 pt-8 border-t border-[var(--color-ink-800)] flex flex-wrap items-center justify-between gap-6 text-xs font-mono text-[var(--color-steel-400)]">
          <div className="flex flex-wrap items-center gap-6">
            <span className="flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-400)]" />
              <span>ISO 13485:2016 CERTIFIED</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-400)]" />
              <span>CE MDR CLASS Ir / Is</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-400)]" />
              <span>UKCA COMPLIANT</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-400)]" />
              <span>US FDA REGISTERED</span>
            </span>
          </div>

          <div className="text-[11px]">
            ASTM F899 Stainless Steel Standard · 100% Passivation Tested
          </div>
        </div>

        {/* Bottom Legal Notice */}
        <div className="mt-8 pt-6 border-t border-[var(--color-ink-900)] flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[var(--color-steel-500)]">
          <div>
            © {new Date().getFullYear()} Wrangler Surgical Instruments. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <a href="/terms" className="hover:text-[var(--color-steel-300)] transition-colors">
              Terms of Supply
            </a>
            <span>·</span>
            <a href="/privacy" className="hover:text-[var(--color-steel-300)] transition-colors">
              Privacy Policy
            </a>
            <span>·</span>
            <a href="/shipping" className="hover:text-[var(--color-steel-300)] transition-colors">
              Shipping & COD Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
