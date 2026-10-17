import React from "react";
import { createRoute, useLoaderData } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { catalogSearchSchema, type CatalogSearch } from "@/lib/search-params";
import { searchCatalog } from "@/lib/catalog";
import { buildSeoMeta } from "@/lib/seo";
import { SearchPage } from "@/features/catalog/SearchPage";

export const searchRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/search",
  validateSearch: (search) => catalogSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }): Promise<{ search: CatalogSearch; data: Awaited<ReturnType<typeof searchCatalog>> }> => {
    const data = await searchCatalog(deps);
    return { search: deps, data };
  },
  head: ({ loaderData }) => {
    const q = loaderData?.search?.q;
    const count = loaderData?.data?.total_count ?? 0;
    const title = q
      ? `Search: "${q}" (${count} Instruments) — Calibrated Surgical Catalog`
      : "Search Instruments & Clinical Specialties — Wrangler Surgical";
    const description = q
      ? `Find precision surgical instruments matching "${q}". Calibrated to DIN EN ISO 7153-1, German stainless steel, ISO 13485 & CE MDR Class Ir compliant.`
      : "Search precision-forged surgical instruments across 28 specialties by SKU, clinical name, alloy, or DIN specification.";
    const canonical = q
      ? `https://wranglersurgical.com/search?q=${encodeURIComponent(q)}`
      : "https://wranglersurgical.com/search";

    return buildSeoMeta({
      title,
      description,
      canonical,
      noIndex: true,
    });
  },
  component: SearchRouteComponent,
});

export function SearchRouteComponent(): React.JSX.Element {
  const { search, data } = useLoaderData({ from: searchRoute.id });

  return <SearchPage search={search} data={data} />;
}
