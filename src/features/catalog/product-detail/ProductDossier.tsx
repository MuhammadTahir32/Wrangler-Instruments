import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  FileSpreadsheet,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  MessageCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import type { ProductDetailView, ProductVariantItem } from "@/lib/catalog";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";

export interface ProductDossierProps {
  product: ProductDetailView;
  selectedVariant: ProductVariantItem;
  onVariantChange: (variant: ProductVariantItem) => void;
  onAddToQuote?: (variant: ProductVariantItem, quantity: number) => void;
}

export function ProductDossier({
  product,
  selectedVariant,
  onVariantChange,
  onAddToQuote,
}: ProductDossierProps): React.JSX.Element {
  const [quantity, setQuantity] = useState<number>(selectedVariant.moq || 10);
  const [isAdded, setIsAdded] = useState(false);

  const handleQuantityChange = (newQty: number): void => {
    const minMoq = selectedVariant.moq || 1;
    setQuantity(Math.max(minMoq, newQty));
  };

  const handleAddSubmit = (): void => {
    if (onAddToQuote) {
      onAddToQuote(selectedVariant, quantity);
    }
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* 1. Clinical Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-mono text-[var(--color-steel-600)]"
      >
        <Link to="/" className="hover:text-[var(--color-petrol-600)] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          to="/products"
          search={DEFAULT_CATALOG_SEARCH}
          className="hover:text-[var(--color-petrol-600)] transition-colors"
        >
          Catalog
        </Link>
        <span>/</span>
        <Link
          to="/products"
          search={{ ...DEFAULT_CATALOG_SEARCH, category: product.category_slug }}
          className="hover:text-[var(--color-petrol-600)] transition-colors capitalize"
        >
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-[var(--color-ink-950)] font-semibold truncate max-w-[200px]">
          {selectedVariant.sku}
        </span>
      </nav>

      {/* 2. Header & Title Block */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] border border-[var(--color-steel-200)]">
            SKU: {selectedVariant.sku}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-500)]">
            {product.specialty_name || "Specialized Surgery"}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--color-ink-950)]">
          {product.name}
        </h1>

        <p className="text-sm font-mono text-[var(--color-petrol-700)]">
          {selectedVariant.length_mm} mm · {selectedVariant.tip_style} · {product.material_grade}
        </p>

        <p className="text-xs sm:text-sm text-[var(--color-steel-600)] leading-relaxed pt-1">
          {product.description}
        </p>
      </div>

      {/* 3. Regulatory Trust Badges Bar */}
      <div
        className="flex flex-wrap items-center gap-2 pt-1"
        role="group"
        aria-label="Quality and regulatory certifications"
      >
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] text-xs font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span>CE MDR Class Ir Reusable</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-steel-100)] text-[var(--color-ink-900)] border border-[var(--color-steel-200)] text-xs font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-steel-600)]" />
          <span>ISO 13485:2016 Certified</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-steel-50)] text-[var(--color-tungsten-600)] border border-[var(--color-steel-300)] text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-tungsten-500)]" />
          <span>DIN EN ISO 7153-1 Steel</span>
        </div>
      </div>

      {/* 4. Variant / Size Selector */}
      {product.variants.length > 1 && (
        <div className="space-y-2 pt-2 border-t border-[var(--color-steel-200)]">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-[var(--color-ink-950)]">
              Calibrated Size Specification:
            </span>
            <span className="text-[var(--color-petrol-700)]">
              {selectedVariant.size_label}
            </span>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Instrument size variants"
          >
            {product.variants.map((v) => {
              const isSelected = v.sku === selectedVariant.sku;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onVariantChange(v)}
                  className={`px-3 py-2 rounded text-xs font-mono transition-all flex items-center gap-2 border ${
                    isSelected
                      ? "border-[var(--color-petrol-600)] bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-semibold shadow-2xs"
                      : "border-[var(--color-steel-200)] bg-white text-[var(--color-steel-700)] hover:border-[var(--color-steel-400)]"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />}
                  <span>{v.size_label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Procurement & Pricing Decision Box */}
      <div className="rounded-sm border border-[var(--color-steel-200)] bg-white p-5 space-y-5 shadow-2xs">
        {/* Track A: Global Wholesale Export Procurement */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-500)] block">
                Procurement Channel
              </span>
              <span className="text-base font-bold text-[var(--color-ink-950)]">
                Wholesale Institutional Export (RFQ)
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-500)] block">
                Minimum Batch (MOQ)
              </span>
              <span className="text-xs font-mono font-bold text-[var(--color-petrol-700)]">
                {selectedVariant.moq} Units
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[var(--color-steel-600)] bg-[var(--color-steel-50)] p-2.5 rounded">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[var(--color-steel-400)]" />
              Lead Time: 10–14 days
            </span>
            <span>•</span>
            <span>Private Label available from 50 units</span>
          </div>

          {/* Quantity Selector & Add to Quote Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            {/* Stepper Widget */}
            <div className="flex items-center border border-[var(--color-steel-300)] rounded bg-white overflow-hidden shrink-0 h-11">
              <button
                type="button"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= (selectedVariant.moq || 1)}
                aria-label="Decrease quantity"
                className="w-10 h-full flex items-center justify-center text-[var(--color-steel-600)] hover:bg-[var(--color-steel-100)] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                min={selectedVariant.moq || 1}
                value={quantity}
                onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || selectedVariant.moq || 1)}
                aria-label="Quantity of instruments"
                className="w-16 h-full text-center text-xs font-mono font-bold border-none outline-none text-[var(--color-ink-950)]"
              />
              <button
                type="button"
                onClick={() => handleQuantityChange(quantity + 1)}
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center text-[var(--color-steel-600)] hover:bg-[var(--color-steel-100)]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={handleAddSubmit}
              className={`flex-1 h-11 px-4 rounded text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                isAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white"
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added {quantity} Units to Dossier</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Add {quantity} Units to Quote Dossier</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Track B: Domestic Pakistan COD (If SKU Enabled) */}
        {selectedVariant.is_cod_eligible && selectedVariant.price_pkr != null && (
          <div className="pt-4 border-t border-[var(--color-steel-200)] space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-500)] block">
                  Domestic Pakistan Supply
                </span>
                <span className="text-sm font-bold text-[var(--color-ink-950)] font-mono">
                  PKR {selectedVariant.price_pkr.toLocaleString()} / unit
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase text-emerald-600 font-bold block">
                  ● In Stock Lahore/Sialkot
                </span>
                <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                  Dispatches within 24h
                </span>
              </div>
            </div>

            <Link
              to="/domestic-cod"
              search={{ sku: selectedVariant.sku }}
              className="w-full py-2.5 px-3 rounded text-xs font-mono font-medium border border-[var(--color-tungsten-500)] bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-700)] hover:bg-[var(--color-tungsten-100)] transition-colors flex items-center justify-center gap-2"
            >
              <Truck className="w-3.5 h-3.5 text-[var(--color-tungsten-600)]" />
              <span>Order via Domestic Cash on Delivery (Pakistan)</span>
            </Link>
          </div>
        )}

        {/* Direct Institutional WhatsApp Concierge */}
        <div className="pt-2">
          <a
            href={`https://wa.me/923000000000?text=Inquiry%20regarding%20SKU%20${encodeURIComponent(selectedVariant.sku)}%20(${encodeURIComponent(product.name)})`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 rounded text-xs font-mono text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] transition-colors flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Request Sample or Institutional Consultation on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
