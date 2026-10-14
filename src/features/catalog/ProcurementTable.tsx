import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  Check,
  ShoppingCart,
  ArrowRight,
  X,
} from "lucide-react";
import type { CatalogProductView } from "@/types/database";

export interface ProcurementTableProps {
  items: CatalogProductView[];
  density?: "comfortable" | "compact";
  onDensityChange?: (density: "comfortable" | "compact") => void;
  onAddToCart?: (item: CatalogProductView, quantity: number) => void;
  onAddBulkToCart?: (items: { item: CatalogProductView; quantity: number }[]) => void;
}

export function ProcurementTable({
  items,
  density = "comfortable",
  onDensityChange,
  onAddToCart,
  onAddBulkToCart,
}: ProcurementTableProps): React.JSX.Element {
  const [selectedSkus, setSelectedSkus] = useState<Set<string>>(new Set());
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedItemSku, setAddedItemSku] = useState<string | null>(null);
  const [bulkSuccess, setBulkSuccess] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  const isCompact = density === "compact";
  const rowPadding = isCompact ? "py-2 px-3" : "py-3.5 px-4";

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

  const toggleSelectRow = (sku: string): void => {
    setSelectedSkus((prev) => {
      const next = new Set(prev);
      if (next.has(sku)) {
        next.delete(sku);
      } else {
        next.add(sku);
      }
      return next;
    });
  };

  const toggleSelectAll = (): void => {
    if (selectedSkus.size === items.length) {
      setSelectedSkus(new Set());
    } else {
      setSelectedSkus(new Set(items.map((item) => item.sku)));
    }
  };

  const deselectAll = (): void => {
    setSelectedSkus(new Set());
  };

  const handleSingleAction = (item: CatalogProductView): void => {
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

  const handleBulkSubmit = (): void => {
    const selectedItems = items.filter((item) => selectedSkus.has(item.sku));
    const payload = selectedItems.map((item) => ({
      item,
      quantity: getQuantity(item.id, item.min_price_pkr == null),
    }));

    if (onAddBulkToCart) {
      onAddBulkToCart(payload);
    }

    setBulkSuccess(true);
    setTimeout(() => {
      setBulkSuccess(false);
      deselectAll();
    }, 2500);
  };

  const totalSelectedUnits = items
    .filter((item) => selectedSkus.has(item.sku))
    .reduce((sum, item) => sum + getQuantity(item.id, item.min_price_pkr == null), 0);

  const allSelected = items.length > 0 && selectedSkus.size === items.length;
  const isIndeterminate = selectedSkus.size > 0 && selectedSkus.size < items.length;

  return (
    <div className="relative">
      {/* 1. Optional Density & Selection Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs font-mono">
        <div className="flex items-center gap-2 text-[var(--color-steel-600)]">
          <span>{items.length} SKUs Listed</span>
          {selectedSkus.size > 0 && (
            <span className="text-[var(--color-petrol-700)] font-semibold">
              • {selectedSkus.size} selected
            </span>
          )}
        </div>

        {onDensityChange && (
          <div className="flex items-center gap-1 rounded border border-[var(--color-steel-200)] bg-white p-0.5">
            <button
              type="button"
              onClick={() => onDensityChange("comfortable")}
              className={`px-2.5 py-1 rounded text-[11px] transition-colors cursor-pointer ${
                !isCompact
                  ? "bg-[var(--color-steel-100)] text-[var(--color-ink-950)] font-semibold"
                  : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
              }`}
            >
              Comfortable
            </button>
            <button
              type="button"
              onClick={() => onDensityChange("compact")}
              className={`px-2.5 py-1 rounded text-[11px] transition-colors cursor-pointer ${
                isCompact
                  ? "bg-[var(--color-steel-100)] text-[var(--color-ink-950)] font-semibold"
                  : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
              }`}
            >
              High Density
            </button>
          </div>
        )}
      </div>

      {/* 2. Main Procurement Table */}
      <div className="overflow-x-auto rounded border border-[var(--color-steel-200)] bg-white shadow-2xs">
        <table
          aria-label="Surgical instruments catalog and procurement table"
          className="w-full text-left text-xs"
        >
          <thead className="bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase text-[var(--color-steel-600)] select-none">
            <tr>
              {/* Checkbox Header */}
              <th scope="col" className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={toggleSelectAll}
                  aria-label="Select all instruments in table"
                  className="rounded border-[var(--color-steel-300)] text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)] cursor-pointer"
                />
              </th>
              {/* Thumbnail Stage */}
              <th scope="col" className="py-3 px-3 w-14">
                Plate
              </th>
              {/* SKU & Spec */}
              <th scope="col" className="py-3 px-4 min-w-[130px]">
                SKU Code
              </th>
              <th scope="col" className="py-3 px-4 min-w-[220px]">
                Instrument Specification
              </th>
              <th scope="col" className="py-3 px-4 min-w-[120px]">
                Specialty
              </th>
              <th scope="col" className="py-3 px-4 min-w-[110px]">
                Clinical Grade
              </th>
              <th scope="col" className="py-3 px-4 min-w-[110px]">
                Metallurgy
              </th>
              <th scope="col" className="py-3 px-4 min-w-[140px]">
                Procurement Lane
              </th>
              <th scope="col" className="py-3 px-4 min-w-[110px]">
                Quantity
              </th>
              <th scope="col" className="py-3 px-4 text-right min-w-[100px]">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-steel-100)]">
            {items.map((item) => {
              const isSelected = selectedSkus.has(item.sku);
              const isCod = item.min_price_pkr != null;
              const isExport = !isCod;
              const minQty = isExport ? 10 : 1;
              const qty = getQuantity(item.id, isExport);
              const isAdded = addedItemSku === item.sku;
              const lengthMm = item.length_mm ?? 140;

              return (
                <tr
                  key={item.id}
                  data-testid={`procurement-row-${item.sku}`}
                  className={`transition-colors ${
                    isSelected
                      ? "bg-[var(--color-petrol-50)]/50"
                      : "hover:bg-[var(--color-steel-50)]/70"
                  }`}
                >
                  {/* Select Checkbox */}
                  <td className={`${rowPadding} w-10`}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectRow(item.sku)}
                      aria-label={`Select ${item.name}`}
                      className="rounded border-[var(--color-steel-300)] text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)] cursor-pointer"
                    />
                  </td>

                  {/* 4:5 Miniature Specimen Plate (36 x 45 px) */}
                  <td className={`${rowPadding} w-14`}>
                    <div
                      className="w-9 h-[45px] rounded-xs bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] flex items-center justify-center overflow-hidden cursor-pointer hover:border-[var(--color-petrol-600)] transition-colors relative group/plate"
                      onClick={() =>
                        item.primary_image_url &&
                        setPreviewImage({
                          url: item.primary_image_url,
                          name: item.name,
                        })
                      }
                      title="Click to zoom specimen"
                    >
                      {item.primary_image_url ? (
                        <img
                          src={item.primary_image_url}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain p-0.5 filter drop-shadow-2xs group-hover/plate:scale-110 transition-transform"
                        />
                      ) : (
                        <span className="text-[8px] font-mono text-[var(--color-steel-400)] text-center leading-none">
                          4:5
                        </span>
                      )}
                    </div>
                  </td>

                  {/* SKU & Calibrated Length */}
                  <td className={`${rowPadding} font-mono`}>
                    <Link
                      to="/products/$slug"
                      params={{ slug: item.slug }}
                      className="font-semibold text-[var(--color-petrol-700)] hover:underline block"
                    >
                      {item.sku}
                    </Link>
                    <div className="text-[10px] text-[var(--color-steel-500)] mt-0.5">
                      {lengthMm} mm
                    </div>
                  </td>

                  {/* Instrument Name & Description */}
                  <td className={rowPadding}>
                    <Link
                      to="/products/$slug"
                      params={{ slug: item.slug }}
                      className="font-semibold text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    {!isCompact && item.description && (
                      <div className="text-[11px] text-[var(--color-steel-500)] line-clamp-1 mt-0.5">
                        {item.description}
                      </div>
                    )}
                  </td>

                  {/* Specialty & Category */}
                  <td className={rowPadding}>
                    <div className="text-[var(--color-ink-950)]">{item.category_name}</div>
                    <div className="text-[10px] font-mono text-[var(--color-steel-500)]">
                      {item.specialty_name}
                    </div>
                  </td>

                  {/* Clinical Grade & MDR */}
                  <td className={rowPadding}>
                    <div className="flex flex-col gap-0.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono capitalize bg-[var(--color-steel-100)] text-[var(--color-steel-700)] w-fit">
                        <ShieldCheck className="w-2.5 h-2.5 text-[var(--color-petrol-600)]" />
                        {item.clinical_grade.replace(/_/g, " ")}
                      </span>
                      <span className="text-[9px] font-mono text-[var(--color-steel-500)] pl-0.5">
                        {item.mdr_class === "class_ir" ? "MDR Class Ir" : "MDR Class I"}
                      </span>
                    </div>
                  </td>

                  {/* Metallurgy */}
                  <td className={`${rowPadding} font-mono text-[11px] text-[var(--color-steel-600)]`}>
                    <div>{item.material_grade}</div>
                    {item.finish_type && (
                      <div className="text-[10px] text-[var(--color-steel-400)] capitalize">
                        {item.finish_type.replace(/_/g, " ")}
                      </div>
                    )}
                  </td>

                  {/* Procurement Lane */}
                  <td className={rowPadding}>
                    {isCod ? (
                      <div className="font-mono">
                        <span className="font-bold text-[var(--color-ink-950)]">
                          PKR {item.min_price_pkr?.toLocaleString()}
                        </span>
                        <span className="block text-[10px] text-[var(--color-petrol-700)] font-sans">
                          COD Domestic
                        </span>
                      </div>
                    ) : (
                      <div className="font-mono text-[var(--color-steel-600)]">
                        <span className="font-medium">Wholesale RFQ</span>
                        <span className="block text-[10px] text-[var(--color-steel-400)] font-sans">
                          MOQ: 10 units
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Inline Quantity Stepper */}
                  <td className={rowPadding}>
                    <div className="flex items-center rounded border border-[var(--color-steel-200)] bg-white w-fit">
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item.id, -1, minQty)}
                        aria-label={`Decrease quantity for ${item.sku}`}
                        className="px-1.5 py-1 text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] cursor-pointer"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="px-2 py-0.5 text-xs font-mono font-semibold min-w-7 text-center text-[var(--color-ink-950)]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item.id, 1, minQty)}
                        aria-label={`Increase quantity for ${item.sku}`}
                        className="px-1.5 py-1 text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </td>

                  {/* Action Button */}
                  <td className={`${rowPadding} text-right`}>
                    <button
                      type="button"
                      onClick={() => handleSingleAction(item)}
                      aria-label={isCod ? `Order ${item.sku}` : `Quote ${item.sku}`}
                      className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-mono font-medium transition-colors cursor-pointer shadow-2xs ${
                        isAdded
                          ? "bg-[var(--color-petrol-800)] text-white"
                          : "bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)]"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Added</span>
                        </>
                      ) : isCod ? (
                        <>
                          <ShoppingCart className="w-3 h-3" />
                          <span>+ Cart</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          <span>+ RFQ</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 3. Sticky Bottom Bulk Action Bar (When items selected) */}
      {selectedSkus.size > 0 && (
        <aside
          role="region"
          aria-label="Bulk procurement actions"
          data-testid="bulk-action-bar"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-3xl rounded-md border border-[var(--color-steel-700)] bg-[var(--color-ink-950)] p-3.5 sm:p-4 text-white shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Selection Status */}
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-petrol-600)] text-xs font-mono font-bold text-white">
                {selectedSkus.size}
              </span>
              <div>
                <p className="text-xs sm:text-sm font-semibold font-sans">
                  {selectedSkus.size} {selectedSkus.size === 1 ? "instrument" : "instruments"} selected
                </p>
                <p className="text-[11px] font-mono text-[var(--color-steel-300)]">
                  Total batch volume: {totalSelectedUnits} units
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={deselectAll}
                className="px-3 py-1.5 text-xs font-mono text-[var(--color-steel-300)] hover:text-white transition-colors cursor-pointer"
              >
                Deselect All
              </button>

              <button
                type="button"
                onClick={handleBulkSubmit}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-mono font-semibold transition-all cursor-pointer shadow-md ${
                  bulkSuccess
                    ? "bg-emerald-600 text-white"
                    : "bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-500)] active:scale-98"
                }`}
              >
                {bulkSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added {selectedSkus.size} SKUs to Quote!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[var(--color-petrol-200)]" />
                    <span>Add Selected to Quote Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 4. Modal Specimen Zoom Preview (Accessible overlay) */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged view of ${previewImage.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded border border-[var(--color-steel-300)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-3 mb-4">
              <h3 className="text-sm font-bold font-sans text-[var(--color-ink-950)] line-clamp-1">
                {previewImage.name}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close zoom preview"
                className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[4/5] bg-[var(--color-steel-50)] rounded flex items-center justify-center p-6 border border-[var(--color-steel-100)]">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-full max-w-full object-contain filter drop-shadow-md"
              />
            </div>
            <div className="mt-3 flex justify-between text-[11px] font-mono text-[var(--color-steel-600)]">
              <span>Calibrated 4:5 Specimen Plate</span>
              <span>100% DIN Precision</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
