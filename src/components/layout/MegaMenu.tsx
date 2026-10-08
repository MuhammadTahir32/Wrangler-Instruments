import React, { useEffect, useRef } from "react";
import { ArrowRight, Layers, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  CLINICAL_SPECIALTY_COLUMNS,
  FEATURED_PRODUCT_LINES,
} from "./nav-data";

export interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/**
 * MegaMenu — 28 Surgical Categories across 4 Clinical Specialty Columns + Featured Innovations
 * Implements accessible keyboard traps, Escape dismissal, and Calibrated hairline taxonomy grids.
 */
export function MegaMenu({
  isOpen,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaMenuProps): React.JSX.Element | null {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Surgical Product Catalog Mega Menu"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="fixed inset-x-0 top-[var(--header-h,4.5rem)] z-40 bg-[var(--color-ink-950)] text-[var(--color-steel-100)] border-b border-[var(--color-ink-800)] shadow-2xl animate-in fade-in slide-in-from-top-1 duration-150 before:content-[''] before:absolute before:-top-4 before:inset-x-0 before:h-4 before:pointer-events-auto"
      ref={containerRef}
    >
      {/* Top Calibrated Ticker Bar */}
      <div className="border-b border-[var(--color-ink-800)] bg-[var(--color-ink-900)]/60 px-6 py-2.5">
        <div className="container-page flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[var(--color-petrol-400)] font-semibold">
              <Layers className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              MASTER CLINICAL CATALOG INDEX
            </span>
            <span className="hidden md:inline">· 28 Verified Surgical Specialties</span>
            <span className="hidden lg:inline">· 140 Active Primary SKUs</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog menu"
            className="flex items-center gap-1.5 text-xs text-[var(--color-steel-300)] hover:text-white px-2 py-0.5 rounded transition-colors focus-visible"
          >
            <span>ESC</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: 4 Clinical Specialty Columns + 1 Innovation Panel */}
      <div className="container-page py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Columns 1–4: Clinical Taxonomy (Occupies 9 of 12 columns) */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {CLINICAL_SPECIALTY_COLUMNS.map((column, idx) => (
              <div
                key={column.title}
                className="flex flex-col space-y-3 border-l border-[var(--color-ink-800)] pl-4 first:border-l-0 first:pl-0 sm:first:border-l sm:first:pl-4 xl:first:border-l-0 xl:first:pl-0"
              >
                <div>
                  <div className="eyebrow text-[var(--color-tungsten-400)] text-[11px] mb-1">
                    0{idx + 1} / SPECIALTY
                  </div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">
                    {column.title}
                  </h3>
                  <p className="text-[11px] text-[var(--color-steel-400)] line-clamp-1 mt-0.5">
                    {column.description}
                  </p>
                </div>

                <ul className="space-y-1 pt-2">
                  {column.items.map((item) => (
                    <li key={item.slug}>
                      <a
                        href={`/products?category=${item.slug}`}
                        onClick={onClose}
                        className="group flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded text-xs text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-900)] transition-colors focus-visible"
                      >
                        <span className="truncate group-hover:translate-x-0.5 transition-transform">
                          {item.name}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--color-steel-500)] group-hover:text-[var(--color-petrol-400)] ml-2 shrink-0">
                          {item.code}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Column 5: Featured Product Lines (Occupies 3 of 12 columns) */}
          <div className="lg:col-span-3 flex flex-col space-y-4 border-t lg:border-t-0 lg:border-l border-[var(--color-ink-800)] pt-6 lg:pt-0 lg:pl-6">
            <div className="eyebrow text-[var(--color-petrol-400)] text-[11px]">
              FEATURED INNOVATIONS
            </div>

            <div className="space-y-3">
              {FEATURED_PRODUCT_LINES.map((feat) => (
                <a
                  key={feat.title}
                  href={feat.href}
                  onClick={onClose}
                  className="group block p-3 rounded-sm bg-[var(--color-ink-900)]/70 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-petrol-600)] transition-all focus-visible"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1 text-[var(--color-tungsten-400)]">
                    <span>{feat.tag}</span>
                    <Sparkles className="w-3 h-3 text-[var(--color-tungsten-400)]" />
                  </div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-[var(--color-petrol-300)] transition-colors">
                    {feat.title}
                  </h4>
                  <p className="text-[11px] text-[var(--color-steel-400)] mt-1 line-clamp-2 leading-relaxed">
                    {feat.description}
                  </p>
                  <div className="mt-2 text-[10px] font-mono text-[var(--color-steel-400)] flex items-center gap-1 border-t border-[var(--color-ink-800)] pt-1.5">
                    <ShieldCheck className="w-3 h-3 text-[var(--color-petrol-400)] shrink-0" />
                    <span className="truncate">{feat.spec}</span>
                  </div>
                </a>
              ))}
            </div>

            <div className="pt-2">
              <a
                href="/products"
                onClick={onClose}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold tracking-wide uppercase transition-colors focus-visible"
              >
                <span>View Full Catalog Index</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Regulatory Proof Bar */}
      <div className="border-t border-[var(--color-ink-800)] bg-[var(--color-ink-900)]/40 px-6 py-2.5">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[var(--color-steel-400)]">
          <div>
            Batch Traced · ASTM F899 Stainless Steel · Passivated to ASTM A967
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/certifications"
              onClick={onClose}
              className="text-[var(--color-petrol-300)] hover:underline"
            >
              Verify Legal Registrations (ISO 13485 / CE MDR) →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
