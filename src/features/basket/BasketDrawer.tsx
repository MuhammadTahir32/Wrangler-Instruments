import React, { useEffect, useRef, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  X,
  Trash2,
  Plus,
  Minus,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  FileSpreadsheet,
} from "lucide-react";
import { useBasket } from "./BasketContext";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { COD_FREE_SHIPPING_THRESHOLD_PKR } from "./basket-store";
import { getCompleteCatalogItems } from "@/lib/catalog";
import {
  getComplementarySuggestions,
  type CoQuotedItem,
} from "@/features/catalog/recommendations";

export function BasketDrawer(): React.JSX.Element | null {
  const {
    items,
    summary,
    isDrawerOpen,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearBasket,
  } = useBasket();

  const drawerRef = useRef<HTMLDivElement>(null);

  const complementarySuggestions = useMemo<CoQuotedItem[]>(() => {
    if (items.length === 0) return [];
    const allProducts = getCompleteCatalogItems();
    return getComplementarySuggestions(items, allProducts, 2);
  }, [items]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    };

    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Procurement Basket Dossier"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/40 backdrop-blur-2xs transition-opacity duration-300"
        onClick={closeDrawer}
        data-testid="basket-drawer-backdrop"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          ref={drawerRef}
          data-testid="basket-drawer-panel"
          className="w-screen max-w-md bg-white border-l border-[var(--color-steel-200)] shadow-2xl flex flex-col"
        >
          {/* 1. Header */}
          <div className="p-4 sm:p-5 border-b border-[var(--color-steel-200)] flex items-center justify-between bg-[var(--color-steel-50)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-100)] text-[var(--color-petrol-700)] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[var(--color-ink-950)] flex items-center gap-2">
                  <span>Procurement Dossier</span>
                  <span className="font-mono text-xs px-1.5 py-0.2 rounded bg-white border border-[var(--color-steel-200)] text-[var(--color-petrol-700)] font-medium">
                    {summary.totalUnits} {summary.totalUnits === 1 ? "unit" : "units"}
                  </span>
                </h2>
                <p className="text-[11px] text-[var(--color-steel-600)] font-mono">
                  {summary.totalItems} distinct {summary.totalItems === 1 ? "SKU" : "SKUs"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close procurement basket drawer"
              className="p-1.5 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 2. Procurement Lane Status Banner */}
          {items.length > 0 && (
            <div className="px-4 py-2.5 border-b border-[var(--color-steel-200)] text-xs">
              {summary.laneEligibility === "cod_eligible" ? (
                <div className="flex items-center gap-2 text-[var(--color-petrol-800)] bg-[var(--color-petrol-50)] p-2 rounded-xs border border-[var(--color-petrol-200)]">
                  <Truck className="w-3.5 h-3.5 shrink-0 text-[var(--color-petrol-600)]" />
                  <span className="leading-tight">
                    <strong>Pakistani Domestic COD:</strong> All items in stock for immediate Cash on Delivery dispatch.
                  </span>
                </div>
              ) : summary.laneEligibility === "mixed" ? (
                <div className="flex items-center gap-2 text-amber-900 bg-amber-50 p-2 rounded-xs border border-amber-200">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                  <span className="leading-tight">
                    <strong>Mixed Order:</strong> Contains both COD and wholesale export items. Proforma RFQ recommended.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[var(--color-steel-800)] bg-[var(--color-steel-100)] p-2 rounded-xs border border-[var(--color-steel-200)]">
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-[var(--color-petrol-700)]" />
                  <span className="leading-tight">
                    <strong>Wholesale Export RFQ:</strong> Official proforma invoice generated within 24 hours.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 3. Items List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--color-steel-100)] p-4 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-[var(--color-steel-100)] flex items-center justify-center text-[var(--color-steel-400)]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-sm text-[var(--color-ink-950)]">
                    Your Dossier is Empty
                  </h3>
                  <p className="text-xs text-[var(--color-steel-500)] max-w-xs">
                    Browse our catalog of 28 surgical instrument categories to add calibrated specimens to your quotation or COD order.
                  </p>
                </div>
                <Link
                  to="/products"
                  search={DEFAULT_CATALOG_SEARCH}
                  onClick={closeDrawer}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-[var(--color-petrol-600)] text-white text-xs font-mono font-medium hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Explore Instruments</span>
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const isCod = item.is_cod_eligible && item.price_pkr != null;
                const lineTotalPkr = isCod ? item.price_pkr! * item.quantity : null;

                return (
                  <div
                    key={item.id}
                    data-testid={`basket-item-${item.sku}`}
                    className="pt-3 first:pt-0 flex gap-3 items-start"
                  >
                    {/* Thumbnail (4:5 Aspect) */}
                    <Link
                      to="/products/$slug"
                      params={{ slug: item.slug }}
                      onClick={closeDrawer}
                      className="w-12 h-15 bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] rounded-xs shrink-0 overflow-hidden flex items-center justify-center p-0.5 hover:border-[var(--color-petrol-500)] transition-colors block"
                    >
                      {item.primary_image_url ? (
                        <img
                          src={item.primary_image_url}
                          alt={item.name}
                          className="w-full h-full object-contain filter drop-shadow-2xs"
                        />
                      ) : (
                        <span className="font-mono text-[9px] text-[var(--color-steel-400)]">
                          4:5
                        </span>
                      )}
                    </Link>

                    {/* Metadata & Controls */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono">
                            <span className="font-semibold text-[var(--color-petrol-700)]">
                              {item.sku}
                            </span>
                            <span className="text-[var(--color-steel-400)]">·</span>
                            <span className="text-[var(--color-steel-500)]">
                              {item.length_mm} mm
                            </span>
                          </div>
                          <Link
                            to="/products/$slug"
                            params={{ slug: item.slug }}
                            onClick={closeDrawer}
                            className="font-medium text-xs text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                        </div>

                        {/* Remove Action */}
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from basket`}
                          className="text-[var(--color-steel-400)] hover:text-red-600 transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Quantity Stepper & Price / Channel Pill */}
                      <div className="flex items-center justify-between pt-1">
                        {/* Stepper */}
                        <div className="flex items-center border border-[var(--color-steel-200)] rounded-xs overflow-hidden bg-[var(--color-steel-50)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - (item.pack_size || 1),
                              )
                            }
                            aria-label="Decrease quantity"
                            className="w-6 h-6 flex items-center justify-center text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span
                            data-testid={`quantity-${item.sku}`}
                            className="w-8 text-center text-xs font-mono font-medium text-[var(--color-ink-950)] bg-white py-0.5"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + (item.pack_size || 1),
                              )
                            }
                            aria-label="Increase quantity"
                            className="w-6 h-6 flex items-center justify-center text-[var(--color-steel-600)] hover:bg-white hover:text-[var(--color-ink-950)] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Line Value */}
                        <div className="text-right font-mono">
                          {lineTotalPkr != null ? (
                            <div>
                              <span className="text-xs font-bold text-[var(--color-ink-950)]">
                                PKR {lineTotalPkr.toLocaleString()}
                              </span>
                              <div className="text-[9px] text-[var(--color-steel-500)]">
                                @ PKR {item.price_pkr?.toLocaleString()} / unit
                              </div>
                            </div>
                          ) : (
                            <span className="text-[10px] font-medium text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-1.5 py-0.5 rounded-xs border border-[var(--color-petrol-200)]">
                              Wholesale RFQ
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* 3.B Frequently Requested Tray Complements */}
            {items.length > 0 && complementarySuggestions.length > 0 && (
              <div
                data-testid="basket-drawer-complements"
                className="mt-4 pt-3 border-t border-[var(--color-steel-200)] space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--color-petrol-700)] font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                  <span>Frequently Requested Together</span>
                </div>

                <div className="space-y-2">
                  {complementarySuggestions.map((suggestion) => (
                    <div
                      key={suggestion.sku}
                      data-testid={`complementary-item-${suggestion.sku}`}
                      className="p-2.5 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)]/60 flex items-center justify-between gap-2.5 hover:border-[var(--color-steel-300)] transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-xs bg-white border border-[var(--color-steel-200)] flex items-center justify-center shrink-0 overflow-hidden">
                          {suggestion.primary_image_url ? (
                            <img
                              src={suggestion.primary_image_url}
                              alt={suggestion.name}
                              className="w-full h-full object-contain p-0.5"
                            />
                          ) : (
                            <span className="text-[8px] font-mono text-[var(--color-steel-400)]">
                              {suggestion.sku.split("-")[1] || "WS"}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to="/products/$slug"
                            params={{ slug: suggestion.slug }}
                            onClick={closeDrawer}
                            className="block text-[11px] font-medium text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] truncate transition-colors leading-tight"
                          >
                            {suggestion.name}
                          </Link>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--color-steel-500)] mt-0.5">
                            <span>{suggestion.sku}</span>
                            <span>·</span>
                            <span className="text-[var(--color-ink-950)] font-semibold">
                              {suggestion.price_pkr != null
                                ? `PKR ${suggestion.price_pkr.toLocaleString()}`
                                : "Wholesale RFQ"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addItem(
                            {
                              sku: suggestion.sku,
                              slug: suggestion.slug,
                              name: suggestion.name,
                              category_name: suggestion.category_name,
                              category_slug: suggestion.category_slug,
                              clinical_grade: suggestion.clinical_grade,
                              primary_image_url: suggestion.primary_image_url,
                              length_mm: suggestion.length_mm || 140,
                              quantity: suggestion.moq || 1,
                              moq: suggestion.moq || 1,
                              pack_size: suggestion.pack_size || 1,
                              price_pkr: suggestion.price_pkr,
                              price_usd: suggestion.price_usd,
                              is_cod_eligible: suggestion.is_cod_eligible,
                              is_quote_only: suggestion.is_quote_only,
                              selected_size_label: suggestion.selected_size_label,
                            },
                            false,
                          )
                        }
                        aria-label={`Add complementary ${suggestion.name} to basket`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xs text-[10px] font-mono font-semibold bg-white border border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] transition-colors shrink-0 cursor-pointer shadow-2xs"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. Footer & Actions */}
          {items.length > 0 && (
            <div className="p-4 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)] space-y-3">
              {/* Financial & Delivery Tiers */}
              <div className="space-y-1.5 text-xs font-mono">
                {summary.hasCodItems && (
                  <div className="flex justify-between items-baseline">
                    <span className="text-[var(--color-steel-600)]">COD Subtotal:</span>
                    <span className="font-bold text-sm text-[var(--color-ink-950)]">
                      PKR {summary.codSubtotalPkr.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-baseline text-[11px] text-[var(--color-steel-500)]">
                  <span>Total Physical Volume:</span>
                  <span>{summary.totalUnits} Instruments</span>
                </div>

                {summary.hasCodItems && !summary.freeShippingEligible && (
                  <div className="text-[10px] text-[var(--color-petrol-700)] bg-white p-1.5 rounded-xs border border-[var(--color-steel-200)]">
                    Add PKR {(COD_FREE_SHIPPING_THRESHOLD_PKR - summary.codSubtotalPkr).toLocaleString()} more for Free Domestic Shipping across Pakistan.
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                {/* 1. Request RFQ button (Always available for institutional procurement) */}
                <Link
                  to="/quote"
                  onClick={closeDrawer}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xs text-xs font-mono font-medium bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Request Official RFQ Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>

                {/* 2. Domestic COD Checkout (When COD items exist) */}
                {summary.hasCodItems && (
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xs text-xs font-mono font-medium bg-[var(--color-tungsten-500)] text-white hover:bg-[var(--color-tungsten-700)] transition-colors shadow-2xs"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Pakistani Cash on Delivery (COD)</span>
                  </Link>
                )}

                {/* 3. Link to Full Basket Page + Clear Action */}
                <div className="flex items-center justify-between text-[11px] font-mono pt-1">
                  <Link
                    to="/basket"
                    onClick={closeDrawer}
                    className="text-[var(--color-petrol-700)] hover:underline flex items-center gap-1"
                  >
                    <span>Open Detailed Table View</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={clearBasket}
                    className="text-[var(--color-steel-500)] hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
