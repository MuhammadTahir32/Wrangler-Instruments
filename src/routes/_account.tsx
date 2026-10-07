import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";

export const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "account",
  head: () => ({
    meta: [
      { title: "Customer Portal | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AccountLayout,
});

function AccountLayout(): React.JSX.Element {
  return (
    <div data-theme="site" className="min-h-screen bg-[var(--canvas)] flex flex-col">
      <header className="h-16 border-b border-[var(--border-subtle)] bg-white px-6 flex items-center justify-between">
        <a href="/" className="font-mono text-sm font-semibold tracking-wider">
          WRANGLER / ACCOUNT
        </a>
        <a href="/" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          ← Back to Catalog
        </a>
      </header>
      <main className="container-page py-12 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
