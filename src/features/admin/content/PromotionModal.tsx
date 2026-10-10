/**
 * Promotion & Discount Voucher Modal Editor
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, Tag } from "lucide-react";
import type { PromotionRecord } from "./admin-content-store";

export interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  promotion: PromotionRecord | null;
  onSave: (promotion: Omit<PromotionRecord, "createdAt"> & { createdAt?: string }) => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  onClose,
  promotion,
  onSave,
}) => {
  const [code, setCode] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed_pkr">("percentage");
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minOrderAmountPkr, setMinOrderAmountPkr] = useState<number>(50000);
  const [maxDiscountPkr, setMaxDiscountPkr] = useState<string>("");
  const [validFrom, setValidFrom] = useState<string>("");
  const [validUntil, setValidUntil] = useState<string>("");
  const [usageLimit, setUsageLimit] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>(true);

  useEffect(() => {
    if (promotion) {
      setCode(promotion.code);
      setName(promotion.name);
      setDiscountType(promotion.discountType);
      setDiscountValue(promotion.discountValue);
      setMinOrderAmountPkr(promotion.minOrderAmountPkr);
      setValidFrom(promotion.validFrom.split("T")[0] ?? "");
      setValidUntil(promotion.validUntil.split("T")[0] ?? "");
      setUsageLimit(promotion.usageLimit ? String(promotion.usageLimit) : "");
      setIsActive(promotion.isActive);
    } else {
      setCode("");
      setName("");
      setDiscountType("percentage");
      setDiscountValue(10);
      setMinOrderAmountPkr(50000);
      setMaxDiscountPkr("");
      setValidFrom(new Date().toISOString().split("T")[0] ?? "");
      // Default valid 90 days out
      const future = new Date();
      future.setDate(future.getDate() + 90);
      setValidUntil(future.toISOString().split("T")[0] ?? "");
      setUsageLimit("");
      setIsActive(true);
    }
  }, [promotion, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    onSave({
      id: promotion ? promotion.id : `promo-${Date.now()}`,
      code: code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "-"),
      name: name.trim(),
      discountType,
      discountValue: Math.max(1, Number(discountValue) || 1),
      minOrderAmountPkr: Math.max(0, Number(minOrderAmountPkr) || 0),
      maxDiscountPkr: maxDiscountPkr ? Number(maxDiscountPkr) : undefined,
      validFrom: validFrom ? `${validFrom}T00:00:00Z` : new Date().toISOString(),
      validUntil: validUntil ? `${validUntil}23:59:59Z` : new Date().toISOString(),
      usageLimit: usageLimit ? Math.max(1, Number(usageLimit)) : undefined,
      timesUsed: promotion ? promotion.timesUsed : 0,
      isActive,
      createdAt: promotion?.createdAt,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg border border-[var(--color-steel-200)] overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>{promotion ? "EDIT PROMOTION" : "NEW VOUCHER"}</span>
              </span>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">
                B2B & COD Incentives
              </span>
            </div>
            <h2
              id="promo-modal-title"
              className="text-lg font-bold text-[var(--color-ink-950)]"
            >
              {promotion ? promotion.name : "Create Promotion Campaign"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Voucher Code *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. SIALKOT-2026"
                className="w-full text-xs font-mono font-bold px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)] tracking-wider"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed_pkr")}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              >
                <option value="percentage">Percentage (%) Off</option>
                <option value="fixed_pkr">Fixed Amount (PKR) Off</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
              Campaign Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Direct Sialkot Factory Incentive"
              className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                {discountType === "percentage" ? "Discount (%)" : "Discount (PKR)"} *
              </label>
              <input
                type="number"
                min={1}
                max={discountType === "percentage" ? 100 : undefined}
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Min. Order (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={minOrderAmountPkr}
                onChange={(e) => setMinOrderAmountPkr(Number(e.target.value))}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Max Cap (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={maxDiscountPkr}
                onChange={(e) => setMaxDiscountPkr(e.target.value)}
                placeholder="Unlimited"
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Valid From
              </label>
              <input
                type="date"
                required
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Valid Until
              </label>
              <input
                type="date"
                required
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)]">
            <input
              type="checkbox"
              id="isPromoActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
            />
            <label htmlFor="isPromoActive" className="text-xs cursor-pointer select-none">
              <span className="font-semibold text-[var(--color-ink-950)]">
                Active & Redeemable at Checkout
              </span>
              <span className="block text-[11px] text-[var(--color-steel-500)]">
                Customers can apply this voucher during RFQ or COD checkout.
              </span>
            </label>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[var(--color-steel-200)] flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{promotion ? "Update Promotion" : "Create Promotion"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
