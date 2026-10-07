import React, { useState, useEffect } from "react";
import {
  Clock,
  Printer,
  Share2,
  Check,
  ChevronRight,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  Award,
  Sparkles,
  Layers,
  FileSpreadsheet,
} from "lucide-react";
import type { ResourceArticle } from "./types";
import { Reveal } from "@/components/motion/Reveal";

interface ArticleLayoutProps {
  article: ResourceArticle;
}

export function ArticleLayout({ article }: ArticleLayoutProps): React.JSX.Element {
  const [activeSection, setActiveSection] = useState<string>(
    article.sections[0]?.id || ""
  );
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Scroll listener for reading progress and active section tracking
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(
          100,
          Math.max(0, (window.scrollY / totalHeight) * 100)
        );
        setScrollProgress(progress);
      }

      // Check section offsets
      for (const section of article.sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 100) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [article.sections]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="relative bg-[var(--canvas)]">
      {/* Top Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 right-0 h-1 bg-[var(--color-petrol-600)] z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(scrollProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      />

      {/* Article Header (Dark Calibrated Surface) */}
      <header className="bg-[var(--color-ink-950)] text-white border-b border-[var(--color-ink-800)] pt-12 pb-14">
        <div className="container-page space-y-6">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-steel-400)]">
            <a href="/" className="hover:text-white transition-colors">
              Home
            </a>
            <ChevronRight className="w-3 h-3 text-[var(--color-steel-500)]" />
            <a href="/resources" className="hover:text-white transition-colors">
              Resources
            </a>
            <ChevronRight className="w-3 h-3 text-[var(--color-steel-500)]" />
            <span className="text-[var(--color-steel-200)] truncate max-w-xs">
              {article.title}
            </span>
          </nav>

          <div className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="px-2.5 py-1 bg-[var(--color-petrol-500)]/20 text-[var(--color-petrol-300)] border border-[var(--color-petrol-500)]/30 font-semibold uppercase tracking-wider">
                {article.categoryLabel}
              </span>
              <span className="text-[var(--color-steel-400)] font-semibold">
                {article.code}
              </span>
              <span className="text-[var(--color-steel-400)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
              <span className="text-[var(--color-steel-400)]">
                Published {article.publishedDate}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight text-white leading-tight">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg text-[var(--color-steel-300)] font-light leading-relaxed">
              {article.subtitle}
            </p>
          </div>

          {/* Metadata & Actions Bar */}
          <div className="pt-6 border-t border-[var(--color-ink-800)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[var(--color-steel-400)]">
              <div>
                Author: <span className="text-white font-medium">{article.author.name}</span> ({article.author.title})
              </div>
              <div>
                Technical Review: <span className="text-white font-medium">{article.reviewer.name}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] text-white border border-[var(--color-ink-700)] transition-colors focus-visible"
                aria-label="Share article link"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[var(--color-steel-300)]" />
                    <span>Share Guide</span>
                  </>
                )}
              </button>

              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] text-white border border-[var(--color-ink-700)] transition-colors focus-visible"
                aria-label="Print article"
              >
                <Printer className="w-3.5 h-3.5 text-[var(--color-steel-300)]" />
                <span>Print PDF</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Column: Sticky Table of Contents & Cross-links (Desktop) */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="lg:sticky lg:top-20 space-y-6">
              {/* Table of Contents Card */}
              <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] shadow-xs">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold pb-3 border-b border-[var(--border-subtle)]">
                  <Layers className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <span>Dossier Outline</span>
                </div>

                <nav className="mt-4 space-y-1" aria-label="Table of Contents">
                  {article.sections.map((sec) => {
                    const isActive = activeSection === sec.id;
                    return (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        onClick={() => setActiveSection(sec.id)}
                        className={`flex items-start gap-2.5 px-3 py-2 text-xs transition-colors rounded-none ${
                          isActive
                            ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-semibold border-l-2 border-[var(--color-petrol-600)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-sunken)]"
                        }`}
                      >
                        <span className="font-mono text-[11px] text-[var(--color-steel-500)] shrink-0">
                          {sec.sectionNumber}
                        </span>
                        <span className="line-clamp-2">{sec.title}</span>
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Author & Metallurgical Assurance Card */}
              <div className="p-6 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <span>Clinical Assurance</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {article.author.name}
                    </div>
                    <div className="text-[var(--text-muted)] font-mono text-[11px]">
                      {article.author.title}
                    </div>
                    <div className="text-[var(--color-steel-500)] font-mono text-[10px] mt-0.5">
                      {article.author.credentials}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)]">
                    <div className="font-semibold text-[var(--text-primary)]">
                      Reviewed by {article.reviewer.name}
                    </div>
                    <div className="text-[var(--text-muted)] font-mono text-[11px]">
                      {article.reviewer.certification || article.reviewer.credentials}
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Catalog Specimen Rail */}
              <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-4">
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold pb-2 border-b border-[var(--border-subtle)]">
                  <span>Related Instruments</span>
                  <Award className="w-3.5 h-3.5 text-[var(--color-tungsten-600)]" />
                </div>

                <div className="space-y-4">
                  {article.relatedInstruments.map((instrument) => (
                    <div
                      key={instrument.sku}
                      className="p-3 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] hover:border-[var(--color-petrol-500)] transition-colors space-y-2 group"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-[var(--color-steel-500)]">{instrument.sku}</span>
                        <span className="text-[var(--color-petrol-600)]">{instrument.category}</span>
                      </div>

                      <h4 className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--color-petrol-700)] transition-colors leading-snug">
                        {instrument.name}
                      </h4>

                      <div className="text-[10px] font-mono text-[var(--text-muted)]">
                        {instrument.material} · {instrument.finish}
                      </div>

                      <a
                        href="/quote"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--color-petrol-600)] hover:underline pt-1 font-semibold"
                      >
                        <span>Request Specimen Quote</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Article Content & Data Tables */}
          <article className="lg:col-span-8 space-y-12">
            {article.sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 space-y-6 pb-8 border-b border-[var(--border-subtle)] last:border-b-0"
              >
                <Reveal variant="fade" delay={0.05 * idx}>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-petrol-600)] font-semibold">
                      <span>{section.sectionNumber}</span>
                      <span className="text-[var(--color-steel-400)]">/</span>
                      <span>TECHNICAL CLAUSE</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
                      {section.title}
                    </h2>
                  </div>
                </Reveal>

                {/* Paragraphs */}
                <div className="space-y-4 text-sm sm:text-base text-[var(--text-secondary)] font-light leading-relaxed">
                  {section.content.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>

                {/* Optional Callout Box */}
                {section.callout && (
                  <div
                    className={`p-5 border-l-4 my-6 ${
                      section.callout.type === "warning"
                        ? "bg-amber-500/10 border-amber-600 text-[var(--text-primary)]"
                        : section.callout.type === "metallurgy"
                        ? "bg-[var(--color-petrol-50)] border-[var(--color-petrol-600)] text-[var(--text-primary)]"
                        : "bg-[var(--surface-sunken)] border-[var(--color-steel-500)] text-[var(--text-primary)]"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-heading font-bold text-sm text-[var(--text-primary)] mb-1">
                      {section.callout.type === "warning" ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[var(--color-petrol-600)] shrink-0" />
                      )}
                      <span>{section.callout.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {section.callout.text}
                    </p>
                  </div>
                )}

                {/* Optional Data Table */}
                {section.table && (
                  <div className="my-6 space-y-2">
                    <div className="text-xs font-mono text-[var(--color-steel-600)] uppercase tracking-wider font-semibold">
                      {section.table.caption}
                    </div>

                    <div className="overflow-x-auto border border-[var(--border-default)]">
                      <table className="w-full text-left text-xs font-mono border-collapse">
                        <thead>
                          <tr className="bg-[var(--surface-sunken)] border-b border-[var(--border-default)]">
                            {section.table.headers.map((hdr, hIdx) => (
                              <th
                                key={hIdx}
                                className="p-3 font-semibold text-[var(--text-primary)] uppercase tracking-wider"
                              >
                                {hdr}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--surface)]">
                          {section.table.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="hover:bg-[var(--color-petrol-50)] transition-colors"
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3 ${
                                    cIdx === 0
                                      ? "font-semibold text-[var(--text-primary)]"
                                      : "text-[var(--text-secondary)]"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Bottom Conversion & Quote Callout */}
            <div className="pt-6">
              <div className="p-8 sm:p-10 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden">
                <div className="relative z-10 max-w-xl space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-tungsten-400)] font-semibold">
                    <Award className="w-4 h-4" />
                    <span>CLINICAL PROCUREMENT & TENDER DESK</span>
                  </div>

                  <h3 className="text-2xl font-bold font-heading tracking-tight">
                    Equip Your Theater with Certified Surgical Metallurgy.
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--color-steel-300)] font-light leading-relaxed">
                    All instruments referenced in this whitepaper are available for clinical trials, hospital tender evaluation, and wholesale OEM production directly from Sialkot.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href="/quote"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Request Quote / Evaluation Set</span>
                    </a>
                    <a
                      href="/resources"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-transparent hover:bg-white/10 text-white border border-white/20 text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                    >
                      <span>Return to Technical Library</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
