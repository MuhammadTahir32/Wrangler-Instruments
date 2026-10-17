import React, { useState } from "react";
import { Check, FileSpreadsheet } from "lucide-react";
import type { ProductDetailView, ProductVariantItem } from "@/lib/catalog";

export interface StickyMobileActionBarProps {
  product: ProductDetailView;
  selectedVariant: ProductVariantItem;
  onAddToQuote?: (variant: ProductVariantItem, quantity: number) => void;
}

export function StickyMobileActionBar({
  product,
  selectedVariant,
  onAddToQuote,
}: StickyMobileActionBarProps): React.JSX.Element {
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = (): void => {
    if (onAddToQuote) {
      onAddToQuote(selectedVariant, selectedVariant.moq || 10);
    }
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  const thumbnail = product.images_gallery[0]?.url || product.primary_image_url || undefined;

  return (
    <div
      role="region"
      aria-label="Mobile quick procurement action"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[var(--color-steel-200)] p-3 shadow-lg flex items-center justify-between gap-3"
    >
      {/* Thumbnail & SKU */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-11 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] shrink-0 overflow-hidden p-0.5">
          <img
            src={thumbnail}
            alt={product.name}
            width={36}
            height={44}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-bold text-[var(--color-petrol-700)] truncate">
            {selectedVariant.sku}
          </div>
          <div className="text-[11px] font-semibold text-[var(--color-ink-950)] truncate">
            {product.name}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleAdd}
        className={`px-4 py-2.5 rounded text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 shadow-xs ${
          isAdded
            ? "bg-emerald-600 text-white"
            : "bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white"
        }`}
      >
        {isAdded ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>Added</span>
          </>
        ) : (
          <>
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Add to RFQ</span>
          </>
        )}
      </button>
    </div>
  );
}
