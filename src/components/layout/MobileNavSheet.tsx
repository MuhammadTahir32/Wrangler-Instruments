import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CLINICAL_SPECIALTY_COLUMNS,
  PRIMARY_NAV_LINKS,
} from "./nav-data";

export interface MobileNavSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

/**
 * Mobile Navigation Drawer Sheet
 * Features touch-friendly tap targets (>= 44px), expandable category accordions,
 * direct contact endpoints, and compliance credentials.
 */
export function MobileNavSheet({
  isOpen,
  onClose,
  onOpenSearch,
}: MobileNavSheetProps): React.JSX.Element | null {
  const [expandedSpecialty, setExpandedSpecialty] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleSpecialty = (title: string): void => {
    setExpandedSpecialty((prev) => (prev === title ? null : title));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Drawer"
      className="fixed inset-0 z-50 flex lg:hidden"
    >
      {/* Dimmed Backdrop Scrim */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Sheet Container */}
      <div className="relative ml-auto w-full max-w-sm sm:max-w-md h-full bg-[var(--color-ink-950)] text-[var(--color-steel-100)] border-l border-[var(--color-ink-800)] flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-5 border-b border-[var(--color-ink-800)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/brand/wrangler-logo-white.png"
              alt="Wrangler Surgical Instruments"
              className="h-8 w-auto object-contain"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-2 rounded-sm text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-900)] transition-colors focus-visible"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Search Trigger within Drawer */}
        <div className="px-5 py-3 border-b border-[var(--color-ink-800)] bg-[var(--color-ink-900)]/40">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-sm bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-xs text-[var(--color-steel-400)] hover:text-white hover:border-[var(--color-steel-700)] transition-colors focus-visible"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--color-petrol-400)]" />
              <span>Search surgical instruments...</span>
            </span>
            <kbd className="font-mono text-[10px] bg-[var(--color-ink-800)] px-1.5 py-0.5 rounded text-[var(--color-steel-300)]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          {/* Main Navigation Links */}
          <nav aria-label="Mobile Menu Links" className="space-y-1">
            {PRIMARY_NAV_LINKS.map((link) => {
              if (link.hasMegaMenu) {
                return (
                  <div key={link.label} className="border-b border-[var(--color-ink-800)] pb-2 mb-2">
                    <button
                      type="button"
                      onClick={() => toggleSpecialty("catalog-root")}
                      className="w-full flex items-center justify-between py-3 text-sm font-semibold text-white tracking-wide hover:text-[var(--color-petrol-300)] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span>{link.label}</span>
                        <span className="text-[10px] font-mono text-[var(--color-tungsten-400)] bg-[var(--color-tungsten-700)]/30 px-1.5 py-0.5 rounded">
                          28 CATEGORIES
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          expandedSpecialty === "catalog-root" ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Expandable Category Specialties */}
                    {expandedSpecialty === "catalog-root" && (
                      <div className="pl-2 pr-1 pt-1 pb-3 space-y-4 animate-in fade-in duration-150">
                        {CLINICAL_SPECIALTY_COLUMNS.map((spec) => (
                          <div key={spec.title} className="space-y-1.5 border-l-2 border-[var(--color-petrol-700)] pl-3">
                            <div className="text-[11px] font-mono uppercase text-[var(--color-petrol-400)] font-semibold">
                              {spec.title}
                            </div>
                            <div className="space-y-1">
                              {spec.items.slice(0, 5).map((item) => (
                                <a
                                  key={item.slug}
                                  href={`/products?category=${item.slug}`}
                                  onClick={onClose}
                                  className="block py-1 text-xs text-[var(--color-steel-300)] hover:text-white"
                                >
                                  {item.name}
                                </a>
                              ))}
                              {spec.items.length > 5 && (
                                <a
                                  href="/products"
                                  onClick={onClose}
                                  className="inline-flex items-center gap-1 text-[11px] text-[var(--color-petrol-300)] pt-0.5 hover:underline"
                                >
                                  <span>+{spec.items.length - 5} more</span>
                                  <ChevronRight className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}

                        <a
                          href="/products"
                          onClick={onClose}
                          className="block text-center py-2 px-3 rounded-sm bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-xs text-[var(--color-petrol-300)] font-medium hover:bg-[var(--color-ink-800)]"
                        >
                          View Complete Master Index →
                        </a>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={onClose}
                  className="flex items-center justify-between py-3 text-sm font-medium text-[var(--color-steel-200)] hover:text-white border-b border-[var(--color-ink-800)] last:border-b-0 transition-colors"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-[var(--color-steel-500)]" />
                </a>
              );
            })}
          </nav>

          {/* Primary Action Button */}
          <div className="pt-2">
            <a
              href="/quote"
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold tracking-wider uppercase transition-colors shadow-md focus-visible"
            >
              <FileText className="w-4 h-4" />
              <span>Request Quotation (RFQ)</span>
            </a>
          </div>

          {/* Sialkot Operating Contacts */}
          <div className="pt-4 border-t border-[var(--color-ink-800)] space-y-3">
            <div className="eyebrow text-[var(--color-steel-400)] text-[10px]">
              DIRECT EXPORT & FORGE DESK
            </div>
            <div className="space-y-2 text-xs text-[var(--color-steel-300)] font-mono">
              <a
                href="tel:+92523550123"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>+92 52 3550123 (Works)</span>
              </a>
              <a
                href="mailto:export@wranglersurgical.com"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>export@wranglersurgical.com</span>
              </a>
              <div className="flex items-start gap-2 text-[var(--color-steel-400)] text-[11px] font-sans">
                <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)] mt-0.5 shrink-0" />
                <span>Sambrial Road, Sialkot 51310, Punjab, Pakistan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer with Regulatory Badges */}
        <div className="p-4 border-t border-[var(--color-ink-800)] bg-[var(--color-ink-900)] text-[10px] font-mono text-[var(--color-steel-400)]">
          <div className="flex items-center gap-1.5 text-[var(--color-petrol-300)] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ISO 13485:2016 · CE MDR Class Ir</span>
          </div>
          <div>US FDA Registered · UKCA Medical Devices</div>
        </div>
      </div>
    </div>
  );
}
