import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

export interface CatalogErrorProps {
  message?: string;
  onRetry?: () => void;
  onReset?: () => void;
}

export function CatalogError({
  message = "Failed to load surgical catalog specifications. Please verify network connectivity or reset filters.",
  onRetry,
  onReset,
}: CatalogErrorProps): React.JSX.Element {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-sm border border-[var(--color-steel-300)] bg-white p-8 sm:p-12 text-center my-6 shadow-2xs"
    >
      <div className="w-12 h-12 rounded-full bg-[var(--color-steel-100)] text-[var(--color-petrol-700)] flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-base sm:text-lg font-bold text-[var(--color-ink-950)] mb-2 font-sans">
        Catalog Specification Request Interrupted
      </h3>

      <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-lg mx-auto mb-6 leading-relaxed">
        {message}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded text-xs font-mono font-medium bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors cursor-pointer shadow-xs"
          >
            Retry Request
          </button>
        )}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-mono font-medium border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Parameters</span>
          </button>
        )}
      </div>
    </div>
  );
}
