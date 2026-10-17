/**
 * Database-Driven XML Sitemap Subsystem
 * Wrangler Surgical Instruments · P10-05
 * Matches 01-PRD.md §15.2, 03-IMPLEMENTATION-PLAN.md §15, and 04-ROADMAP.md §P10-05
 * Strict TypeScript: Zero `any` policy
 */

import { SITE_URL } from "@/lib/json-ld";
import { getCompleteCatalogItems } from "@/lib/catalog";
import { getAllCategories } from "@/lib/categories";
import { RESOURCE_ARTICLES } from "@/features/resources/data";

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  images?: Array<{
    loc: string;
    title?: string;
    caption?: string;
  }>;
}

/**
 * Core static public routes (marketing, company, quality, solutions, and legal)
 */
export const STATIC_PUBLIC_ROUTES: SitemapUrlEntry[] = [
  { loc: "/", changefreq: "weekly", priority: 1.0 },
  { loc: "/products", changefreq: "daily", priority: 0.9 },
  { loc: "/categories", changefreq: "weekly", priority: 0.85 },
  { loc: "/about", changefreq: "monthly", priority: 0.7 },
  { loc: "/quality", changefreq: "monthly", priority: 0.8 },
  { loc: "/certifications", changefreq: "monthly", priority: 0.85 },
  { loc: "/quality/research-development", changefreq: "monthly", priority: 0.75 },
  { loc: "/solutions", changefreq: "weekly", priority: 0.8 },
  { loc: "/solutions/single-use", changefreq: "weekly", priority: 0.85 },
  { loc: "/private-label", changefreq: "weekly", priority: 0.85 },
  { loc: "/export-logistics", changefreq: "monthly", priority: 0.75 },
  { loc: "/domestic-cod", changefreq: "monthly", priority: 0.75 },
  { loc: "/contact", changefreq: "monthly", priority: 0.8 },
  { loc: "/resources", changefreq: "weekly", priority: 0.8 },
  { loc: "/company/sustainability", changefreq: "monthly", priority: 0.7 },
  { loc: "/company/responsibility/ethical-manufacturing", changefreq: "monthly", priority: 0.65 },
  { loc: "/company/responsibility/child-labour-policy", changefreq: "monthly", priority: 0.65 },
  { loc: "/company/responsibility/breast-cancer-awareness", changefreq: "monthly", priority: 0.65 },
  { loc: "/terms", changefreq: "yearly", priority: 0.4 },
  { loc: "/privacy", changefreq: "yearly", priority: 0.4 },
  { loc: "/shipping-returns", changefreq: "yearly", priority: 0.4 },
  { loc: "/cookies", changefreq: "yearly", priority: 0.3 },
];

/**
 * Escapes XML special characters for well-formed XML documents.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Formats a date into ISO 8601 YYYY-MM-DD string.
 */
export function formatIsoDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Generates an individual URL entry XML block.
 */
export function renderUrlTag(entry: SitemapUrlEntry, defaultLastmod = formatIsoDate()): string {
  const fullLoc = entry.loc.startsWith("http")
    ? entry.loc
    : `${SITE_URL}${entry.loc.startsWith("/") ? "" : "/"}${entry.loc}`;

  let xml = `  <url>\n    <loc>${escapeXml(fullLoc)}</loc>\n`;
  xml += `    <lastmod>${entry.lastmod || defaultLastmod}</lastmod>\n`;
  if (entry.changefreq) {
    xml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
  }
  if (entry.priority !== undefined) {
    xml += `    <priority>${entry.priority.toFixed(2)}</priority>\n`;
  }

  if (entry.images && entry.images.length > 0) {
    for (const img of entry.images) {
      const fullImgLoc = img.loc.startsWith("http")
        ? img.loc
        : `${SITE_URL}${img.loc.startsWith("/") ? "" : "/"}${img.loc}`;
      xml += `    <image:image>\n      <image:loc>${escapeXml(fullImgLoc)}</image:loc>\n`;
      if (img.title) {
        xml += `      <image:title>${escapeXml(img.title)}</image:title>\n`;
      }
      if (img.caption) {
        xml += `      <image:caption>${escapeXml(img.caption)}</image:caption>\n`;
      }
      xml += `    </image:image>\n`;
    }
  }

  xml += `  </url>\n`;
  return xml;
}

/**
 * Generates the master XML sitemap index linking to child sitemaps.
 */
export function generateSitemapIndexXml(currentDate = formatIsoDate()): string {
  const sitemaps = [
    `${SITE_URL}/sitemap-pages.xml`,
    `${SITE_URL}/sitemap-categories.xml`,
    `${SITE_URL}/sitemap-products.xml`,
    `${SITE_URL}/sitemap-articles.xml`,
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  for (const loc of sitemaps) {
    xml += `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${currentDate}</lastmod>\n  </sitemap>\n`;
  }

  xml += `</sitemapindex>\n`;
  return xml;
}

/**
 * Generates XML sitemap for static marketing, company, and legal pages.
 */
export function generatePagesSitemapXml(currentDate = formatIsoDate()): string {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  for (const route of STATIC_PUBLIC_ROUTES) {
    xml += renderUrlTag({ ...route, lastmod: route.lastmod || currentDate });
  }

  xml += `</urlset>\n`;
  return xml;
}

/**
 * Generates XML sitemap for all 28 clinical categories.
 */
export function generateCategoriesSitemapXml(currentDate = formatIsoDate()): string {
  const categories = getAllCategories();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  for (const cat of categories) {
    xml += renderUrlTag({
      loc: `/categories/${cat.slug}`,
      lastmod: currentDate,
      changefreq: "weekly",
      priority: 0.85,
    });
  }

  xml += `</urlset>\n`;
  return xml;
}

/**
 * Generates XML sitemap for all active catalog instruments with image metadata.
 */
export function generateProductsSitemapXml(currentDate = formatIsoDate()): string {
  const items = getCompleteCatalogItems();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

  for (const item of items) {
    const images: SitemapUrlEntry["images"] = [];
    if (item.primary_image_url) {
      images.push({
        loc: item.primary_image_url,
        title: `${item.name} (${item.sku})`,
        caption: `${item.name} - Calibrated to DIN EN ISO 7153-1 German Stainless Steel`,
      });
    }

    xml += renderUrlTag({
      loc: `/products/${item.slug}`,
      lastmod: currentDate,
      changefreq: "weekly",
      priority: 0.8,
      images,
    });
  }

  xml += `</urlset>\n`;
  return xml;
}

/**
 * Generates XML sitemap for clinical articles and guides.
 */
export function generateArticlesSitemapXml(currentDate = formatIsoDate()): string {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

  for (const article of RESOURCE_ARTICLES) {
    const images: SitemapUrlEntry["images"] = [];
    if (article.heroImage) {
      images.push({
        loc: article.heroImage,
        title: article.title,
        caption: article.subtitle || article.metaDescription,
      });
    }

    xml += renderUrlTag({
      loc: `/resources/${article.slug}`,
      lastmod: currentDate,
      changefreq: "monthly",
      priority: 0.75,
      images,
    });
  }

  xml += `</urlset>\n`;
  return xml;
}
