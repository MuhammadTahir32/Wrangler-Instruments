/**
 * Master Administrative Route Layout & Gateway
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.1 - §2.3
 * Strict TypeScript: Zero `any` policy
 */

import { createRoute, Outlet } from "@tanstack/react-router";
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
  AdminDashboardPage,
  AdminInventoryPage,
  AdminCustomersPage,
  AdminContentPage,
  AdminAuditPage,
  AdminImporterPage,
} from "@/features/admin";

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
  component: AdminDashboardPage,
});

export const adminDashboardRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "dashboard",
  component: AdminDashboardPage,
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

export const adminInventoryRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "inventory",
  component: AdminInventoryPage,
});

export const adminCustomersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "customers",
  component: AdminCustomersPage,
});

export const adminContentRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "content",
  component: AdminContentPage,
});

export const adminAuditRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "audit",
  component: AdminAuditPage,
});

export const adminImporterRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "importer",
  component: AdminImporterPage,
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
