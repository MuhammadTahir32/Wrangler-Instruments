/**
 * Product Editor Dossier: Tab 1 (General & Classification)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import type { AdminProduct } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput, AdminSelect, AdminTextarea } from "../../forms/FormControls";
import rawTaxonomy from "../../../../../data/taxonomy.json";

interface TaxonomyCategory {
  id: number;
  slug: string;
  name: string;
}

const categories = (rawTaxonomy.categories || []) as TaxonomyCategory[];

export interface TabGeneralProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabGeneral({ product, onChange }: TabGeneralProps): React.JSX.Element {
  const categoryOptions = categories.map((cat) => ({
    value: cat.slug,
    label: cat.name,
  }));

  const handleTitleChange = (newName: string): void => {
    // If slug hasn't been manually set or matches old name slug, auto-update
    const autoSlug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    onChange({ name: newName, slug: autoSlug });
  };

  const handleCategoryChange = (catSlug: string): void => {
    const selected = categories.find((c) => c.slug === catSlug);
    onChange({
      category_slug: catSlug,
      category_name: selected ? selected.name : catSlug,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Identification & Nomenclature */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Instrument Identification & Nomenclature
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <FormField label="Instrument Official Title" required htmlFor="product-name">
              <AdminInput
                id="product-name"
                value={product.name}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Adson Tissue Forceps, 1x2 Teeth"
              />
            </FormField>
          </div>

          <div>
            <FormField label="SKU / Identification Code" required htmlFor="product-sku">
              <AdminInput
                id="product-sku"
                isMono
                value={product.sku}
                onChange={(e) => onChange({ sku: e.target.value.toUpperCase() })}
                placeholder="WR-101-120"
              />
            </FormField>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="URL Slug (Permanent)" required htmlFor="product-slug">
            <AdminInput
              id="product-slug"
              isMono
              value={product.slug}
              onChange={(e) => onChange({ slug: e.target.value })}
              placeholder="adson-tissue-forceps-1x2"
            />
          </FormField>

          <FormField label="Primary Clinical Category" required htmlFor="product-category">
            <AdminSelect
              id="product-category"
              options={categoryOptions}
              value={product.category_slug}
              onChange={(e) => handleCategoryChange(e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Clinical Description & Procedural Applications" htmlFor="product-desc">
          <AdminTextarea
            id="product-desc"
            rows={3}
            value={product.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Detailed description of surgical procedure usage, jaw grip design, and metallurgy..."
          />
        </FormField>
      </div>

      {/* 2. Commercial Pricing & Procurement Rules */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Commercial Procurement & Pricing Modes
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Commercial Pricing Policy" htmlFor="pricing-mode">
            <AdminSelect
              id="pricing-mode"
              value={product.price_mode}
              onChange={(e) =>
                onChange({
                  price_mode: e.target.value as "quote_only" | "public_pkr",
                })
              }
              options={[
                { value: "quote_only", label: "Wholesale Quote Only (Export Tenders)" },
                { value: "public_pkr", label: "Public Domestic Price (Pakistan COD)" },
              ]}
            />
          </FormField>

          {product.price_mode === "public_pkr" ? (
            <FormField label="Domestic Retail / Clinic Price (PKR)" required htmlFor="price-pkr">
              <AdminInput
                id="price-pkr"
                type="number"
                isMono
                suffix="PKR"
                value={product.price_pkr ?? ""}
                onChange={(e) =>
                  onChange({
                    price_pkr: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="1450"
              />
            </FormField>
          ) : (
            <div className="p-3 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] flex items-center text-xs text-[var(--color-steel-600)] font-mono">
              Prices hidden on storefront. Clients must request a formal proforma RFQ dossier.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Minimum Order Quantity (MOQ)" htmlFor="product-moq">
            <AdminInput
              id="product-moq"
              type="number"
              isMono
              suffix="Units"
              value={product.moq}
              onChange={(e) => onChange({ moq: Math.max(1, Number(e.target.value)) })}
            />
          </FormField>

          <FormField label="Unit Pack Size" htmlFor="product-pack-size">
            <AdminInput
              id="product-pack-size"
              type="number"
              isMono
              suffix="Per Pack"
              value={product.pack_size}
              onChange={(e) => onChange({ pack_size: Math.max(1, Number(e.target.value)) })}
            />
          </FormField>

          <FormField label="Factory Production Lead Time" htmlFor="lead-time">
            <AdminInput
              id="lead-time"
              type="number"
              isMono
              suffix="Days"
              value={product.lead_time_days}
              onChange={(e) => onChange({ lead_time_days: Number(e.target.value) })}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
