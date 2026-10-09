/**
 * Master Administrative Route Layout & Gateway
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.1 - §2.3
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { createRoute, Outlet, Link } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import {
  AdminShell,
  AdminProductsListPage,
  AdminProductEditorPage,
  AdminCategoriesPage,
  AdminMediaPage,
  AdminOrdersListPage,
  AdminOrderDetailPage,
  AdminQuotesListPage,
  AdminQuoteDetailPage,
  AdminCertificatesPage,
  AdminSettingsPage,
  AdminTeamPage,
} from "@/features/admin";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-store";
import {
  FileText,
  Package,
  Layers,
  ShieldCheck,
  Settings,
  Activity,
  ArrowRight,
  Command,
  Clock,
  Sparkles,
} from "lucide-react";

export const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "admin",
  head: () => ({
    meta: [
      { title: "Admin Operations Directorate | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

export const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/",
  component: AdminOverviewCanvas,
});

export const adminDashboardRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "dashboard",
  component: AdminOverviewCanvas,
});

export const adminProductsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "products",
  validateSearch: (search: Record<string, unknown>): { id?: string } => ({
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: AdminProductsRouteComponent,
});

export const adminCategoriesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "categories",
  component: AdminCategoriesPage,
});

export const adminMediaRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "media",
  component: AdminMediaPage,
});

export const adminOrdersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "orders",
  validateSearch: (search: Record<string, unknown>): { id?: string } => ({
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: AdminOrdersRouteComponent,
});

export const adminQuotesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "quotes",
  validateSearch: (search: Record<string, unknown>): { id?: string } => ({
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: AdminQuotesRouteComponent,
});

export const adminCertificatesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "certificates",
  component: AdminCertificatesPage,
});

export const adminSettingsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "settings",
  component: AdminSettingsPage,
});

export const adminTeamRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "team",
  component: AdminTeamPage,
});

function AdminProductsRouteComponent(): React.JSX.Element {
  const search = adminProductsRoute.useSearch();
  if (search.id) {
    return <AdminProductEditorPage productId={search.id} />;
  }
  return <AdminProductsListPage />;
}

function AdminOrdersRouteComponent(): React.JSX.Element {
  const search = adminOrdersRoute.useSearch();
  if (search.id) {
    return <AdminOrderDetailPage orderId={search.id} />;
  }
  return <AdminOrdersListPage />;
}

function AdminQuotesRouteComponent(): React.JSX.Element {
  const search = adminQuotesRoute.useSearch();
  if (search.id) {
    return <AdminQuoteDetailPage quoteId={search.id} />;
  }
  return <AdminQuotesListPage />;
}

function AdminLayout(): React.JSX.Element {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}

function AdminOverviewCanvas(): React.JSX.Element {
  const { staffUser } = useAdminAuth();

  const quickActionCards = [
    {
      title: "Quotes & RFQ Dossiers",
      desc: "Manage international hospital tenders, export proforma quotes, and price locks.",
      href: "/admin/quotes",
      icon: FileText,
      badge: "8 Pending",
      badgeColor: "bg-[var(--color-tungsten-500)] text-white",
    },
    {
      title: "Domestic Orders (COD)",
      desc: "Process Cash-on-Delivery dispatches across Pakistan with automated courier booking.",
      href: "/admin/orders",
      icon: Package,
      badge: "4 Ready to Pack",
      badgeColor: "bg-[var(--color-petrol-700)] text-white",
    },
    {
      title: "Surgical Products Catalog",
      desc: "Update technical specs, ISO 13485 compliance certificates, and 12-lot steel batches.",
      href: "/admin/products",
      icon: Layers,
      badge: "154 SKUs",
      badgeColor: "bg-[var(--color-steel-200)] text-[var(--color-steel-800)]",
    },
    {
      title: "Certificates & QA Matrix",
      desc: "Manage CE MDR, UKCA, US FDA certificates, and mill test metallurgical reports.",
      href: "/admin/certificates",
      icon: ShieldCheck,
      badge: "All Valid",
      badgeColor: "bg-emerald-600 text-white",
    },
    {
      title: "System & Governance Settings",
      desc: "Configure COD threshold rules, city courier zones, and automated staff email routing.",
      href: "/admin/settings",
      icon: Settings,
      badge: "Configured",
      badgeColor: "bg-[var(--color-steel-200)] text-[var(--color-steel-800)]",
    },
    {
      title: "Audit & Security Logs",
      desc: "Immutable ledger tracking all operator logins, role elevations, and quote exports.",
      href: "/admin/audit",
      icon: Activity,
      badge: "Active",
      badgeColor: "bg-emerald-600 text-white",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* 1. Header Hero Banner */}
      <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-petrol-50)] rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                <Sparkles className="w-3 h-3 text-[var(--color-petrol-600)]" />
                <span>OPS SHELL v1.0 ONLINE</span>
              </span>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">
                Session ID: {staffUser?.id || "anonymous"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink-950)]">
              Welcome back, {staffUser?.fullName || "Director"}
            </h1>

            <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-2xl">
              Connected as <span className="font-semibold text-[var(--color-ink-950)]">{staffUser?.roleTitle}</span> with{" "}
              <span className="font-mono text-[var(--color-petrol-700)] font-semibold">
                {staffUser?.role === "owner" ? "Full Super-Admin (*)" : `${staffUser?.permissions.length || 0} RBAC Permissions`}
              </span>. Sialkot forging & Lahore logistics systems synchronised.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <div className="px-3 py-2 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
              <span>Sialkot: PKT (UTC+5)</span>
            </div>
            <div className="px-3 py-2 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] flex items-center gap-2">
              <Command className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>⌘K for Quick Jump</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Operations Domain Navigation Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)]">
            Administrative Operations & Core Modules
          </h2>
          <span className="text-xs text-[var(--color-steel-500)] font-mono">
            Press G then letter (e.g. G Q for Quotes)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActionCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.href}
                className="group p-5 bg-white rounded-xs border border-[var(--color-steel-200)] hover:border-[var(--color-petrol-500)] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xs bg-[var(--color-steel-50)] text-[var(--color-petrol-700)] group-hover:bg-[var(--color-petrol-700)] group-hover:text-white transition-colors flex items-center justify-center border border-[var(--color-steel-200)]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${card.badgeColor}`}>
                      {card.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[var(--color-ink-950)] group-hover:text-[var(--color-petrol-700)] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[var(--color-steel-600)] mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono text-[var(--color-petrol-700)] font-semibold">
                  <span>Enter Module</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. Keyboard Productivity Banner */}
      <div className="p-4 rounded-xs bg-[var(--color-petrol-900)] text-white border border-[var(--color-petrol-800)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-800)] flex items-center justify-center shrink-0">
            <Command className="w-4 h-4 text-[var(--color-tungsten-400)]" />
          </div>
          <div>
            <div className="text-xs font-semibold">Power-User Keyboard Shortcuts Enabled</div>
            <div className="text-[11px] text-[var(--color-steel-300)] font-mono">
              Use ⌘K to open the command palette, ⌘[ to toggle sidebar rail, and ? for the cheat sheet.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            ⌘K
          </kbd>
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            ⌘[
          </kbd>
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            ?
          </kbd>
        </div>
      </div>
    </div>
  );
}
