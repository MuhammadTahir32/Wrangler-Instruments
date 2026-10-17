import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Sparkles, Check } from "lucide-react";
import type { CatalogProductView } from "@/types/database";

export interface ProductGridProps {
  items: CatalogProductView[];
  onAddToCart?: (item: CatalogProductView, quantity: number) => void;
}

export function ProductGrid({
  items,
  onAddToCart,
}: ProductGridProps): React.JSX.Element {
  const [addedSku, setAddedSku] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const handleAction = (item: CatalogProductView): void => {
    if (onAddToCart) {
      onAddToCart(item, 1);
    }
    setAddedSku(item.sku);
    setTimeout(() => {
      setAddedSku(null);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => {
        const isCod = item.min_price_pkr != null;
        const lengthMm = item.length_mm ?? 140;
        const isAdded = addedSku === item.sku;
        const isImageBroken = brokenImages[item.id] || !item.primary_image_url;

        return (
          <article
            key={item.id}
            data-testid={`product-card-${item.sku}`}
            className="group flex flex-col rounded-sm border border-[var(--color-steel-200)] bg-white overflow-hidden hover:border-[var(--color-petrol-600)] hover:shadow-md transition-all duration-200"
          >
            {/* 1. Specimen Card Image Stage (4:5 Aspect Ratio) */}
            <Link
              to="/products/$slug"
              params={{ slug: item.slug }}
              className="relative aspect-[4/5] bg-[var(--color-steel-50)] border-b border-[var(--color-steel-100)] flex items-center justify-center p-6 overflow-hidden block group/stage cursor-pointer"
            >
              {/* Top Left: Grade Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-white/90 border border-[var(--color-steel-200)] text-[var(--color-petrol-700)] shadow-2xs">
                <ShieldCheck className="w-3 h-3 text-[var(--color-petrol-600)]" />
                <span>{item.clinical_grade === "operating_room" ? "Val OR Grade" : "Surgical Grade"}</span>
              </div>

              {/* Top Right: Regulatory Pill */}
              <div className="absolute top-3 right-3 text-[10px] font-mono text-[var(--color-steel-600)] bg-white/90 px-1.5 py-0.5 rounded border border-[var(--color-steel-200)] shadow-2xs">
                {item.mdr_class === "class_ir" ? "MDR Class Ir" : "MDR Class I"}
              </div>

              {/* Center: Instrument Image with Automatic Graceful Fallback */}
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
                  className="max-h-full max-w-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-4 select-none">
                  <div className="w-14 h-14 rounded-full border border-dashed border-[var(--color-steel-300)] flex items-center justify-center text-[var(--color-steel-400)] mb-2 group-hover:border-[var(--color-petrol-400)] transition-colors">
                    <span className="font-mono text-[10px] text-[var(--color-steel-500)]">4:5</span>
                  </div>
                  <span className="font-mono text-xs text-[var(--color-steel-500)] font-medium">
                    [ Calibrated Specimen Plate ]
                  </span>
                  <span className="font-mono text-[10px] text-[var(--color-steel-400)] mt-0.5">
                    DIN EN ISO 7153-1
                  </span>
                </div>
              )}

              {/* Bottom Hairline Dimension Calibrator Bar (Single line, no wrap) */}
              <div className="absolute inset-x-0 bottom-0 py-1 px-3 bg-white/80 border-t border-[var(--color-steel-100)] flex items-center justify-between text-[10px] font-mono text-[var(--color-steel-500)] whitespace-nowrap">
                <span>├── Calibrated DIN ──┤</span>
                <span>{lengthMm} mm</span>
              </div>
            </Link>

            {/* 2. Metadata Block */}
            <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-petrol-700)] mb-1">
                  <Link
                    to="/products/$slug"
                    params={{ slug: item.slug }}
                    className="font-semibold hover:underline"
                  >
                    {item.sku}
                  </Link>
                  <span className="text-[var(--color-steel-500)] text-[10px] uppercase">
                    {item.category_name}
                  </span>
                </div>

                <h2 className="font-semibold text-sm text-[var(--color-ink-950)] line-clamp-2 group-hover:text-[var(--color-petrol-700)] transition-colors">
                  <Link
                    to="/products/$slug"
                    params={{ slug: item.slug }}
                    className="hover:underline"
                  >
                    {item.name}
                  </Link>
                </h2>

                <p className="text-[11px] text-[var(--color-steel-500)] line-clamp-2 mt-1">
                  {item.description}
                </p>
              </div>

              {/* 3. Pricing & Sourcing Action Bar */}
              <div className="pt-2 border-t border-[var(--color-steel-100)] space-y-2.5">
                <div className="flex items-baseline justify-between text-xs font-mono">
                  {isCod ? (
                    <>
                      <span className="font-bold text-[var(--color-ink-950)]">
                        PKR {item.min_price_pkr?.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[var(--color-petrol-700)] font-sans">
                        COD In Stock
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[var(--color-steel-600)] text-[11px]">
                        Wholesale RFQ
                      </span>
                      <span className="text-[10px] text-[var(--color-steel-400)]">
                        MOQ: 10 units
                      </span>
                    </>
                  )}
                </div>

                {/* Clean Full-Width Action Button */}
                {onAddToCart ? (
                  <button
                    type="button"
                    onClick={() => handleAction(item)}
                    aria-label={`Add ${item.name} to quote dossier`}
                    className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded text-xs font-mono font-medium transition-colors shadow-2xs cursor-pointer ${
                      isAdded
                        ? "bg-[var(--color-petrol-800)] text-white"
                        : "bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)]"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to Dossier</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Add to Quote Dossier</span>
                      </>
                    )}
                  </button>
                ) : (
                  <Link
                    to="/quote"
                    search={{ sku: item.sku }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded text-xs font-mono font-medium bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Add to Quote Dossier</span>
                  </Link>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
