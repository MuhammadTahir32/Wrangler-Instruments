import React from "react";
import { createRoute, redirect, useParams } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import { buildSeoMeta } from "@/lib/seo";
import { getArticleBySlug, ArticleLayout } from "@/features/resources";
import { NotFoundComponent } from "@/components/patterns/NotFoundComponent";

export const resourceArticleRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/resources/$slug",
  loader: ({ params }: { params: { slug: string } }) => {
    const article = getArticleBySlug(params.slug);
    if (!article) {
      return { article: null };
    }
    return { article };
  },
  head: ({ params }: { params: { slug: string } }) => {
    const article = getArticleBySlug(params.slug);
    if (!article) {
      return buildSeoMeta({
        title: "Dossier Not Found — Wrangler Surgical Resources",
        description: "The requested clinical whitepaper could not be located in our technical library.",
      });
    }
    return buildSeoMeta({
      title: `${article.title} — Technical Guide`,
      description: article.metaDescription,
      canonical: `https://wranglersurgical.com/resources/${article.slug}`,
    });
  },
  component: ResourceArticlePage,
});

/**
 * Legacy 301 Redirects from old /sustainability URLs (P0-05 & REDIRECTS-AND-SEO-MAP.md)
 */
export const sustainabilityElectrosurgeryRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/how-electrosurgery-works",
  loader: () => redirect({ to: "/resources/how-electrosurgery-works" }),
});

export const sustainabilityTypesInstrumentsRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/types-of-surgical-instruments",
  loader: () => redirect({ to: "/resources/types-of-surgical-instruments" }),
});

export const sustainabilityCareSterilizationRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/sustainability/care-sterilization-of-equipment",
  loader: () => redirect({ to: "/resources/care-sterilization-of-equipment" }),
});

export const resourcesCareGuideAliasRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/resources/care-and-sterilization-guide",
  loader: () => redirect({ to: "/resources/care-sterilization-of-equipment" }),
});

export function ResourceArticlePage(): React.JSX.Element {
  const { slug } = useParams({ from: resourceArticleRoute.id });
  const article = getArticleBySlug(slug);

  if (!article) {
    return <NotFoundComponent />;
  }

  return <ArticleLayout article={article} />;
}
