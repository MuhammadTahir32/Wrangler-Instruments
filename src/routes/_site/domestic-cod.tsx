import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { PageHeader } from "@/components/patterns";
import { DomesticCodContent } from "@/features/domestic-cod";
import { Truck, ShieldCheck, Clock, MapPin } from "lucide-react";

export const domesticCodRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/domestic-cod",
  head: () =>
    buildSeoMeta({
      title: "Pakistani Domestic COD Orders — Cash on Delivery Surgical Supply",
      description:
        "Direct nationwide delivery across Pakistan via Leopards Courier and TCS. Cash on Delivery (COD) up to PKR 50,000, 24–48h express transit to Lahore, Karachi, Islamabad, and free shipping over PKR 10,000.",
      canonical: "https://wranglersurgical.com/domestic-cod",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Domestic COD Supply", path: "/domestic-cod" },
        ]),
      ]),
    }),
  component: DomesticCodPage,
});

export const ordersDomesticCodRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/orders/domestic-cod",
  loader: () => redirect({ to: "/domestic-cod" }),
});

export const codRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/cod",
  loader: () => redirect({ to: "/domestic-cod" }),
});

export const solutionsDomesticCodRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/solutions/domestic-cod",
  loader: () => redirect({ to: "/domestic-cod" }),
});

export function DomesticCodPage(): React.JSX.Element {
  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      <PageHeader
        variant="dark"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
          { label: "Domestic COD Orders" },
        ]}
        eyebrow="PAKISTANI HEALTHCARE SUPPLY LANE"
        title="Pakistani Domestic COD Orders & Direct Clinical Supply"
        description="Fast, reliable Cash on Delivery (COD) surgical supply for operating theaters, private clinics, and hospital departments across Pakistan. Fulfilled from our central Lahore logistics hub with express 24–48 hour courier transit."
        meta={
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-tungsten-400)] font-semibold">
              <Truck className="w-3.5 h-3.5" />
              TCS & LEOPARDS EXPRESS DISPATCH
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <Clock className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              24–48H MAJOR METROS
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              FREE SHIPPING &gt; PKR 10,000
            </span>
            <span className="flex items-center gap-1.5 text-[var(--color-steel-300)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              LAHORE LOGISTICS HUB
            </span>
          </div>
        }
      />

      <main id="main-content" className="container-page py-12 md:py-20">
        <DomesticCodContent />
      </main>
    </div>
  );
}
