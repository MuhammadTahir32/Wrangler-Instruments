import React from "react";
import { createRoute, redirect, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { siteRoute } from "../_site";
import { buildSeoMeta } from "@/lib/seo";
import { QuoteBuilder } from "@/features/quote";

const quoteRouteSearchSchema = z.object({
  step: z.coerce.number().int().min(1).max(3).optional().catch(undefined),
  draftId: z.string().optional().catch(undefined),
  email: z.string().optional().catch(undefined),
  sku: z.string().optional().catch(undefined),
  q: z.string().optional().catch(undefined),
});

export const quoteRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/quote",
  validateSearch: (search) => quoteRouteSearchSchema.parse(search),
  head: () =>
    buildSeoMeta({
      title: "Request for Quotation (RFQ) & Proforma Dossier",
      description:
        "Submit institutional tender schedules, custom forged surgical instruments, and wholesale export quote requests directly to our Sialkot factory. Formal Proforma Invoice dispatched within 24 hours.",
      canonical: "https://wranglersurgical.com/quote",
    }),
  component: QuotePage,
});

export const rfqRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/rfq",
  loader: () => redirect({ to: "/quote" }),
});

export const requestQuoteRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/request-quote",
  loader: () => redirect({ to: "/quote" }),
});

export function QuotePage(): React.JSX.Element {
  const search = useSearch({ from: quoteRoute.id });

  return (
    <div className="flex flex-col bg-[var(--canvas)]">
      <QuoteBuilder
        initialEmail={search.email}
        initialSku={search.sku}
        initialQuery={search.q}
      />
    </div>
  );
}
