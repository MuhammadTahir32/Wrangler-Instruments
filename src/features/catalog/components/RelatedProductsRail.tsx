import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Sparkles, Check, ArrowRight } from "lucide-react";
import type { RelatedProductItem } from "../recommendations";
import { useOptionalBasket } from "@/features/basket/BasketContext";

export interface RelatedProductsRailProps {
  products: RelatedProductItem[];
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  className?: string;
}

export function RelatedProductsRail({
  products,
  title = "Related Calibrated Instruments",
  subtitle = "Matched across category taxonomy, clinical grade, length tolerances & metallurgy",
  viewAllHref,
  viewAllLabel = "View All Instruments in Category →",
  className = "",
}: RelatedProductsRailProps): React.JSX.Element | null {
  const basket = useOptionalBasket();
  const [addedSku, setAddedSku] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  if (!products || products.length === 0) {
    return null;
  }

  const handleQuickAdd = (product: RelatedProductItem): void => {
    if (basket) {
      basket.addItem(
        {
          sku: product.sku,
          slug: product.slug,
          name: product.name,
          category_name: product.category_name,
          category_slug: product.category_slug,
          clinical_grade: product.clinical_grade,
          primary_image_url: product.primary_image_url,
          length_mm: product.length_mm || 140,
          quantity: 1,
          moq: 1,
          pack_size: 1,
          price_pkr: product.min_price_pkr,
          price_usd: product.min_price_usd,
          is_cod_eligible: product.min_price_pkr != null,
          is_quote_only: product.min_price_pkr == null,
          selected_size_label: product.length_mm ? `${product.length_mm} mm` : "Standard",
        },
        true,
      );
    }
    setAddedSku(product.sku);
    setTimeout(() => {
      setAddedSku(null);
    }, 2000);
  };

  return (
    <section
      data-testid="related-products-rail"
      className={`space-y-6 pt-6 border-t border-[var(--color-steel-200)] ${className}`}
    >
      {/* 1. Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="eyebrow text-[var(--color-petrol-700)] text-xs flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
            CALIBRATED SURGICAL FACETS
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--color-steel-600)] font-sans max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        {viewAllHref && (
          <a
            href={viewAllHref}
            className="text-xs font-mono font-medium text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] transition-colors inline-flex items-center gap-1 shrink-0"
          >
            <span>{viewAllLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* 2. Grid of Calibrated Related Instrument Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((item) => {
          const isAdded = addedSku === item.sku;
          const isImageBroken = brokenImages[item.id] || !item.primary_image_url;
          const lengthMm = item.length_mm ?? 140;
          const lengthIn = (lengthMm / 25.4).toFixed(1);
          const topReason =
            item.matchReasons?.[0] || `${item.similarityScore}% Facet Match`;

          return (
            <article
              key={item.id}
              data-testid={`related-card-${item.sku}`}
              className="group flex flex-col rounded-sm border border-[var(--color-steel-200)] bg-white overflow-hidden hover:border-[var(--color-petrol-600)] hover:shadow-md transition-all duration-200"
            >
              {/* Image & Match Pill Header */}
              <Link
                to="/products/$slug"
                params={{ slug: item.slug }}
                className="relative aspect-[4/5] bg-[var(--color-steel-50)] border-b border-[var(--color-steel-100)] flex items-center justify-center p-6 overflow-hidden block group/stage cursor-pointer"
              >
                {/* Match Reason Tag */}
                <div className="absolute top-2.5 left-2.5 max-w-[80%] truncate flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-white/95 border border-[var(--color-steel-200)] text-[var(--color-petrol-700)] shadow-2xs">
                  <ShieldCheck className="w-3 h-3 text-[var(--color-petrol-600)] shrink-0" />
                  <span className="truncate">{topReason}</span>
                </div>

                {/* Score badge */}
                <div className="absolute top-2.5 right-2.5 text-[10px] font-mono font-semibold text-[var(--color-steel-700)] bg-white/95 px-1.5 py-0.5 rounded border border-[var(--color-steel-200)] shadow-2xs">
                  {item.similarityScore}%
                </div>

                {/* Instrument Specimen Image / Fallback Blueprint */}
                {!isImageBroken ? (
                  <img
                    src={item.primary_image_url!}
                    alt={item.name}
                    width={400}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="max-h-full max-w-full object-contain filter drop-shadow-xs group-hover/stage:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div
                    aria-label={`Surgical specimen plate blueprint for ${item.name}`}
                    className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-slate-50 to-slate-100/60"
                  >
                    <svg
                      className="w-20 h-20 text-[var(--color-steel-300)] mb-2"
                      viewBox="0 0 100 100"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    >
                      <path d="M50 10 L50 90 M30 30 L70 30 M35 50 L65 50 M40 70 L60 70" />
                      <circle cx="50" cy="50" r="40" strokeDasharray="3 3" />
                    </svg>
                    <span className="text-[10px] font-mono font-medium text-[var(--color-steel-500)] uppercase tracking-wider">
                      {item.sku}
                    </span>
                    <span className="text-[9px] font-mono text-[var(--color-steel-400)]">
                      Calibrated Blueprint
                    </span>
                  </div>
                )}

                {/* Calibrated Dimension Ruler Bar */}
                <div className="absolute bottom-0 inset-x-0 bg-white/90 backdrop-blur-xs border-t border-[var(--color-steel-200)] py-1 px-2 text-center">
                  <span className="font-mono text-[10px] text-[var(--color-steel-600)] tracking-tight">
                    ├── {lengthMm} mm ({lengthIn} in) ──┤
                  </span>
                </div>
              </Link>

              {/* Card Meta & Action Body */}
              <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-white">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[var(--color-petrol-700)] font-semibold">
                      {item.sku}
                    </span>
                    <span className="text-[var(--color-steel-500)] truncate max-w-[120px]">
                      {item.category_name}
                    </span>
                  </div>

                  <Link
                    to="/products/$slug"
                    params={{ slug: item.slug }}
                    className="block font-semibold text-xs text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-2 leading-snug"
                  >
                    {item.name}
                  </Link>

                  <div className="text-[10px] text-[var(--color-steel-500)] font-mono">
                    {item.clinical_grade === "operating_room"
                      ? "Operating Room (OR Grade)"
                      : "Ward & Clinic Grade"}
                  </div>
                </div>

                {/* Price & Action */}
                <div className="pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between gap-2">
                  <div className="font-mono text-xs">
                    {item.min_price_pkr != null ? (
                      <div>
                        <span className="font-bold text-[var(--color-ink-950)]">
                          PKR {item.min_price_pkr.toLocaleString()}
                        </span>
                        <div className="text-[9px] text-[var(--color-steel-500)]">
                          Domestic COD
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] font-medium text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-1.5 py-0.5 rounded-xs border border-[var(--color-petrol-200)]">
                        Wholesale RFQ
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickAdd(item)}
                    aria-label={`Add ${item.name} to quote basket`}
                    className="p-2 rounded-xs border border-[var(--color-steel-200)] text-[var(--color-steel-700)] hover:border-[var(--color-petrol-600)] hover:text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] transition-colors cursor-pointer"
                  >
                    {isAdded ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
