import React, { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { CatalogProductView } from "@/types/database";
import type { ProductDetailView, ProductVariantItem } from "@/lib/catalog";
import { ProductGallery } from "./ProductGallery";
import { ProductDossier } from "./ProductDossier";
import { ProductSpecTabs } from "./ProductSpecTabs";
import { StickyMobileActionBar } from "./StickyMobileActionBar";
import { ProductGrid } from "../ProductGrid";
import { useBasket } from "@/features/basket/BasketContext";

export interface ProductDetailPageProps {
  product: ProductDetailView;
  relatedProducts?: CatalogProductView[];
  initialVariantSku?: string;
  onAddToQuote?: (variant: ProductVariantItem, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts = [],
  initialVariantSku,
  onAddToQuote,
}: ProductDetailPageProps): React.JSX.Element {
  const navigate = useNavigate({ from: "/products/$slug" });

  const fallbackVariant: ProductVariantItem = product.variants[0] || {
    id: `var-${product.sku}`,
    sku: product.sku,
    name: product.name,
    size_label: `${product.length_mm || 140} mm`,
    length_mm: product.length_mm || 140,
    length_inch: Number(((product.length_mm || 140) / 25.4).toFixed(2)),
    tip_style: "Standard",
    price_pkr: product.min_price_pkr,
    price_usd: product.min_price_usd,
    is_cod_eligible: false,
    is_quote_only: true,
    moq: 10,
    pack_size: 1,
    stock_status: "in_stock",
  };

  const initialVariant =
    (initialVariantSku
      ? product.variants.find((v) => v.sku.toLowerCase() === initialVariantSku.toLowerCase())
      : undefined) || fallbackVariant;

  const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem>(initialVariant);

  // Sync if initialVariantSku changes from URL
  useEffect(() => {
    if (initialVariantSku) {
      const found = product.variants.find(
        (v) => v.sku.toLowerCase() === initialVariantSku.toLowerCase()
      );
      if (found) {
        setSelectedVariant(found);
      }
    }
  }, [initialVariantSku, product.variants]);

  const handleVariantChange = (variant: ProductVariantItem): void => {
    setSelectedVariant(variant);
    void navigate({
      search: (prev) => ({
        ...prev,
        v: variant.sku,
      }),
    });
  };

  let basket: ReturnType<typeof useBasket> | null = null;
  try {
    basket = useBasket();
  } catch {
    // In isolated component tests without BasketProvider
  }

  const handleAddToQuote = (variant: ProductVariantItem, quantity: number): void => {
    if (onAddToQuote) {
      onAddToQuote(variant, quantity);
    }
    if (basket) {
      basket.addItem({
        sku: variant.sku,
        slug: product.slug,
        name: product.name,
        category_name: product.category_name,
        category_slug: product.category_slug,
        clinical_grade: product.clinical_grade,
        primary_image_url: product.primary_image_url,
        length_mm: variant.length_mm,
        quantity,
        moq: variant.moq,
        pack_size: variant.pack_size,
        price_pkr: variant.price_pkr,
        price_usd: variant.price_usd,
        is_cod_eligible: variant.is_cod_eligible,
        is_quote_only: variant.is_quote_only,
        selected_size_label: variant.size_label,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] pb-24 md:pb-16 pt-6 sm:pt-10">
      <div className="container-page space-y-12 sm:space-y-16">
        {/* 1. Above-the-Fold: Dual Column Architecture (50/50 Split) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
          {/* Left Column: Specimen Media Stage */}
          <div className="w-full">
            <ProductGallery product={product} currentVariant={selectedVariant} />
          </div>

          {/* Right Column: Commercial & Clinical Dossier */}
          <div className="w-full">
            <ProductDossier
              product={product}
              selectedVariant={selectedVariant}
              onVariantChange={handleVariantChange}
              onAddToQuote={handleAddToQuote}
            />
          </div>
        </section>

        {/* 2. Below-the-Fold: Technical Specification Matrix & Tabbed Dossier */}
        <section className="space-y-4">
          <div className="border-b border-[var(--color-steel-200)] pb-3">
            <div className="eyebrow text-[var(--color-petrol-700)] text-xs">
              CLINICAL VALIDATION & REPROCESSING STANDARDS
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-ink-950)]">
              Technical Dossier & Certification Matrix
            </h2>
          </div>

          <ProductSpecTabs product={product} currentVariant={selectedVariant} />
        </section>

        {/* 3. Related Instruments & Specialties */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[var(--color-steel-200)]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="eyebrow text-[var(--color-petrol-700)] text-xs">
                  RELATED SURGICAL INSTRUMENTS
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-ink-950)]">
                  Instruments in {product.category_name}
                </h2>
              </div>
              <a
                href={`/products?category=${encodeURIComponent(product.category_slug)}`}
                className="text-xs font-mono font-medium text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] transition-colors"
              >
                View all {product.category_name} →
              </a>
            </div>

            <ProductGrid items={relatedProducts} />
          </section>
        )}
      </div>

      {/* 4. Responsive Mobile Sticky Action Dock (< 768px) */}
      <StickyMobileActionBar
        product={product}
        selectedVariant={selectedVariant}
        onAddToQuote={handleAddToQuote}
      />
    </div>
  );
}
