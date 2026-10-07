import React from "react";

/**
 * Calibrated skeleton loading state for route transitions
 */
export function PendingComponent(): React.JSX.Element {
  return (
    <div className="container-page py-16 animate-pulse" role="status" aria-busy="true">
      <div className="h-6 w-36 bg-[var(--color-steel-200)] rounded-sm mb-4" />
      <div className="h-12 w-3/4 max-w-xl bg-[var(--color-steel-200)] rounded-sm mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="aspect-[4/5] bg-[var(--color-steel-200)] rounded-sm" />
        ))}
      </div>
      <span className="sr-only">Loading surgical catalog...</span>
    </div>
  );
}
