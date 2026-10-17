/**
 * Standardized Robots.txt Engine
 * Wrangler Surgical Instruments · P10-05
 * Matches 01-PRD.md §15.2 and 04-ROADMAP.md §P10-05
 * Strict TypeScript: Zero `any` policy
 */

import { SITE_URL } from "@/lib/json-ld";

/**
 * Disallowed paths across all search crawlers (admin, authentication, checkout, private quotes, internal search)
 */
export const ROBOTS_DISALLOW_RULES = [
  "/admin",
  "/admin/",
  "/account",
  "/account/",
  "/auth",
  "/auth/",
  "/login",
  "/checkout",
  "/checkout/",
  "/basket",
  "/quote/status/",
  "/order/",
  "/search",
  "/api/",
];

/**
 * Generates calibrated robots.txt content conforming to Google Search Central specifications.
 */
export function generateRobotsTxt(baseUrl = SITE_URL): string {
  const lines: string[] = [
    "# Wrangler Surgical Instruments — Production Crawl Directives",
    "# Conforming to RFC 9309 / Google Search Central Guidelines",
    "# https://wranglersurgical.com",
    "",
    "User-agent: *",
    "Allow: /",
    ...ROBOTS_DISALLOW_RULES.map((path) => `Disallow: ${path}`),
    "",
    `# Master Sitemap Index`,
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ];

  return lines.join("\n");
}
