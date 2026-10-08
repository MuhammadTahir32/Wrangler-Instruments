import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { AccountPage } from "@/features/account";

export const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "account",
  head: () => ({
    meta: [
      { title: "Customer Account Portal | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AccountLayout,
});

function AccountLayout(): React.JSX.Element {
  return (
    <div data-theme="site" className="min-h-screen bg-[var(--canvas)] flex flex-col">
      <header className="h-16 border-b border-[var(--border-subtle)] bg-white px-6 flex items-center justify-between">
        <a href="/" className="font-mono text-sm font-semibold tracking-wider text-[var(--color-petrol-700)]">
          WRANGLER / ACCOUNT
        </a>
        <div className="flex items-center gap-4 text-xs">
          <a href="/products" className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            ← Browse Catalog
          </a>
          <a href="/quote" className="text-[var(--color-petrol-600)] font-semibold hover:underline">
            Request Quote
          </a>
        </div>
      </header>
      <main className="container-page py-10 flex-1 max-w-6xl mx-auto px-4 w-full">
        <AccountPage />
        <Outlet />
      </main>
    </div>
  );
}
