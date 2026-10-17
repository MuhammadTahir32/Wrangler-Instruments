import React from "react";
import { createRoute, redirect, useLoaderData, useSearch } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { catalogSearchSchema, type CatalogSearch } from "@/lib/search-params";
import { searchCatalog } from "@/lib/catalog";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildCollectionPageJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { ProductsListingPage } from "@/features/catalog";

export const productsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/products",
  validateSearch: (search) => catalogSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }): Promise<Awaited<ReturnType<typeof searchCatalog>>> => {
    return await searchCatalog(deps);
  },
  head: () =>
    buildSeoMeta({
      title: "Surgical Instruments Master Catalog — 28 Clinical Specialties",
      description:
        "Browse Wrangler's 28 authentic surgical specialties and precision-forged instruments. Calibrated specifications, ISO 13485 & CE MDR Class Ir compliant, German stainless steel.",
      canonical: "https://wranglersurgical.com/products",
      jsonLd: buildCombinedJsonLd([
        buildCollectionPageJsonLd({
          name: "Surgical Instruments Master Catalog",
          description:
            "Master catalog of 28 surgical specialties and precision instruments forged to DIN EN ISO 7153-1.",
          url: "https://wranglersurgical.com/products",
        }),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ]),
      ]),
    }),
  component: ProductsRouteComponent,
});

/**
 * Legacy 301/302 Redirect Routes matching REDIRECTS-AND-SEO-MAP.md
 */
export const catalogRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/catalog",
  loader: () => redirect({ to: "/products" }),
});

export const categoriesRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/categories",
  loader: () => redirect({ to: "/products" }),
});


export function ProductsRouteComponent(): React.JSX.Element {
  const search = useSearch({ from: productsRoute.id }) as CatalogSearch;
  const data = useLoaderData({ from: productsRoute.id });

  return <ProductsListingPage search={search} data={data} />;
}
