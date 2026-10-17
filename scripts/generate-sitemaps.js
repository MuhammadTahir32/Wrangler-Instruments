import fs from "node:fs";
import path from "node:path";

/**
 * Wrangler Surgical Instruments — Production Sitemap Generation Script (P10-05)
 * Generates static XML sitemaps adhering to Sitemaps.org 0.9 protocol and Google Image XML schema.
 */

const SITE_URL = "https://wranglersurgical.com";
const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const TAXONOMY_PATH = path.resolve(process.cwd(), "data/taxonomy.json");
const SAMPLE_CATALOG_PATH = path.resolve(process.cwd(), "data/sample-catalog.json");

function formatIsoDate(date = new Date()) {
  return date.toISOString().split("T")[0];
}

function escapeXml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const STATIC_PUBLIC_ROUTES = [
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

export const RESOURCE_ARTICLES = [
  {
    slug: "care-sterilization-of-equipment",
    title: "Care & Sterilization Protocol for Reusable Surgical Instruments",
    heroImage: "/images/resources/autoclave-guide.jpg",
  },
  {
    slug: "how-electrosurgery-works",
    title: "RF Electrosurgery Dynamics & Monopolar vs Bipolar Instrumentation",
    heroImage: "/images/resources/electrosurgery-guide.jpg",
  },
  {
    slug: "types-of-surgical-instruments",
    title: "Comprehensive Classification of Surgical Instruments & DIN Metallurgy",
    heroImage: "/images/resources/instruments-classification.jpg",
  },
];

export function generateAllSitemaps(targetDir = PUBLIC_DIR) {
  const currentDate = formatIsoDate();

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // 1. Read taxonomy
  const rawTaxonomy = JSON.parse(fs.readFileSync(TAXONOMY_PATH, "utf-8"));
  const categories = rawTaxonomy.categories || [];

  // 2. Read sample catalog and generate synthetic items to reach 140 instruments (5 per category)
  const rawSampleCatalog = JSON.parse(fs.readFileSync(SAMPLE_CATALOG_PATH, "utf-8"));
  const products = [];

  for (const cat of categories) {
    const existing = rawSampleCatalog.filter((item) => item.category_slug === cat.slug);
    for (const item of existing) {
      products.push({
        slug: item.slug,
        name: item.name,
        sku: item.sku,
        image: item.images?.[0] || null,
      });
    }
    const needed = Math.max(0, 5 - existing.length);
    for (let i = 0; i < needed; i++) {
      const idx = existing.length + i + 1;
      const code = (cat.id * 10 + idx).toString().padStart(3, "0");
      const sku = `WR-${code}-${120 + idx * 15}`;
      const slug = `${cat.slug}-instrument-${idx}`;
      products.push({
        slug,
        name: `${cat.name} Instrument Specimen ${idx}`,
        sku,
        image: `/products/${cat.slug}-01.jpg`,
      });
    }
  }

  // 3. Build sitemap-pages.xml
  let pagesXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const route of STATIC_PUBLIC_ROUTES) {
    pagesXml += `  <url>\n    <loc>${escapeXml(`${SITE_URL}${route.loc}`)}</loc>\n    <lastmod>${currentDate}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority.toFixed(2)}</priority>\n  </url>\n`;
  }
  pagesXml += `</urlset>\n`;
  fs.writeFileSync(path.join(targetDir, "sitemap-pages.xml"), pagesXml, "utf-8");

  // 4. Build sitemap-categories.xml
  let categoriesXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const cat of categories) {
    categoriesXml += `  <url>\n    <loc>${escapeXml(`${SITE_URL}/categories/${cat.slug}`)}</loc>\n    <lastmod>${currentDate}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
  }
  categoriesXml += `</urlset>\n`;
  fs.writeFileSync(path.join(targetDir, "sitemap-categories.xml"), categoriesXml, "utf-8");

  // 5. Build sitemap-products.xml
  let productsXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
  for (const prod of products) {
    productsXml += `  <url>\n    <loc>${escapeXml(`${SITE_URL}/products/${prod.slug}`)}</loc>\n    <lastmod>${currentDate}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.80</priority>\n`;
    if (prod.image) {
      const fullImg = prod.image.startsWith("http") ? prod.image : `${SITE_URL}${prod.image.startsWith("/") ? "" : "/"}${prod.image}`;
      productsXml += `    <image:image>\n      <image:loc>${escapeXml(fullImg)}</image:loc>\n      <image:title>${escapeXml(`${prod.name} (${prod.sku})`)}</image:title>\n    </image:image>\n`;
    }
    productsXml += `  </url>\n`;
  }
  productsXml += `</urlset>\n`;
  fs.writeFileSync(path.join(targetDir, "sitemap-products.xml"), productsXml, "utf-8");

  // 6. Build sitemap-articles.xml
  let articlesXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
  for (const art of RESOURCE_ARTICLES) {
    articlesXml += `  <url>\n    <loc>${escapeXml(`${SITE_URL}/resources/${art.slug}`)}</loc>\n    <lastmod>${currentDate}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.75</priority>\n`;
    if (art.heroImage) {
      const fullImg = art.heroImage.startsWith("http") ? art.heroImage : `${SITE_URL}${art.heroImage.startsWith("/") ? "" : "/"}${art.heroImage}`;
      articlesXml += `    <image:image>\n      <image:loc>${escapeXml(fullImg)}</image:loc>\n      <image:title>${escapeXml(art.title)}</image:title>\n    </image:image>\n`;
    }
    articlesXml += `  </url>\n`;
  }
  articlesXml += `</urlset>\n`;
  fs.writeFileSync(path.join(targetDir, "sitemap-articles.xml"), articlesXml, "utf-8");

  // 7. Build master sitemap index: sitemap.xml
  let indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  const subSitemaps = [
    `${SITE_URL}/sitemap-pages.xml`,
    `${SITE_URL}/sitemap-categories.xml`,
    `${SITE_URL}/sitemap-products.xml`,
    `${SITE_URL}/sitemap-articles.xml`,
  ];
  for (const loc of subSitemaps) {
    indexXml += `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${currentDate}</lastmod>\n  </sitemap>\n`;
  }
  indexXml += `</sitemapindex>\n`;
  fs.writeFileSync(path.join(targetDir, "sitemap.xml"), indexXml, "utf-8");

  return {
    pagesCount: STATIC_PUBLIC_ROUTES.length,
    categoriesCount: categories.length,
    productsCount: products.length,
    articlesCount: RESOURCE_ARTICLES.length,
    totalUrls: STATIC_PUBLIC_ROUTES.length + categories.length + products.length + RESOURCE_ARTICLES.length,
  };
}

// Run directly if invoked via CLI
if (process.argv[1] && process.argv[1].endsWith("generate-sitemaps.js")) {
  try {
    const stats = generateAllSitemaps();
    console.log("✓ Sitemaps successfully generated in public/:");
    console.log(`  - sitemap.xml (master index pointing to 4 child sitemaps)`);
    console.log(`  - sitemap-pages.xml (${stats.pagesCount} static routes)`);
    console.log(`  - sitemap-categories.xml (${stats.categoriesCount} categories)`);
    console.log(`  - sitemap-products.xml (${stats.productsCount} catalog instruments with image tags)`);
    console.log(`  - sitemap-articles.xml (${stats.articlesCount} clinical whitepapers)`);
    console.log(`  Total discoverable URLs: ${stats.totalUrls}`);
  } catch (err) {
    console.error("Error generating sitemaps:", err);
    process.exit(1);
  }
}
