import React from "react";
import type { BreadcrumbItem } from "@/components/patterns";
import { PageHeader } from "@/components/patterns";
import { Printer, ArrowRight, ShieldCheck, FileText, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LegalSectionItem {
  id: string;
  number: string;
  title: string;
  content: React.ReactNode;
}

export interface LegalDocumentLayoutProps {
  documentId: string;
  version: string;
  effectiveDate: string;
  jurisdiction: string;
  breadcrumbs: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  description: string;
  activePath: string;
  sections: LegalSectionItem[];
}

const LEGAL_NAV_ITEMS = [
  { label: "Terms of Supply", href: "/terms", id: "terms" },
  { label: "Privacy Policy", href: "/privacy", id: "privacy" },
  { label: "Shipping & COD Policy", href: "/shipping-returns", id: "shipping" },
  { label: "Cookie Policy", href: "/cookies", id: "cookies" },
];

export function LegalDocumentLayout({
  documentId,
  version,
  effectiveDate,
  jurisdiction,
  breadcrumbs,
  eyebrow,
  title,
  description,
  activePath,
  sections,
}: LegalDocumentLayoutProps): React.JSX.Element {
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="flex flex-col bg-[var(--canvas)] min-h-screen">
      {/* Calibrated Page Header */}
      <PageHeader
        variant="dark"
        breadcrumbs={breadcrumbs}
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <button
            type="button"
            onClick={handlePrint}
            aria-label="Print or save legal document"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] text-[var(--color-steel-200)] hover:text-white border border-[var(--color-ink-700)] text-xs font-mono rounded-sm transition-colors focus-visible"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
            <span>PRINT / SAVE SPEC</span>
          </button>
        }
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs font-mono">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              REF: {documentId}
            </span>
            <span className="text-[var(--color-steel-300)]">VERSION: {version}</span>
            <span className="text-[var(--color-steel-300)]">EFFECTIVE: {effectiveDate}</span>
            <span className="text-[var(--color-steel-400)]">JURISDICTION: {jurisdiction}</span>
          </div>
        }
      />

      {/* Main Container */}
      <div className="container-page py-10 md:py-16">
        {/* Navigation Switcher Tabs */}
        <nav
          aria-label="Legal Document Switcher"
          className="mb-10 pb-4 border-b border-[var(--border-default)] flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-mono uppercase text-[var(--text-muted)] mr-3 tracking-wider">
            LEGAL SUITE:
          </span>
          {LEGAL_NAV_ITEMS.map((item) => {
            const isActive = activePath === item.href || (item.href === "/shipping-returns" && activePath === "/shipping");
            return (
              <a
                key={item.id}
                href={item.href}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors border focus-visible",
                  isActive
                    ? "bg-[var(--color-petrol-600)] text-white border-[var(--color-petrol-600)] font-semibold shadow-xs"
                    : "bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-default)] hover:border-[var(--border-strong)]"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Table of Contents - Sticky Sidebar on desktop */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 order-2 lg:order-1">
            <div className="bg-[var(--surface)] border border-[var(--border-default)] p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <span className="eyebrow text-xs text-[var(--text-primary)] font-semibold">
                  DOCUMENT CLAUSES
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {sections.length} CLAUSES
                </span>
              </div>

              <ol className="space-y-1.5 text-xs">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-start gap-2.5 py-1.5 px-2 rounded-sm text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--color-petrol-50)] transition-colors focus-visible"
                    >
                      <span className="font-mono text-[11px] text-[var(--color-petrol-600)] shrink-0 mt-0.5">
                        {section.number}
                      </span>
                      <span className="leading-snug group-hover:underline underline-offset-2">
                        {section.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>

              {/* Legal Support Box */}
              <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-2 text-xs">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] block font-medium">
                  LEGAL & COMPLIANCE DESK
                </span>
                <p className="text-[var(--text-muted)] text-[11px] leading-relaxed">
                  For formal procurement contracts, bilateral non-disclosure agreements, or hospital tender compliance inquiries:
                </p>
                <a
                  href="/contact?type=legal"
                  className="inline-flex items-center gap-1.5 text-[var(--primary)] hover:text-[var(--primary-hover)] font-mono text-[11px] font-semibold tracking-wide hover:underline mt-1 focus-visible"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Contact Compliance Counsel</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </aside>

          {/* Document Content Body */}
          <main className="lg:col-span-8 order-1 lg:order-2 space-y-12">
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-28 bg-[var(--surface)] border border-[var(--border-default)] p-6 sm:p-8 space-y-4"
              >
                {/* Section Header */}
                <div className="pb-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-mono text-xs text-[var(--color-petrol-600)] font-semibold tracking-wide">
                      CLAUSE {section.number}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
                      {section.title}
                    </h2>
                  </div>
                  <a
                    href={`#${section.id}`}
                    aria-label={`Link to clause ${section.number}`}
                    className="font-mono text-xs text-[var(--text-muted)] hover:text-[var(--primary)] shrink-0 focus-visible"
                  >
                    §{section.number}
                  </a>
                </div>

                {/* Section Content */}
                <div className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed space-y-4 pt-2">
                  {section.content}
                </div>
              </article>
            ))}

            {/* Regulatory Assurance Strip */}
            <div className="p-6 bg-[var(--surface-sunken)] border border-[var(--border-default)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs text-[var(--color-petrol-700)] font-semibold">
                  AUDITED MANUFACTURING GOVERNANCE
                </span>
                <p className="text-xs text-[var(--text-muted)]">
                  Wrangler Surgical operates under notified body audited ISO 13485:2016 and EU MDR 2017/745 quality management.
                </p>
              </div>
              <a
                href="/certifications"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--surface)] hover:bg-[var(--canvas)] border border-[var(--border-strong)] text-xs font-mono font-medium text-[var(--text-primary)] rounded-sm transition-colors shrink-0 focus-visible"
              >
                <span>Verify Certificates</span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              </a>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
