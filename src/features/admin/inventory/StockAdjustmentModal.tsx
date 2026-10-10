/**
 * Stock Adjustment Modal Dialog Component
 * Wrangler Surgical Instruments · P6-12
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 02
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  PackagePlus,
  PackageMinus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import {
  type InventoryItem,
  type MovementReason,
  type AdjustStockInput,
  REASON_CONFIG,
  computeStockHealth,
} from "./admin-inventory-store";

export interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onConfirm: (input: AdjustStockInput) => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  item,
  onConfirm,
}) => {
  const [direction, setDirection] = useState<"+" | "-">("+");
  const [quantity, setQuantity] = useState<string>("10");
  const [reason, setReason] = useState<MovementReason>("batch_receipt");
  const [referenceId, setReferenceId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync default direction when reason changes
  useEffect(() => {
    const config = REASON_CONFIG[reason];
    if (config.defaultSign === "+") {
      setDirection("+");
    } else if (config.defaultSign === "-") {
      setDirection("-");
    }
  }, [reason]);

  // Reset form when modal opens with an item
  useEffect(() => {
    if (item && isOpen) {
      setDirection("+");
      setQuantity("10");
      setReason("batch_receipt");
      setReferenceId(`BATCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
      setNotes("");
      setErrorMessage(null);
    }
  }, [item, isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const parsedQty = parseInt(quantity, 10) || 0;
  const signedDelta = direction === "+" ? parsedQty : -parsedQty;
  const projectedOnHand = Math.max(0, item.onHand + signedDelta);
  const projectedAvailable = Math.max(0, projectedOnHand - item.allocated);
  const projectedHealth = computeStockHealth(projectedOnHand, item.reorderThreshold);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (parsedQty <= 0) {
      setErrorMessage("Adjustment quantity must be greater than zero.");
      return;
    }

    if (direction === "-" && item.onHand - parsedQty < 0) {
      setErrorMessage(
        `Cannot deduct ${parsedQty} units. Current on-hand inventory is only ${item.onHand} units.`
      );
      return;
    }

    if (!referenceId.trim()) {
      setErrorMessage("Please specify a batch, order, or audit reference ID.");
      return;
    }

    onConfirm({
      itemId: item.id,
      delta: signedDelta,
      reason,
      referenceId: referenceId.trim(),
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjustment-modal-title"
    >
      <div className="bg-white rounded-lg border border-[var(--color-steel-200)] shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-700)] text-white flex items-center justify-center">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="adjustment-modal-title"
                className="text-base font-bold text-[var(--color-ink-950)]"
              >
                Record Inventory Stock Adjustment
              </h2>
              <div className="text-xs text-[var(--color-steel-500)] font-mono">
                SKU: <strong className="text-[var(--color-ink-950)]">{item.sku}</strong> · {item.locationName}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Item Identification Card */}
          <div className="p-3 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)]">
            <div className="text-xs font-semibold text-[var(--color-ink-950)]">
              {item.name}
            </div>
            <div className="text-[11px] text-[var(--color-steel-500)] font-mono mt-0.5">
              Category: {item.category} · Alloy: {item.material}
            </div>

            {/* Current Stock Metrics Quadrant */}
            <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-[var(--color-steel-200)] text-center font-mono">
              <div className="p-1.5 bg-white rounded border border-[var(--color-steel-100)]">
                <div className="text-[10px] text-[var(--color-steel-500)] uppercase">On-Hand</div>
                <div className="text-sm font-bold text-[var(--color-ink-950)] tabular-nums">
                  {item.onHand}
                </div>
              </div>

              <div className="p-1.5 bg-white rounded border border-[var(--color-steel-100)]">
                <div className="text-[10px] text-[var(--color-steel-500)] uppercase">Reserved</div>
                <div className="text-sm font-bold text-amber-700 tabular-nums">
                  {item.allocated}
                </div>
              </div>

              <div className="p-1.5 bg-white rounded border border-[var(--color-steel-100)]">
                <div className="text-[10px] text-[var(--color-steel-500)] uppercase">Available</div>
                <div className="text-sm font-bold text-emerald-700 tabular-nums">
                  {item.available}
                </div>
              </div>

              <div className="p-1.5 bg-white rounded border border-[var(--color-steel-100)]">
                <div className="text-[10px] text-[var(--color-steel-500)] uppercase">Reorder Pt</div>
                <div className="text-sm font-bold text-[var(--color-steel-700)] tabular-nums">
                  {item.reorderThreshold}
                </div>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form Controls Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reason Selector */}
            <div>
              <label
                htmlFor="adjustment-reason"
                className="block text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider mb-1.5"
              >
                Movement Reason *
              </label>
              <select
                id="adjustment-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as MovementReason)}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              >
                {Object.entries(REASON_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label} ({cfg.defaultSign})
                  </option>
                ))}
              </select>
            </div>

            {/* Direction Toggle */}
            <div>
              <label className="block text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider mb-1.5">
                Adjustment Direction *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDirection("+")}
                  className={`py-2 px-3 rounded text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors border ${
                    direction === "+"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs"
                      : "bg-white text-[var(--color-steel-600)] border-[var(--color-steel-300)] hover:bg-[var(--color-steel-50)]"
                  }`}
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>Increase (+)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDirection("-")}
                  className={`py-2 px-3 rounded text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors border ${
                    direction === "-"
                      ? "bg-rose-50 text-rose-800 border-rose-300 shadow-xs"
                      : "bg-white text-[var(--color-steel-600)] border-[var(--color-steel-300)] hover:bg-[var(--color-steel-50)]"
                  }`}
                >
                  <PackageMinus className="w-3.5 h-3.5" />
                  <span>Deduct (-)</span>
                </button>
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <label
                htmlFor="adjustment-qty"
                className="block text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider mb-1.5"
              >
                Quantity Delta (Units) *
              </label>
              <input
                id="adjustment-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)] tabular-nums"
                placeholder="10"
                required
              />
            </div>

            {/* Reference ID Input */}
            <div>
              <label
                htmlFor="adjustment-ref"
                className="block text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider mb-1.5"
              >
                Reference ID *
              </label>
              <input
                id="adjustment-ref"
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                placeholder="e.g. BATCH-2026-094"
                required
              />
            </div>
          </div>

          {/* Operational Audit Notes */}
          <div>
            <label
              htmlFor="adjustment-notes"
              className="block text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider mb-1.5"
            >
              Metallurgy & Warehouse Audit Notes
            </label>
            <textarea
              id="adjustment-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              placeholder="e.g. Forging heat-treatment batch verified by SGS lab report; hardness at 52 HRC."
            />
          </div>

          {/* Live Projection Pill */}
          <div className="p-3 bg-[var(--color-petrol-50)] rounded border border-[var(--color-petrol-200)] flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-[var(--color-steel-600)]">Projected On-Hand: </span>
              <strong className="text-[var(--color-ink-950)] tabular-nums">
                {projectedOnHand} Units
              </strong>{" "}
              <span className="text-[11px] text-[var(--color-steel-500)]">
                ({signedDelta >= 0 ? `+${signedDelta}` : signedDelta})
              </span>
              <span className="mx-2 text-[var(--color-steel-300)]">|</span>
              <span className="text-[var(--color-steel-600)]">Available: </span>
              <strong className="text-emerald-700 tabular-nums">
                {projectedAvailable}
              </strong>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[var(--color-steel-600)]">Health:</span>
              {projectedHealth === "healthy" ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Healthy</span>
                </span>
              ) : projectedHealth === "low_stock" ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Low Stock</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-rose-50 text-rose-800 border border-rose-200 font-bold">
                  <XCircle className="w-3 h-3" />
                  <span>Out of Stock</span>
                </span>
              )}
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[var(--color-steel-100)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Apply Stock Movement</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
