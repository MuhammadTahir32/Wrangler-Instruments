export interface SeoMetadataOptions {
  title: string;
  description: string;
  canonical?: string;
  noIndex?: boolean;
  ogImage?: string;
  scripts?: Array<{ type?: string; children?: string }>;
}

/**
 * Generates standardized meta tags for TanStack Router head() function
 * adhering to WCAG and Google Search console specifications.
 */
export function buildSeoMeta({
  title,
  description,
  canonical,
  noIndex = false,
  ogImage = "/brand/wrangler-logo.png",
  scripts = [],
}: SeoMetadataOptions) {
  const fullTitle = `${title} | Wrangler Surgical Instruments`;

  const meta = [
    { title: fullTitle },
    { name: "description", content: description },
    {
      name: "robots",
      content: noIndex ? "noindex, nofollow" : "index, follow",
    },
    // Open Graph
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: ogImage },
    // Twitter
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ];

  const links = canonical ? [{ rel: "canonical", href: canonical }] : [];

  return { meta, links, scripts };
}
