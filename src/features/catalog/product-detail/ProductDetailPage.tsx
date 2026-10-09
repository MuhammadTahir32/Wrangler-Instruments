import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { CatalogProductView } from "@/types/database";
import {
  type ProductDetailView,
  type ProductVariantItem,
  getCompleteCatalogItems,
} from "@/lib/catalog";
import { ProductGallery } from "./ProductGallery";
import { ProductDossier } from "./ProductDossier";
import { ProductSpecTabs } from "./ProductSpecTabs";
import { StickyMobileActionBar } from "./StickyMobileActionBar";
import { useBasket } from "@/features/basket/BasketContext";
import {
  type CoQuotedBundle,
  type RelatedProductItem,
  getCoQuotedBundle,
  getRelatedProductsByFacets,
} from "../recommendations";
import { RequestedTogetherBundle } from "../components/RequestedTogetherBundle";
import { RelatedProductsRail } from "../components/RelatedProductsRail";

export interface ProductDetailPageProps {
  product: ProductDetailView;
  relatedProducts?: CatalogProductView[] | RelatedProductItem[];
  bundle?: CoQuotedBundle;
  initialVariantSku?: string;
  onAddToQuote?: (variant: ProductVariantItem, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts = [],
  bundle,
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

  // Resolve active bundle (props or calculated from catalog index)
  const activeBundle = useMemo<CoQuotedBundle>(() => {
    if (bundle) return bundle;
    const allItems = getCompleteCatalogItems();
    return getCoQuotedBundle(product, allItems);
  }, [bundle, product]);

  // Resolve active related instruments with facet similarity metadata
  const activeRelated = useMemo<RelatedProductItem[]>(() => {
    if (relatedProducts && relatedProducts.length > 0) {
      return relatedProducts.map((p) => {
        if ("similarityScore" in p && Array.isArray((p as RelatedProductItem).matchReasons)) {
          return p as RelatedProductItem;
        }
        return {
          ...p,
          similarityScore: p.category_slug === product.category_slug ? 95 : 75,
          matchReasons: [
            p.category_slug === product.category_slug
              ? `Same Surgical Category (${p.category_name})`
              : "Compatible Surgical Standard",
          ],
        };
      });
    }
    const allItems = getCompleteCatalogItems();
    return getRelatedProductsByFacets(product, allItems, 4);
  }, [relatedProducts, product]);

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

        {/* 3. Frequently Requested Together Affinity Bundle */}
        {activeBundle && activeBundle.companionItems.length > 0 && (
          <RequestedTogetherBundle bundle={activeBundle} />
        )}

        {/* 4. Related Calibrated Instruments Rail */}
        {activeRelated.length > 0 && (
          <RelatedProductsRail
            products={activeRelated}
            title={`Instruments in ${product.category_name}`}
            viewAllHref={`/products?category=${encodeURIComponent(product.category_slug)}`}
            viewAllLabel={`View all ${product.category_name} →`}
          />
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
