import React from "react";
import {
  createRoute,
  notFound,
  redirect,
  useLoaderData,
  useSearch,
} from "@tanstack/react-router";
import { z } from "zod";
import { siteRoute } from "../_site";
import {
  getProductBySlug,
  getCompleteCatalogItems,
  type ProductDetailView,
} from "@/lib/catalog";
import {
  type CoQuotedBundle,
  type RelatedProductItem,
  getCoQuotedBundle,
  getRelatedProductsByFacets,
} from "@/features/catalog/recommendations";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildProductJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import { ProductDetailPage } from "@/features/catalog/product-detail/ProductDetailPage";

const productSearchSchema = z.object({
  v: z.string().max(100).optional(),
});

export const productDetailRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/products/$slug",
  validateSearch: (search) => productSearchSchema.parse(search),
  loader: async ({
    params,
  }): Promise<{
    product: ProductDetailView;
    related: RelatedProductItem[];
    bundle: CoQuotedBundle;
  }> => {
    const product = await getProductBySlug(params.slug);
    if (!product) {
      throw notFound();
    }
    const allItems = getCompleteCatalogItems();
    const related = getRelatedProductsByFacets(product, allItems, 4);
    const bundle = getCoQuotedBundle(product, allItems);
    return { product, related, bundle };
  },
  head: ({ loaderData, params }) => {
    const product = loaderData?.product;
    if (!product) {
      return buildSeoMeta({
        title: "Surgical Instrument Not Found",
        description: "The requested surgical instrument was not found in our catalog index.",
      });
    }

    const title = `${product.name} (${product.sku}) — Calibrated Surgical Instrument`;
    const description = `${product.name}. Calibrated to DIN EN ISO 7153-1, German stainless steel, CE MDR Class Ir compliant, ISO 13485:2016 certified.`;
    const canonical = `https://wranglersurgical.com/products/${params.slug}`;

    const jsonLd = buildCombinedJsonLd([
      buildProductJsonLd(product, canonical),
      buildBreadcrumbsJsonLd([
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
        {
          name: product.category_name || "Instruments",
          path: product.category_slug ? `/categories/${product.category_slug}` : "/products",
        },
        { name: product.name, url: canonical },
      ]),
    ]);

    return buildSeoMeta({
      title,
      description,
      canonical,
      ogImage: product.primary_image_url || undefined,
      ogImageAlt: `${product.name} (${product.sku}) Specimen Plate`,
      jsonLd,
    });
  },
  component: ProductDetailRouteComponent,
});

/**
 * Legacy 301 Permanent Redirect matching REDIRECTS-AND-SEO-MAP.md:
 * /product/:slug -> /products/:slug
 */
export const productLegacyRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/product/$slug",
  loader: ({ params }) => {
    throw redirect({
      to: "/products/$slug",
      params: { slug: params.slug },
    });
  },
});

export function ProductDetailRouteComponent(): React.JSX.Element {
  const { product, related, bundle } = useLoaderData({ from: productDetailRoute.id });
  const search = useSearch({ from: productDetailRoute.id });

  return (
    <ProductDetailPage
      product={product}
      relatedProducts={related}
      bundle={bundle}
      initialVariantSku={search.v}
    />
  );
}
