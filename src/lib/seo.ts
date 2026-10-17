/**
 * Standardized SEO & OpenGraph Metadata Architecture
 * Wrangler Surgical Instruments · P10-04
 * Matches 01-PRD.md §15.2, 02-BRAND-THEME.md, and 04-ROADMAP.md §P10-04
 * Strict TypeScript: Zero `any` policy
 */

import { SITE_URL } from "./json-ld";

export * from "./json-ld";

export interface SeoMetadataOptions {
  title: string;
  description: string;
  canonical?: string;
  noIndex?: boolean;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: "website" | "article";
  ogLocale?: string;
  twitterCard?: "summary_large_image" | "summary";
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  scripts?: Array<{ type?: string; children?: string }>;
}

export interface SeoHeadResult {
  meta: Array<Record<string, string>>;
  links: Array<Record<string, string>>;
  scripts: Array<{ type?: string; children?: string }>;
}

/**
 * Generates standardized meta tags, OpenGraph attributes, Twitter card tags,
 * canonical links, and Schema.org JSON-LD scripts for TanStack Router head() hooks.
 */
export function buildSeoMeta({
  title,
  description,
  canonical,
  noIndex = false,
  ogImage = "/brand/wrangler-logo.png",
  ogImageAlt,
  ogType = "website",
  ogLocale = "en_US",
  twitterCard = "summary_large_image",
  jsonLd,
  scripts = [],
}: SeoMetadataOptions): SeoHeadResult {
  const fullTitle = `${title} | Wrangler Surgical Instruments`;

  const fullOgImage = ogImage.startsWith("http")
    ? ogImage
    : `${SITE_URL}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`;

  const fullCanonical = canonical
    ? canonical.startsWith("http")
      ? canonical
      : `${SITE_URL}${canonical.startsWith("/") ? "" : "/"}${canonical}`
    : undefined;

  const meta: Array<Record<string, string>> = [
    { title: fullTitle },
    { name: "description", content: description },
    {
      name: "robots",
      content: noIndex ? "noindex, nofollow" : "index, follow",
    },
    // Open Graph standard tags
    { property: "og:site_name", content: "Wrangler Surgical Instruments" },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: ogType },
    { property: "og:image", content: fullOgImage },
    { property: "og:image:alt", content: ogImageAlt || fullTitle },
    { property: "og:locale", content: ogLocale },
    // Twitter standard tags
    { name: "twitter:card", content: twitterCard },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: fullOgImage },
    { name: "twitter:image:alt", content: ogImageAlt || fullTitle },
  ];

  if (fullCanonical) {
    meta.push({ property: "og:url", content: fullCanonical });
  }

  const links: Array<Record<string, string>> = fullCanonical
    ? [{ rel: "canonical", href: fullCanonical }]
    : [];

  const finalScripts: Array<{ type?: string; children?: string }> = [...scripts];

  if (jsonLd) {
    finalScripts.push({
      type: "application/ld+json",
      children: JSON.stringify(jsonLd),
    });
  }

  return { meta, links, scripts: finalScripts };
}
