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
import { buildSeoMeta } from "@/lib/seo";
import { ProductDetailPage } from "@/features/catalog/product-detail/ProductDetailPage";

const productSearchSchema = z.object({
  v: z.string().optional(),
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

    // Rich JSON-LD Structured Data (schema.org/MedicalDevice & schema.org/Product)
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          name: product.name,
          sku: product.sku,
          description: product.description,
          image: product.primary_image_url,
          brand: {
            "@type": "Brand",
            name: "Wrangler Instruments",
          },
          manufacturer: {
            "@type": "Organization",
            name: "Wrangler Instruments",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Sialkot",
              addressRegion: "Punjab",
              addressCountry: "PK",
            },
          },
          offers: {
            "@type": "Offer",
            url: canonical,
            priceCurrency: product.min_price_pkr ? "PKR" : "USD",
            price: product.min_price_pkr || 0,
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        },
        {
          "@type": "MedicalDevice",
          name: product.name,
          legalStatus: "CE Mark MDR 2017/745 Class Ir Reusable",
          recognizingAuthority: "TÜV SÜD Product Service GmbH",
          purpose: `Precision surgical intervention in ${product.specialty_name || "operating theatre"} procedures`,
        },
      ],
    };

    return buildSeoMeta({
      title,
      description,
      canonical,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(jsonLd),
        },
      ],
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
