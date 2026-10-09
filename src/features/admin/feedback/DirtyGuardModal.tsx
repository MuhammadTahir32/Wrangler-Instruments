/**
 * Dirty State Discard Confirmation Modal
 * Wrangler Surgical Instruments · P6-02
 * Matches HIFI-ADMIN-SPEC.md §5.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { AlertTriangle, X } from "lucide-react";

export interface DirtyGuardModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmDiscard: () => void;
  title?: string;
  message?: string;
}

export function DirtyGuardModal({
  isOpen,
  onCancel,
  onConfirmDiscard,
  title = "Unsaved Changes Detected",
  message = "You have modified fields that have not been saved to the database. Leaving this page will discard all unsaved edits.",
}: DirtyGuardModalProps): React.JSX.Element | null {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dirty-guard-title"
      data-testid="dirty-guard-modal"
      className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center animate-in fade-in duration-150"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/60 backdrop-blur-2xs transition-opacity"
        onClick={onCancel}
      />

      {/* Dialog Box */}
      <div className="relative w-full max-w-md bg-white rounded-md border border-[var(--color-steel-200)] shadow-2xl p-6 space-y-5 z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xs bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="dirty-guard-title"
                className="text-sm font-bold text-[var(--color-ink-950)]"
              >
                {title}
              </h2>
              <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                Confirmation Required
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1 rounded-xs text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[var(--color-steel-600)] leading-relaxed font-sans">
          {message}
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--color-steel-100)]">
          <button
            type="button"
            onClick={onCancel}
            data-testid="dirty-guard-cancel-btn"
            className="px-3.5 py-2 rounded-xs border border-[var(--color-steel-300)] bg-white text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer"
          >
            Keep Editing
          </button>

          <button
            type="button"
            onClick={onConfirmDiscard}
            data-testid="dirty-guard-discard-btn"
            className="px-3.5 py-2 rounded-xs bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            Discard Changes
          </button>
        </div>
      </div>
    </div>
  );
}
