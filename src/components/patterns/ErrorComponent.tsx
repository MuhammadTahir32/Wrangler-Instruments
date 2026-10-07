import React from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Resilient Error Boundary Screen for catastrophic or network route errors
 */
export function ErrorComponent({
  error,
  reset,
}: ErrorComponentProps): React.JSX.Element {
  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "An unexpected error occurred while communicating with our catalog service. Your cart and session remain safe.";

  return (
    <div className="container-page py-24 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-[var(--color-error-solid)]/30 rounded-lg p-8 shadow-lg text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-[var(--color-error-tint)] flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-[var(--color-error-solid)]" />
        </div>
        <div className="eyebrow text-[var(--color-error-solid)] mb-2">System Interruption</div>
        <h2 className="text-2xl font-bold font-heading text-[var(--text-primary)] mb-3">
          Unable to Load Section
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-6">{errorMessage}</p>
        <div className="flex items-center justify-center gap-4">
          {reset && (
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[var(--color-petrol-600)] text-white text-sm font-medium hover:bg-[var(--color-petrol-700)] transition-colors focus-visible"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Connection
            </button>
          )}
          <a
            href="/"
            className="inline-flex items-center px-5 py-2.5 rounded-sm border border-[var(--border-default)] text-sm font-medium hover:bg-[var(--color-steel-100)] transition-colors focus-visible"
          >
            Return to Homepage
          </a>
        </div>
      </div>
    </div>
  );
}
