import React from "react";
import { createRoute, redirect, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { QuoteBuilder, QuoteStatusPage } from "@/features/quote";

const quoteRouteSearchSchema = z.object({
  step: z.coerce.number().int().min(1).max(3).optional().catch(undefined),
  draftId: z.string().max(100).optional().catch(undefined),
  email: z.string().max(254).optional().catch(undefined),
  sku: z.string().max(50).optional().catch(undefined),
  q: z.string().max(200).optional().catch(undefined),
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
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Request for Quotation", path: "/quote" },
        ]),
      ]),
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

const quoteStatusSearchSchema = z.object({
  token: z.string().max(128).optional().catch(undefined),
});

export const quoteStatusRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/quote/status/$id",
  validateSearch: (search) => quoteStatusSearchSchema.parse(search),
  head: ({ params }) =>
    buildSeoMeta({
      title: `Quote Dossier Status — ${params.id}`,
      description:
        "Track live metallurgical review, unit pricing, Incoterms freight schedules, and export proforma invoice status.",
      canonical: `https://wranglersurgical.com/quote/status/${params.id}`,
      noIndex: true, // Confidential institutional pricing
    }),
  component: QuoteStatusPageRoute,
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

export function QuoteStatusPageRoute(): React.JSX.Element {
  const { id } = quoteStatusRoute.useParams();
  const search = quoteStatusRoute.useSearch();

  return <QuoteStatusPage quoteId={id} token={search.token} />;
}
