import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { buildSeoMeta } from "@/lib/seo";
import { CheckoutPage, OrderConfirmationPage } from "@/features/checkout";

export const checkoutRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/checkout",
  head: () =>
    buildSeoMeta({
      title: "Domestic Cash on Delivery (COD) Checkout",
      description:
        "Fast, reliable domestic Cash on Delivery surgical supply checkout for Pakistani operating theaters, private practices, and hospital clinics. Direct Lahore dispatch via TCS & Leopards.",
      canonical: "https://wranglersurgical.com/checkout",
      noIndex: true, // Sensitive checkout transaction surface
    }),
  component: CheckoutPageRoute,
});

export const cartCheckoutRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/cart/checkout",
  loader: () => redirect({ to: "/checkout" }),
});

export const orderConfirmationRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/order/confirmation/$number",
  head: ({ params }) =>
    buildSeoMeta({
      title: `Order Confirmation — ${params.number}`,
      description: "Domestic Cash-on-Delivery order confirmation and delivery tracking.",
      canonical: `https://wranglersurgical.com/order/confirmation/${params.number}`,
      noIndex: true,
    }),
  component: OrderConfirmationPageRoute,
});

export const orderStatusRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/order/status/$id",
  head: ({ params }) =>
    buildSeoMeta({
      title: `Order Tracking Status — ${params.id}`,
      description: "Live domestic Cash on Delivery courier tracking and status.",
      canonical: `https://wranglersurgical.com/order/status/${params.id}`,
      noIndex: true,
    }),
  component: OrderStatusPageRoute,
});

export function CheckoutPageRoute(): React.JSX.Element {
  return <CheckoutPage />;
}

export function OrderConfirmationPageRoute(): React.JSX.Element {
  const { number } = orderConfirmationRoute.useParams();
  return <OrderConfirmationPage orderNumber={number} />;
}

export function OrderStatusPageRoute(): React.JSX.Element {
  const { id } = orderStatusRoute.useParams();
  return <OrderConfirmationPage orderNumber={id} />;
}
