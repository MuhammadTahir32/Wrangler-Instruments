import React from "react";
import { createRoute, redirect, useLoaderData, useSearch } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { catalogSearchSchema, type CatalogSearch } from "@/lib/search-params";
import { searchCatalog } from "@/lib/catalog";
import { buildSeoMeta } from "@/lib/seo";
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

export const legacyProductCategoryRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/product-category/$slug",
  loader: ({ params }) =>
    redirect({
      to: "/products",
      search: { category: params.slug },
    }),
});

export const legacyCategoryRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/categories/$slug",
  loader: ({ params }) =>
    redirect({
      to: "/products",
      search: { category: params.slug },
    }),
});

export function ProductsRouteComponent(): React.JSX.Element {
  const search = useSearch({ from: productsRoute.id }) as CatalogSearch;
  const data = useLoaderData({ from: productsRoute.id });

  return <ProductsListingPage search={search} data={data} />;
}
