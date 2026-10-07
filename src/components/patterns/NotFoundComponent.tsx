import React from "react";
import { Search } from "lucide-react";

/**
 * 404 Not Found Screen — Calibrated Empty Surgical Tray
 */
export function NotFoundComponent(): React.JSX.Element {
  return (
    <div className="container-page py-28 flex flex-col items-center justify-center text-center">
      <div className="w-20 h-20 rounded-full bg-[var(--color-steel-100)] border border-[var(--border-default)] flex items-center justify-center mb-6">
        <Search className="w-8 h-8 text-[var(--color-steel-500)]" />
      </div>
      <div className="eyebrow mb-2">Error 404 / Instrument Not Found</div>
      <h1 className="text-3xl md:text-4xl font-bold font-heading text-[var(--text-primary)] mb-4">
        This Specimen Does Not Exist
      </h1>
      <p className="max-w-md text-sm text-[var(--text-muted)] mb-8">
        The catalog route or instrument SKU you requested could not be located in our master index.
        It may have been reclassified or updated.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <a
          href="/products"
          className="inline-flex items-center px-6 py-3 rounded-sm bg-[var(--color-petrol-600)] text-white text-sm font-medium hover:bg-[var(--color-petrol-700)] transition-colors focus-visible"
        >
          Browse 28 Clinical Categories
        </a>
        <a
          href="/contact"
          className="inline-flex items-center px-6 py-3 rounded-sm border border-[var(--border-default)] text-sm font-medium hover:bg-[var(--color-steel-100)] transition-colors focus-visible"
        >
          Contact Sialkot Works
        </a>
      </div>
    </div>
  );
}
