import React from "react";
import { createRoute, redirect, useLoaderData, useSearch, useParams } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { catalogSearchSchema, type CatalogSearch } from "@/lib/search-params";
import { searchCatalog } from "@/lib/catalog";
import { getCategoryBySlug } from "@/lib/categories";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildCollectionPageJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { CategoryPage } from "@/features/catalog";

export const categoryRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/categories/$slug",
  validateSearch: (search) => catalogSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const category = getCategoryBySlug(params.slug);
    const data = await searchCatalog({ ...deps, category: params.slug });
    return { category, data };
  },
  head: ({ loaderData, params }) => {
    const cat = loaderData?.category ?? getCategoryBySlug(params.slug);
    const canonical = `https://wranglersurgical.com/categories/${cat.slug}`;
    const totalCount = loaderData?.data?.total_count;

    return buildSeoMeta({
      title: `${cat.name} Surgical Instruments — Calibrated DIN Specifications`,
      description: `${cat.shortDescription} Forged to DIN EN ISO 7153-1 metallurgical standards. CE MDR Class Ir compliant.`,
      canonical,
      jsonLd: buildCombinedJsonLd([
        buildCollectionPageJsonLd({
          name: `${cat.name} Surgical Instruments`,
          description: `${cat.shortDescription} Forged to DIN EN ISO 7153-1 metallurgical standards.`,
          url: canonical,
          numberOfItems: totalCount,
        }),
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Categories", path: "/products" },
          { name: cat.name, path: `/categories/${cat.slug}` },
        ]),
      ]),
    });
  },
  component: CategoryRouteComponent,
});

/**
 * 301 Permanent Redirect matching REDIRECTS-AND-SEO-MAP.md
 * Legacy WooCommerce /product-category/:slug -> /categories/:slug
 */
export const productCategoryRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/product-category/$slug",
  loader: ({ params }) =>
    redirect({
      to: "/categories/$slug",
      params: { slug: params.slug },
    }),
});

export function CategoryRouteComponent(): React.JSX.Element {
  const { slug } = useParams({ from: categoryRoute.id });
  const search = useSearch({ from: categoryRoute.id }) as CatalogSearch;
  const { category, data } = useLoaderData({ from: categoryRoute.id });

  return (
    <CategoryPage
      key={slug}
      category={category}
      search={search}
      data={data}
    />
  );
}
