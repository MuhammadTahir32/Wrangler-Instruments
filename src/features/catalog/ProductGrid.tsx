import React, { useState } from "react";
import {
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  Check,
  ShoppingCart,
} from "lucide-react";
import type { CatalogProductView } from "@/types/database";

export interface ProductGridProps {
  items: CatalogProductView[];
  onAddToCart?: (item: CatalogProductView, quantity: number) => void;
}

export function ProductGrid({
  items,
  onAddToCart,
}: ProductGridProps): React.JSX.Element {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedItemSku, setAddedItemSku] = useState<string | null>(null);

  const getQuantity = (id: string, isExport: boolean): number => {
    if (quantities[id] !== undefined) return quantities[id];
    return isExport ? 10 : 1;
  };

  const handleQtyChange = (id: string, delta: number, min: number): void => {
    setQuantities((prev) => {
      const current = prev[id] ?? min;
      const next = Math.max(min, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleAction = (item: CatalogProductView): void => {
    const isExport = item.min_price_pkr == null;
    const qty = getQuantity(item.id, isExport);
    if (onAddToCart) {
      onAddToCart(item, qty);
    }
    setAddedItemSku(item.sku);
    setTimeout(() => {
      setAddedItemSku(null);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => {
        const isCod = item.min_price_pkr != null;
        const lengthMm = item.length_mm ?? 140;
        const lengthInch = (lengthMm / 25.4).toFixed(1);
        const qty = getQuantity(item.id, !isCod);
        const isAdded = addedItemSku === item.sku;

        return (
          <article
            key={item.id}
            data-testid={`product-card-${item.sku}`}
            className="group flex flex-col rounded-sm border border-[var(--color-steel-200)] bg-white overflow-hidden hover:border-[var(--color-petrol-600)] hover:shadow-md transition-all duration-200"
          >
            {/* 1. Specimen Card Image Stage (4:5 Aspect Ratio) */}
            <div className="relative aspect-[4/5] bg-[var(--color-steel-50)] border-b border-[var(--color-steel-100)] flex items-center justify-center p-6 overflow-hidden">
              {/* Top Left: Grade Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-white/95 border border-[var(--color-steel-200)] text-[var(--color-petrol-700)] shadow-2xs">
                <ShieldCheck className="w-3 h-3 text-[var(--color-petrol-600)]" />
                <span>
                  {item.clinical_grade === "operating_room"
                    ? "Val OR Grade"
                    : item.clinical_grade === "student_training"
                      ? "SUSI Training"
                      : "Surgical Grade"}
                </span>
              </div>

              {/* Top Right: Regulatory Pill */}
              <div className="absolute top-3 right-3 text-[10px] font-mono text-[var(--color-steel-600)] bg-white/90 px-1.5 py-0.5 rounded border border-[var(--color-steel-200)] shadow-2xs">
                {item.mdr_class === "class_ir" ? "MDR Class Ir" : "MDR Class I"}
              </div>

              {/* Center: Isolated Specimen Photo */}
              {item.primary_image_url ? (
                <img
                  src={item.primary_image_url}
                  alt={item.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="text-center text-[var(--color-steel-400)] font-mono text-xs">
                  [ Calibrated Specimen Plate ]
                </div>
              )}

              {/* Bottom Hairline Dimension Calibrator Bar */}
              <div className="absolute inset-x-0 bottom-0 py-1 px-3 bg-white/90 border-t border-[var(--color-steel-100)] flex items-center justify-between text-[10px] font-mono text-[var(--color-steel-600)]">
                <span>├── Calibrated DIN ──┤</span>
                <span>
                  {lengthMm} mm ({lengthInch} in)
                </span>
              </div>
            </div>

            {/* 2. Metadata Block */}
            <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-petrol-700)] mb-1">
                  <span className="font-semibold">{item.sku}</span>
                  <span className="text-[var(--color-steel-500)] text-[10px] uppercase truncate max-w-[120px]">
                    {item.category_name}
                  </span>
                </div>

                <h3 className="font-semibold text-sm text-[var(--color-ink-950)] line-clamp-2 group-hover:text-[var(--color-petrol-700)] transition-colors">
                  {item.name}
                </h3>

                {/* Core Spec Pill */}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="inline-block px-1.5 py-0.5 rounded-2xs bg-[var(--color-steel-100)] text-[10px] font-mono text-[var(--color-steel-700)]">
                    {item.material_grade}
                  </span>
                  {item.tip_config && (
                    <span className="inline-block px-1.5 py-0.5 rounded-2xs bg-[var(--color-petrol-50)] text-[10px] font-mono text-[var(--color-petrol-800)] truncate max-w-[130px]">
                      {item.tip_config}
                    </span>
                  )}
                </div>
              </div>

              {/* 3. Pricing & Sourcing Action Bar */}
              <div className="pt-2 border-t border-[var(--color-steel-100)] space-y-2.5">
                <div className="flex items-baseline justify-between text-xs font-mono">
                  {isCod ? (
                    <>
                      <span className="font-bold text-sm text-[var(--color-ink-950)]">
                        PKR {item.min_price_pkr?.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[var(--color-petrol-700)] font-sans font-medium">
                        COD In Stock
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[var(--color-steel-700)] text-xs font-medium">
                        Wholesale RFQ
                      </span>
                      <span className="text-[10px] text-[var(--color-steel-500)]">
                        MOQ: 10 units
                      </span>
                    </>
                  )}
                </div>

                {/* Inline Quantity Controls & Action Button */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded border border-[var(--color-steel-200)] bg-[var(--color-steel-50)]">
                    <button
                      type="button"
                      onClick={() => handleQtyChange(item.id, -1, isCod ? 1 : 10)}
                      aria-label="Decrease quantity"
                      className="px-2 py-1.5 text-xs text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 py-1 text-xs font-mono font-semibold min-w-8 text-center text-[var(--color-ink-950)]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQtyChange(item.id, 1, isCod ? 1 : 10)}
                      aria-label="Increase quantity"
                      className="px-2 py-1.5 text-xs text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAction(item)}
                    aria-label={isCod ? `Add ${item.name} to order` : `Add ${item.name} to quote dossier`}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded text-xs font-mono font-medium transition-all shadow-2xs cursor-pointer ${
                      isAdded
                        ? "bg-[var(--color-petrol-800)] text-white"
                        : "bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] active:scale-98"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : isCod ? (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add ({qty})</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>+ RFQ ({qty})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
