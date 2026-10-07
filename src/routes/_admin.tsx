import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { LayoutDashboard, FileText, Package, Layers, Settings, ShieldCheck } from "lucide-react";

export const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "admin",
  head: () => ({
    meta: [
      { title: "Admin Portal | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout(): React.JSX.Element {
  return (
    <div data-theme="admin" className="min-h-screen flex bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Ink-950 Sidebar */}
      <aside className="w-64 bg-[var(--color-ink-950)] text-[var(--color-steel-300)] flex flex-col justify-between border-r border-[#1a262a] flex-shrink-0">
        <div>
          <div className="h-16 px-6 flex items-center border-b border-[#1a262a]">
            <img
              src="/brand/wrangler-logo-white.png"
              alt="Wrangler Admin"
              className="h-8 w-auto object-contain"
            />
          </div>
          <nav className="p-4 space-y-1">
            <a
              href="/admin/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Dashboard
            </a>
            <a
              href="/admin/quotes"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <FileText className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Quotes & RFQs
            </a>
            <a
              href="/admin/orders"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <Package className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Domestic Orders (COD)
            </a>
            <a
              href="/admin/products"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <Layers className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Products Catalog
            </a>
            <a
              href="/admin/certificates"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Certificates & QA
            </a>
            <a
              href="/admin/settings"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-[#142024] hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4 text-[var(--color-petrol-400)]" />
              Settings
            </a>
          </nav>
        </div>

        <div className="p-4 border-t border-[#1a262a] text-xs text-[var(--color-steel-500)] flex items-center justify-between">
          <span>Wrangler Ops v1.0</span>
          <span className="font-mono text-emerald-400">● LIVE</span>
        </div>
      </aside>

      {/* Main Administrative Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[var(--border-default)] px-8 flex items-center justify-between">
          <div className="text-sm font-medium text-[var(--text-muted)]">
            Admin Directorate / Operations
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="px-2 py-1 bg-[var(--color-steel-100)] rounded-sm">
              Cloudflare Edge: Active
            </span>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
