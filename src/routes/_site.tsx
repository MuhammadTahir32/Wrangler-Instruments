import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";

import { LenisProvider } from "../components/motion/LenisProvider";
import { LazyMotionRoot } from "../components/motion/LazyMotionRoot";

export const siteRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "site",
  component: SiteLayout,
});

function SiteLayout(): React.JSX.Element {
  return (
    <LenisProvider>
      <LazyMotionRoot>
        <div data-theme="site" className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Header Landmark */}
      <header className="sticky top-0 z-40 w-full h-18 border-b border-[var(--border-subtle)] bg-[var(--canvas)]/80 backdrop-blur-md px-6 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <img
            src="/brand/wrangler-logo.png"
            alt="Wrangler Surgical Instruments"
            className="h-10 w-auto object-contain"
          />
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a href="/products" className="hover:text-[var(--primary)] transition-colors">Products</a>
          <a href="/about" className="hover:text-[var(--primary)] transition-colors">Craft & Origin</a>
          <a href="/certifications" className="hover:text-[var(--primary)] transition-colors">Quality & Certs</a>
          <a href="/quote" className="hover:text-[var(--primary)] transition-colors">RFQ Dossier</a>
        </nav>
        <div className="flex items-center gap-4">
          <a
            href="/quote"
            className="px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] text-white text-xs font-semibold tracking-wide uppercase hover:bg-[var(--color-petrol-700)] transition-colors focus-visible"
          >
            Request Quotation
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer Landmark */}
      <footer className="border-t border-[var(--border-strong)] bg-[var(--color-ink-950)] text-[var(--color-steel-200)] py-12 px-6">
        <div className="container-page flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-[var(--color-steel-400)]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-white">WRANGLER SURGICAL INSTRUMENTS</span>
            <span>· Sialkot, Pakistan</span>
          </div>
          <div>ISO 13485:2016 · CE MDR Class Ir · UKCA · US FDA Registered</div>
          <div>© 2026 Wrangler Surgical. All rights reserved.</div>
        </div>
      </footer>
    </div>
  </LazyMotionRoot>
</LenisProvider>
  );
}
