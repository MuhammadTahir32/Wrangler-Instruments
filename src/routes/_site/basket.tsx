import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { buildSeoMeta } from "@/lib/seo";
import { BasketPage } from "@/features/basket/BasketPage";

export const basketRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/basket",
  head: () =>
    buildSeoMeta({
      title: "Procurement Basket & Specification Dossier — Wrangler Surgical",
      description:
        "Review your selected surgical instruments, inspect MOQ and pack rules, and proceed with institutional wholesale RFQ quotation or Pakistani Cash on Delivery.",
      canonical: "https://wranglersurgical.com/basket",
      noIndex: true,
    }),
  component: BasketRouteComponent,
});

/**
 * Legacy redirect /cart -> /basket
 */
export const cartRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/cart",
  loader: () => redirect({ to: "/basket" }),
});

export function BasketRouteComponent(): React.JSX.Element {
  return <BasketPage />;
}
