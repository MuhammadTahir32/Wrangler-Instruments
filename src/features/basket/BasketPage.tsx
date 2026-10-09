import React, { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { useBasket } from "./BasketContext";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { COD_FREE_SHIPPING_THRESHOLD_PKR } from "./basket-store";
import { getCompleteCatalogItems } from "@/lib/catalog";
import {
  getComplementarySuggestions,
  type CoQuotedItem,
} from "@/features/catalog/recommendations";

export function BasketPage(): React.JSX.Element {
  const { items, summary, addItem, updateQuantity, removeItem, clearBasket } = useBasket();

  const complementarySuggestions = useMemo<CoQuotedItem[]>(() => {
    if (items.length === 0) return [];
    const allProducts = getCompleteCatalogItems();
    return getComplementarySuggestions(items, allProducts, 3);
  }, [items]);

  return (
    <div className="min-h-screen bg-[var(--canvas)] py-8 sm:py-12">
      <div className="container-page space-y-8">
        {/* 1. Breadcrumb & Title */}
        <div className="space-y-2">
          <nav className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-steel-500)]">
            <Link to="/" className="hover:text-[var(--color-petrol-700)] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink-950)] font-medium">Procurement Basket</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--color-steel-200)] pb-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink-950)]">
                Procurement Basket & Specification Dossier
              </h1>
              <p className="text-xs sm:text-sm text-[var(--color-steel-600)] mt-1 font-mono">
                {summary.totalUnits} {summary.totalUnits === 1 ? "unit" : "units"} across{" "}
                {summary.totalItems} distinct {summary.totalItems === 1 ? "SKU" : "SKUs"}
              </p>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={clearBasket}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-steel-500)] hover:text-red-600 transition-colors cursor-pointer self-start sm:self-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Items</span>
              </button>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-sm border border-[var(--color-steel-200)] p-12 text-center max-w-2xl mx-auto space-y-6 shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-[var(--color-steel-100)] flex items-center justify-center text-[var(--color-steel-400)] mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[var(--color-ink-950)]">
                Your Procurement Basket is Empty
              </h2>
              <p className="text-xs text-[var(--color-steel-600)] max-w-md mx-auto leading-relaxed">
                You have not added any instruments to your dossier yet. Explore our authentic surgical catalog of 28 categories to configure wholesale export RFQs or domestic Pakistan Cash on Delivery orders.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap justify-center gap-2">
              <Link
                to="/products"
                search={DEFAULT_CATALOG_SEARCH}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xs bg-[var(--color-petrol-600)] text-white text-xs font-mono font-medium hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Browse Full Instrument Index</span>
              </Link>
              <Link
                to="/quote"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xs bg-[var(--color-steel-100)] text-[var(--color-ink-950)] text-xs font-mono font-medium hover:bg-[var(--color-steel-200)] transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Upload Custom Bill of Quantities</span>
              </Link>
            </div>
          </div>
        ) : (
          /* 2. Main Dual-Column Content Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column (8 cols): Line Items Table & Lane Guidance */}
            <div className="lg:col-span-8 space-y-6">
              {/* Lane Advisory Banner */}
              {summary.laneEligibility === "cod_eligible" ? (
                <div className="p-4 rounded-sm bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-start gap-3 text-xs text-[var(--color-petrol-900)]">
                  <Truck className="w-4 h-4 text-[var(--color-petrol-600)] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-semibold text-xs text-[var(--color-petrol-800)]">
                      Pakistani Domestic COD Lane Active
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[var(--color-petrol-700)] leading-relaxed">
                      All instruments in your basket qualify for domestic Cash on Delivery. Dispatched from our Punjab distribution centers within 24 hours.
                    </p>
                  </div>
                </div>
              ) : summary.laneEligibility === "mixed" ? (
                <div className="p-4 rounded-sm bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-semibold text-xs text-amber-900">
                      Mixed Order: Domestic COD & Wholesale Export
                    </h2>
                    <p className="mt-0.5 text-[11px] text-amber-800 leading-relaxed">
                      Your basket contains both domestic in-stock items and wholesale export/custom items. You can submit the entire dossier as an institutional RFQ for comprehensive proforma invoicing.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-sm bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] flex items-start gap-3 text-xs text-[var(--color-ink-950)]">
                  <FileSpreadsheet className="w-4 h-4 text-[var(--color-petrol-700)] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-semibold text-xs text-[var(--color-steel-900)]">
                      Institutional Wholesale RFQ Lane
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[var(--color-steel-600)] leading-relaxed">
                      All instruments are configured for institutional hospital and distributor supply with verified CE MDR and ISO 13485 certifications.
                    </p>
                  </div>
                </div>
              )}

              {/* High-Density Specification Table */}
              <div className="bg-white rounded-sm border border-[var(--color-steel-200)] overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)]">
                        <th className="py-3 px-4 font-semibold">Instrument Specification</th>
                        <th className="py-3 px-3 font-semibold">Length & Alloy</th>
                        <th className="py-3 px-3 font-semibold">Channel</th>
                        <th className="py-3 px-3 font-semibold text-center">Batch Quantity</th>
                        <th className="py-3 px-4 font-semibold text-right">Line Valuation</th>
                        <th className="py-3 px-3 font-semibold text-center w-10">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-steel-100)] text-xs">
                      {items.map((item) => {
                        const isCod = item.is_cod_eligible && item.price_pkr != null;
                        const lineTotalPkr = isCod ? item.price_pkr! * item.quantity : null;

                        return (
                          <tr
                            key={item.id}
                            data-testid={`basket-table-row-${item.sku}`}
                            className="hover:bg-[var(--color-steel-50)]/60 transition-colors"
                          >
                            {/* Product Plate & Title */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <Link
                                  to="/products/$slug"
                                  params={{ slug: item.slug }}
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

                                <div className="space-y-0.5 min-w-0">
                                  <div className="font-mono text-[10px] text-[var(--color-petrol-700)] font-semibold">
                                    {item.sku}
                                  </div>
                                  <Link
                                    to="/products/$slug"
                                    params={{ slug: item.slug }}
                                    className="font-semibold text-xs text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-1"
                                  >
                                    {item.name}
                                  </Link>
                                  <div className="text-[10px] font-mono text-[var(--color-steel-500)]">
                                    {item.category_name}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Length & Metallurgy */}
                            <td className="py-3.5 px-3 font-mono">
                              <div className="text-xs text-[var(--color-ink-950)] font-medium">
                                {item.length_mm} mm
                              </div>
                              <div className="text-[10px] text-[var(--color-steel-500)] mt-0.5">
                                {item.material_grade || "German Steel"}
                              </div>
                            </td>

                            {/* Procurement Channel */}
                            <td className="py-3.5 px-3">
                              {isCod ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs text-[10px] font-mono font-medium bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
                                  COD In Stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs text-[10px] font-mono font-medium bg-[var(--color-steel-100)] text-[var(--color-steel-700)] border border-[var(--color-steel-200)]">
                                  Wholesale RFQ
                                </span>
                              )}
                            </td>

                            {/* Quantity Stepper */}
                            <td className="py-3.5 px-3">
                              <div className="flex items-center justify-center border border-[var(--color-steel-200)] rounded-xs overflow-hidden bg-[var(--color-steel-50)] w-fit mx-auto">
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
                                <span className="w-9 text-center text-xs font-mono font-medium text-[var(--color-ink-950)] bg-white py-0.5">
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
                            </td>

                            {/* Line Valuation */}
                            <td className="py-3.5 px-4 text-right font-mono">
                              {lineTotalPkr != null ? (
                                <div>
                                  <span className="font-bold text-xs text-[var(--color-ink-950)]">
                                    PKR {lineTotalPkr.toLocaleString()}
                                  </span>
                                  <div className="text-[10px] text-[var(--color-steel-500)]">
                                    @ PKR {item.price_pkr?.toLocaleString()}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[11px] text-[var(--color-steel-500)]">
                                  RFQ Quoted
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                aria-label={`Remove ${item.name} from basket`}
                                className="text-[var(--color-steel-400)] hover:text-red-600 transition-colors p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Frequently Requested Tray Complements */}
              {complementarySuggestions.length > 0 && (
                <div
                  data-testid="basket-page-complements"
                  className="bg-white rounded-sm border border-[var(--color-steel-200)] p-5 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-[var(--color-steel-100)] pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[var(--color-petrol-600)]" />
                      <h3 className="text-sm font-bold tracking-tight text-[var(--color-ink-950)]">
                        Frequently Requested Together with Your Sourced Instruments
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                      Surgical Tray Complements
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {complementarySuggestions.map((suggestion) => (
                      <div
                        key={suggestion.sku}
                        data-testid={`basket-complement-${suggestion.sku}`}
                        className="p-3 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)]/50 flex flex-col justify-between gap-3 hover:border-[var(--color-steel-300)] transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-[var(--color-petrol-700)] font-semibold">
                              {suggestion.sku}
                            </span>
                            <span className="text-[var(--color-steel-500)]">
                              {suggestion.length_mm ? `${suggestion.length_mm} mm` : "Standard"}
                            </span>
                          </div>

                          <Link
                            to="/products/$slug"
                            params={{ slug: suggestion.slug }}
                            className="block text-xs font-medium text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-2"
                          >
                            {suggestion.name}
                          </Link>

                          <div className="text-[10px] text-[var(--color-steel-500)] font-mono">
                            {suggestion.relationshipReason}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[var(--color-steel-200)] flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-bold text-[var(--color-ink-950)]">
                            {suggestion.price_pkr != null
                              ? `PKR ${suggestion.price_pkr.toLocaleString()}`
                              : "Wholesale RFQ"}
                          </span>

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
                            aria-label={`Add ${suggestion.name} to sourcing dossier`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[10px] font-mono font-semibold bg-white border border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] transition-colors cursor-pointer shadow-2xs"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Continue Browsing Action */}
              <div className="flex items-center justify-between text-xs font-mono">
                <Link
                  to="/products"
                  search={DEFAULT_CATALOG_SEARCH}
                  className="inline-flex items-center gap-1.5 text-[var(--color-petrol-700)] hover:underline"
                >
                  <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                  <span>Add More Instruments from Catalog</span>
                </Link>
              </div>
            </div>

            {/* Right Column (4 cols): Commercial Dossier Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-sm border border-[var(--color-steel-200)] p-5 space-y-5 shadow-2xs">
                <h2 className="text-sm font-semibold tracking-tight text-[var(--color-ink-950)] border-b border-[var(--color-steel-100)] pb-3">
                  Commercial Dossier Summary
                </h2>

                {/* Metrics */}
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[var(--color-steel-600)]">Selected SKUs:</span>
                    <span className="font-semibold text-[var(--color-ink-950)]">
                      {summary.totalItems} distinct types
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span className="text-[var(--color-steel-600)]">Total Units:</span>
                    <span className="font-semibold text-[var(--color-ink-950)]">
                      {summary.totalUnits} pieces
                    </span>
                  </div>

                  {summary.hasCodItems && (
                    <div className="flex justify-between items-baseline pt-2 border-t border-[var(--color-steel-100)]">
                      <span className="text-[var(--color-steel-700)] font-semibold">
                        COD Subtotal:
                      </span>
                      <span className="text-base font-bold text-[var(--color-ink-950)]">
                        PKR {summary.codSubtotalPkr.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {summary.hasCodItems && !summary.freeShippingEligible && (
                    <div className="text-[11px] font-sans text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] p-2 rounded-xs border border-[var(--color-petrol-200)] leading-tight">
                      Free domestic delivery applies to orders above PKR{" "}
                      {COD_FREE_SHIPPING_THRESHOLD_PKR.toLocaleString()}. Add PKR{" "}
                      {(COD_FREE_SHIPPING_THRESHOLD_PKR - summary.codSubtotalPkr).toLocaleString()}{" "}
                      more to qualify.
                    </div>
                  )}
                </div>

                {/* Direct Action CTAs */}
                <div className="space-y-2.5 pt-2">
                  {/* Primary CTA: Official RFQ Dossier */}
                  <Link
                    to="/quote"
                    className="w-full flex items-center justify-center gap-1.5 py-3 px-4 rounded-xs text-xs font-mono font-medium bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Submit Official RFQ Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </Link>

                  {/* Secondary CTA: Domestic COD Checkout (When COD items exist) */}
                  {summary.hasCodItems && (
                    <Link
                      to="/checkout"
                      className="w-full flex items-center justify-center gap-1.5 py-3 px-4 rounded-xs text-xs font-mono font-medium bg-[var(--color-tungsten-500)] text-white hover:bg-[var(--color-tungsten-700)] transition-colors shadow-2xs"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Proceed to Cash on Delivery (COD)</span>
                    </Link>
                  )}
                </div>

                {/* Quality & Assurance Callouts */}
                <div className="pt-4 border-t border-[var(--color-steel-100)] space-y-2.5 text-[11px] text-[var(--color-steel-600)]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-600)] shrink-0" />
                    <span>ISO 13485:2016 Certified Direct Manufacturing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-petrol-600)] shrink-0" />
                    <span>ASTM A967 Chemical Passivation Guaranteed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)] shrink-0" />
                    <span>Formal Proforma Invoice drafted in ≤ 24 Hours</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
