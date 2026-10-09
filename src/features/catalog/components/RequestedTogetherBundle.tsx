import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Check, ShoppingBag, Sparkles, ShieldCheck, Layers } from "lucide-react";
import type { CoQuotedBundle, CoQuotedItem } from "../recommendations";
import { useOptionalBasket } from "@/features/basket/BasketContext";

export interface RequestedTogetherBundleProps {
  bundle: CoQuotedBundle;
  className?: string;
}

export function RequestedTogetherBundle({
  bundle,
  className = "",
}: RequestedTogetherBundleProps): React.JSX.Element {
  const basket = useOptionalBasket();

  // Selected companion SKUs (anchorItem is always included and locked)
  const [selectedCompanionSkus, setSelectedCompanionSkus] = useState<Set<string>>(
    () => new Set(bundle.companionItems.map((c) => c.sku)),
  );
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  const toggleCompanion = (sku: string): void => {
    setSelectedCompanionSkus((prev) => {
      const next = new Set(prev);
      if (next.has(sku)) {
        next.delete(sku);
      } else {
        next.add(sku);
      }
      return next;
    });
  };

  // Compile active bundle items
  const activeCompanions = bundle.companionItems.filter((c) =>
    selectedCompanionSkus.has(c.sku),
  );
  const activeItems: CoQuotedItem[] = [bundle.anchorItem, ...activeCompanions];

  const activeTotalPkr = activeItems.every((it) => it.is_cod_eligible && it.price_pkr != null)
    ? activeItems.reduce((acc, it) => acc + (it.price_pkr || 0), 0)
    : null;

  const hasQuoteOnly = activeItems.some((it) => it.is_quote_only);

  const handleAddBundleToBasket = (): void => {
    if (!basket) return;

    const basketItemsToAdd = activeItems.map((item) => ({
      sku: item.sku,
      slug: item.slug,
      name: item.name,
      category_name: item.category_name,
      category_slug: item.category_slug,
      clinical_grade: item.clinical_grade,
      primary_image_url: item.primary_image_url,
      length_mm: item.length_mm || 140,
      quantity: item.moq || 1,
      moq: item.moq || 1,
      pack_size: item.pack_size || 1,
      price_pkr: item.price_pkr,
      price_usd: item.price_usd,
      is_cod_eligible: item.is_cod_eligible,
      is_quote_only: item.is_quote_only,
      selected_size_label: item.selected_size_label,
    }));

    if (basket.addItems) {
      basket.addItems(basketItemsToAdd, true);
    } else {
      basketItemsToAdd.forEach((bi) => basket.addItem(bi, false));
      basket.openDrawer();
    }

    setIsAddedSuccess(true);
    setTimeout(() => {
      setIsAddedSuccess(false);
    }, 3000);
  };

  return (
    <section
      data-testid="requested-together-bundle"
      className={`rounded-sm border border-[var(--color-steel-200)] bg-white p-5 sm:p-7 shadow-xs space-y-6 ${className}`}
    >
      {/* 1. Technical Dossier Header */}
      <div className="border-b border-[var(--color-steel-100)] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="eyebrow text-[var(--color-petrol-700)] text-xs flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              FREQUENTLY REQUESTED TOGETHER · CLINICAL TRAY COMPANIONS
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-[var(--color-steel-100)] text-[var(--color-steel-700)]">
              {bundle.procedureCategory}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-ink-950)]">
            {bundle.bundleTitle}
          </h3>
          <p className="text-xs text-[var(--color-steel-600)] max-w-2xl">
            {bundle.bundleDescription}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-center">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] border border-[var(--color-petrol-200)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Pre-Calibrated Surgical Suite</span>
          </span>
        </div>
      </div>

      {/* 2. Visual Instrument Equation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Stage: Bundle Specimen Cards with Plus Connectors (8 cols on lg) */}
        <div className="lg:col-span-8 flex flex-col sm:flex-row items-center gap-3 sm:gap-2">
          {/* A. Anchor Primary Instrument */}
          <div
            data-testid={`bundle-card-${bundle.anchorItem.sku}`}
            className="flex-1 w-full sm:w-auto p-3.5 rounded border-2 border-[var(--color-petrol-600)] bg-[var(--color-petrol-50)]/30 flex flex-col justify-between min-h-[170px]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-[var(--color-petrol-600)] text-white">
                  Anchor Item
                </span>
                <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                  {bundle.anchorItem.sku}
                </span>
              </div>

              <Link
                to="/products/$slug"
                params={{ slug: bundle.anchorItem.slug }}
                className="font-medium text-xs text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-2"
              >
                {bundle.anchorItem.name}
              </Link>
              <div className="text-[11px] text-[var(--color-steel-600)] font-mono">
                {bundle.anchorItem.length_mm ? `${bundle.anchorItem.length_mm} mm · ` : ""}
                {bundle.anchorItem.clinical_grade === "operating_room" ? "OR Grade" : "Surgical"}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--color-steel-200)] flex items-center justify-between font-mono text-xs">
              <span className="text-[11px] text-[var(--color-steel-500)]">
                {bundle.anchorItem.category_name}
              </span>
              <span className="font-bold text-[var(--color-ink-950)]">
                {bundle.anchorItem.price_pkr != null
                  ? `PKR ${bundle.anchorItem.price_pkr.toLocaleString()}`
                  : "Wholesale RFQ"}
              </span>
            </div>
          </div>

          {/* Connectors & Companion Cards */}
          {bundle.companionItems.map((comp) => {
            const isChecked = selectedCompanionSkus.has(comp.sku);

            return (
              <React.Fragment key={comp.sku}>
                {/* Plus connector */}
                <div
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] text-[var(--color-steel-600)] flex items-center justify-center shrink-0 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </div>

                {/* Companion Specimen Card */}
                <div
                  data-testid={`bundle-card-${comp.sku}`}
                  className={`flex-1 w-full sm:w-auto p-3.5 rounded border transition-all flex flex-col justify-between min-h-[170px] ${
                    isChecked
                      ? "border-[var(--color-steel-300)] bg-white shadow-2xs"
                      : "border-[var(--color-steel-200)] bg-[var(--color-steel-50)] opacity-60"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <label className="flex items-center gap-1.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompanion(comp.sku)}
                          aria-label={`Include ${comp.name} in bundle`}
                          data-testid={`bundle-checkbox-${comp.sku}`}
                          className="w-3.5 h-3.5 text-[var(--color-petrol-600)] rounded-xs border-[var(--color-steel-300)] focus:ring-[var(--color-petrol-600)]"
                        />
                        <span className="text-[10px] font-mono text-[var(--color-petrol-700)] font-medium">
                          Tray Companion
                        </span>
                      </label>
                      <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                        {comp.sku}
                      </span>
                    </div>

                    <Link
                      to="/products/$slug"
                      params={{ slug: comp.slug }}
                      className="font-medium text-xs text-[var(--color-ink-950)] hover:text-[var(--color-petrol-700)] transition-colors line-clamp-2"
                    >
                      {comp.name}
                    </Link>
                    <div className="text-[11px] text-[var(--color-steel-600)] font-mono">
                      {comp.length_mm ? `${comp.length_mm} mm · ` : ""}
                      {comp.clinical_grade === "operating_room" ? "OR Grade" : "Surgical"}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--color-steel-200)] flex items-center justify-between font-mono text-xs">
                    <span className="text-[11px] text-[var(--color-steel-500)]">
                      {comp.category_name}
                    </span>
                    <span className="font-bold text-[var(--color-ink-950)]">
                      {comp.price_pkr != null
                        ? `PKR ${comp.price_pkr.toLocaleString()}`
                        : "Wholesale RFQ"}
                    </span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Stage: Commercial Bundle Action Box (4 cols on lg) */}
        <div className="lg:col-span-4 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-600)]">
              <span>Bundle Selection:</span>
              <span className="font-bold text-[var(--color-ink-950)]">
                {activeItems.length} {activeItems.length === 1 ? "Instrument" : "Instruments"}
              </span>
            </div>

            {/* Price display */}
            <div className="pt-2">
              {activeTotalPkr != null && !hasQuoteOnly ? (
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--color-ink-950)]">
                    PKR {activeTotalPkr.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--color-petrol-700)] font-mono">
                    Domestic COD Eligible · Fast Dispatch
                  </div>
                </div>
              ) : (
                <div>
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-100)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
                    <Sparkles className="w-3 h-3" />
                    <span>Wholesale Export RFQ Bundle</span>
                  </div>
                  <div className="text-[11px] text-[var(--color-steel-600)] mt-1 font-mono">
                    Consolidated Proforma Quote in ≤ 24h
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action CTA Button */}
          <button
            type="button"
            onClick={handleAddBundleToBasket}
            data-testid="add-bundle-button"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs cursor-pointer"
          >
            {isAddedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Added Complete Set to Basket!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {hasQuoteOnly
                    ? `Add Bundle to RFQ (${activeItems.length} Items)`
                    : `Add Bundle to Basket (${activeItems.length} Items)`}
                </span>
              </>
            )}
          </button>

          {/* Reassurance Micro-Copy */}
          <div className="text-[10px] text-center text-[var(--color-steel-500)] font-mono">
            {activeItems.length} calibrated instruments configured for immediate tray integration.
          </div>
        </div>
      </div>
    </section>
  );
}
