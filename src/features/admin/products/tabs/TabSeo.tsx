/**
 * Product Editor Dossier: Tab 6 (Search Engine Optimization)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 6
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import type { AdminProduct } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput, AdminTextarea } from "../../forms/FormControls";
import { Globe, Code } from "lucide-react";

export interface TabSeoProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabSeo({ product, onChange }: TabSeoProps): React.JSX.Element {
  const titleLength = product.meta_title.length;
  const descLength = product.meta_description.length;

  const mockSchemaJson = JSON.stringify(
    {
      "@context": "https://schema.org/",
      "@type": ["Product", "MedicalDevice"],
      name: product.name,
      sku: product.sku,
      category: product.category_name,
      material: product.material,
      manufacturer: {
        "@type": "Organization",
        name: "Wrangler Surgical Instruments",
        location: "Sialkot, Pakistan",
      },
      offers: {
        "@type": "Offer",
        priceCurrency: product.price_pkr ? "PKR" : "USD",
        price: product.price_pkr || "Contact for Quote",
        availability: product.stock_on_hand > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Meta Tags Inputs */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Search Engine Metadata & Social Snippets
        </h3>

        <FormField
          label="Meta Title (Optimal: 50–60 characters)"
          badge={`${titleLength} / 60`}
          htmlFor="meta-title"
        >
          <AdminInput
            id="meta-title"
            value={product.meta_title}
            onChange={(e) => onChange({ meta_title: e.target.value })}
            placeholder="Product Title | Wrangler Surgical Instruments"
          />
        </FormField>

        <FormField
          label="Meta Description (Optimal: 140–160 characters)"
          badge={`${descLength} / 160`}
          htmlFor="meta-desc"
        >
          <AdminTextarea
            id="meta-desc"
            rows={3}
            value={product.meta_description}
            onChange={(e) => onChange({ meta_description: e.target.value })}
            placeholder="Concise clinical summary for search result snippets..."
          />
        </FormField>
      </div>

      {/* 2. Google Search Result Snippet Simulator */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[var(--color-petrol-700)]" />
          <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
            Google SERP Snippet Preview Simulator
          </h3>
        </div>

        <div className="p-4 rounded-xs bg-[#F8F9FA] border border-[#DADCE0] space-y-1 font-sans">
          <div className="text-xs text-[#202124] flex items-center gap-1.5 truncate">
            <span className="font-medium">wranglersurgical.com</span>
            <span className="text-[#5f6368]">› products › {product.slug}</span>
          </div>
          <div className="text-base font-medium text-[#1a0dab] hover:underline cursor-pointer truncate">
            {product.meta_title || `${product.name} | Wrangler Surgical Instruments`}
          </div>
          <div className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
            {product.meta_description ||
              `${product.name} (${product.sku}) direct manufacturer surgical instruments forged from ${product.material} in Sialkot, Pakistan.`}
          </div>
        </div>
      </div>

      {/* 3. Schema.org Structured Data Microdata Preview */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-3">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-[var(--color-petrol-700)]" />
          <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
            Structured Data: Schema.org (Product + MedicalDevice)
          </h3>
        </div>

        <pre className="p-3 bg-[var(--surface-inverse,#0A1214)] text-emerald-400 rounded-xs text-[11px] font-mono overflow-x-auto max-h-48 border border-[#1A262A]">
          {mockSchemaJson}
        </pre>
      </div>
    </div>
  );
}
