/**
 * Product Editor Dossier: Tab 3 (Variants & Inventory Controls)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 3
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import type { AdminProduct, AdminProductVariant } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput } from "../../forms/FormControls";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";

export interface TabInventoryProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabInventory({
  product,
  onChange,
}: TabInventoryProps): React.JSX.Element {
  const [newSizeLabel, setNewSizeLabel] = useState("");
  const [newVariantPrice, setNewVariantPrice] = useState("");

  const isLowStock = product.stock_on_hand <= product.reorder_point;

  const handleAddVariant = (): void => {
    if (!newSizeLabel.trim()) return;

    const variantSku = `${product.sku}-${newSizeLabel.replace(/[^0-9]/g, "") || "V2"}`;
    const newVariant: AdminProductVariant = {
      id: `var-${Date.now()}`,
      size_label: newSizeLabel.trim(),
      sku: variantSku,
      price_pkr: newVariantPrice ? Number(newVariantPrice) : product.price_pkr,
      stock: 25,
    };

    onChange({ variants: [...product.variants, newVariant] });
    setNewSizeLabel("");
    setNewVariantPrice("");
  };

  const handleRemoveVariant = (variantId: string): void => {
    onChange({
      variants: product.variants.filter((v) => v.id !== variantId),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Low Stock Alarm Banner */}
      {isLowStock && (
        <div
          role="alert"
          className="p-4 rounded-xs bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">
              Low Stock Warning: Active Inventory At or Below Reorder Point
            </span>
            <span className="text-amber-800">
              Only {product.stock_on_hand} units available on hand (Reorder threshold set to {product.reorder_point} units). Immediate production batch requisition recommended.
            </span>
          </div>
        </div>
      )}

      {/* 2. Stock Ledger & Inventory Parameters */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Warehouse Stock Ledger & Allocation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Current Stock On-Hand" required htmlFor="stock-on-hand">
            <AdminInput
              id="stock-on-hand"
              type="number"
              isMono
              suffix="Units"
              value={product.stock_on_hand}
              onChange={(e) =>
                onChange({ stock_on_hand: Math.max(0, Number(e.target.value)) })
              }
            />
          </FormField>

          <FormField label="Allocated / Reserved Stock (COD)" htmlFor="reserved-stock">
            <AdminInput
              id="reserved-stock"
              type="number"
              isMono
              suffix="Units"
              value={product.reserved_stock}
              onChange={(e) =>
                onChange({ reserved_stock: Math.max(0, Number(e.target.value)) })
              }
            />
          </FormField>

          <FormField label="Safety Reorder Alarm Point" htmlFor="reorder-point">
            <AdminInput
              id="reorder-point"
              type="number"
              isMono
              suffix="Units"
              value={product.reorder_point}
              onChange={(e) =>
                onChange({ reorder_point: Math.max(1, Number(e.target.value)) })
              }
            />
          </FormField>
        </div>

        <div className="p-3 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)] text-xs font-mono flex items-center justify-between text-[var(--color-steel-700)]">
          <span>Net Available for New Orders (On-Hand minus Reserved):</span>
          <span className="font-bold text-[var(--color-petrol-800)]">
            {Math.max(0, product.stock_on_hand - product.reserved_stock)} Units
          </span>
        </div>
      </div>

      {/* 3. Length Variations & Dimensional Matrix */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Variant Dimensional Matrix
        </h3>

        <div className="border border-[var(--color-steel-200)] rounded-xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[var(--canvas,#F5F7F7)] border-b border-[var(--color-steel-200)] font-mono text-[10px] uppercase text-[var(--color-steel-600)]">
              <tr>
                <th className="p-2.5">Size / Dimension</th>
                <th className="p-2.5">Variant SKU</th>
                <th className="p-2.5">Price (PKR)</th>
                <th className="p-2.5">Stock</th>
                <th className="p-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-steel-100)] font-mono">
              {product.variants.map((v) => (
                <tr key={v.id} className="hover:bg-[var(--color-steel-50)]">
                  <td className="p-2.5 font-semibold text-[var(--color-ink-950)]">
                    {v.size_label}
                  </td>
                  <td className="p-2.5 text-[var(--color-steel-600)]">{v.sku}</td>
                  <td className="p-2.5 text-[var(--color-ink-950)]">
                    {v.price_pkr != null ? `PKR ${v.price_pkr.toLocaleString()}` : "Quote Only"}
                  </td>
                  <td className="p-2.5 text-[var(--color-steel-600)]">{v.stock}</td>
                  <td className="p-2.5 text-right">
                    {product.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(v.id)}
                        aria-label={`Remove variant ${v.size_label}`}
                        className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add New Variant Row */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newSizeLabel}
            onChange={(e) => setNewSizeLabel(e.target.value)}
            placeholder="Size label (e.g. 160 mm / 6.25 in)"
            className="px-2.5 py-1.5 rounded-xs border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-950)] font-mono flex-1 min-w-[180px]"
          />
          <input
            type="number"
            value={newVariantPrice}
            onChange={(e) => setNewVariantPrice(e.target.value)}
            placeholder="Price PKR (optional)"
            className="px-2.5 py-1.5 rounded-xs border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-950)] font-mono w-36"
          />
          <button
            type="button"
            onClick={handleAddVariant}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] text-xs font-mono font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Size Variation</span>
          </button>
        </div>
      </div>
    </div>
  );
}
