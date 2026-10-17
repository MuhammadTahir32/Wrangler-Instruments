/**
 * Schema.org Structured Data & JSON-LD Architecture
 * Wrangler Surgical Instruments · P10-04
 * Matches 01-PRD.md §15.2, 02-BRAND-THEME.md, and 04-ROADMAP.md §P10-04
 * Strict TypeScript: Zero `any` policy
 */

export const SITE_URL = "https://wranglersurgical.com";
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export interface BreadcrumbItem {
  name: string;
  path?: string;
  url?: string;
}

export interface ProductLike {
  name: string;
  sku: string;
  description?: string | null;
  primary_image_url?: string | null;
  hero_image_url?: string | null;
  min_price_pkr?: number | null;
  min_price_usd?: number | null;
  category_name?: string | null;
  specialty_name?: string | null;
  material_grade?: string | null;
  finish_type?: string | null;
  clinical_grade?: string | null;
  reusable_or_single?: string | null;
  mdr_class?: string | null;
  autoclavable?: boolean | null;
}

export interface ArticleLike {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  metaDescription?: string;
  heroImage?: string;
  publishedDate?: string;
  updatedDate?: string;
  author?:
    | string
    | {
        name: string;
        title?: string;
        credentials?: string;
      };
}

export interface CollectionPageOptions {
  name: string;
  description: string;
  url: string;
  numberOfItems?: number;
}

/**
 * Builds standard Schema.org WebSite JSON-LD with Sitelinks Searchbox integration.
 */
export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Wrangler Surgical Instruments",
    alternateName: "Wrangler Instruments Sialkot",
    description:
      "Precision surgical instruments manufacturer based in Sialkot, Pakistan. DIN EN ISO 7153-1 German stainless steel, CE MDR Class Ir compliant, ISO 13485:2016 certified.",
    publisher: {
      "@id": ORG_ID,
    },
    inLanguage: "en-US",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Builds Schema.org Organization and MedicalBusiness JSON-LD for Wrangler Instruments.
 */
export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "MedicalBusiness"],
    "@id": ORG_ID,
    name: "Wrangler Instruments",
    alternateName: ["Wrangler Surgical Instruments", "Wrangler Surgical"],
    legalName: "Wrangler Surgical Instruments Private Limited",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/brand/wrangler-logo.png`,
      width: 512,
      height: 512,
      caption: "Wrangler Surgical Instruments Master Forge Logo",
    },
    image: `${SITE_URL}/brand/wrangler-logo.png`,
    description:
      "Global manufacturer of precision surgical, dental, cardiovascular, and electrosurgical instruments conforming to DIN EN ISO 7153-1 and EU MDR 2017/745 Class Ir standards.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Defense Road, Industrial Estate",
      addressLocality: "Sialkot",
      addressRegion: "Punjab",
      postalCode: "51310",
      addressCountry: "PK",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 32.4927,
      longitude: 74.5312,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+92-52-3551234",
        contactType: "sales",
        email: "inquiry@wranglersurgical.com",
        areaServed: ["GB", "DE", "US", "AE", "PK"],
        availableLanguage: ["English", "Urdu", "German"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+92-52-3551235",
        contactType: "customer support",
        email: "support@wranglersurgical.com",
        areaServed: ["Global"],
        availableLanguage: ["English", "Urdu"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+92-52-3551236",
        contactType: "technical support",
        email: "qa@wranglersurgical.com",
        areaServed: ["Global"],
        availableLanguage: ["English", "Urdu"],
      },
    ],
    knowsAbout: [
      "ISO 13485:2016 Medical Devices Quality Management System",
      "EU MDR 2017/745 Class Ir Reusable Surgical Instruments",
      "DIN EN ISO 7153-1 Surgical Instrument Metallurgy",
      "ASTM F899 Stainless Steel for Surgical Instruments",
      "Single-Use Surgical Instruments (SUSI)",
      "Private Label OEM Contract Manufacturing",
      "Ultrasonic Cleaning and Autoclave Reprocessing",
    ],
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        name: "ISO 13485:2016 Medical Devices Quality Management System",
        credentialCategory: "Quality Management System Certification",
        recognizedBy: {
          "@type": "Organization",
          name: "TÜV SÜD",
        },
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "EU MDR 2017/745 Class Ir Reusable Surgical Instruments",
        credentialCategory: "CE Marking Conformity Certification",
        recognizedBy: {
          "@type": "Organization",
          name: "TÜV SÜD Product Service GmbH",
        },
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "UKCA Medical Devices Regulations 2002",
        credentialCategory: "United Kingdom Conformity Assessed",
        recognizedBy: {
          "@type": "Organization",
          name: "BSI Assurance UK",
        },
      },
    ],
  };
}

/**
 * Builds Schema.org BreadcrumbList JSON-LD hierarchy.
 */
export function buildBreadcrumbsJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, idx) => {
      let itemUrl = crumb.url;
      if (!itemUrl && crumb.path) {
        itemUrl = crumb.path.startsWith("http")
          ? crumb.path
          : `${SITE_URL}${crumb.path.startsWith("/") ? "" : "/"}${crumb.path}`;
      } else if (!itemUrl) {
        itemUrl = SITE_URL;
      }
      return {
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.name,
        item: itemUrl,
      };
    }),
  };
}

/**
 * Builds Schema.org Product and MedicalDevice JSON-LD graphs for a surgical instrument.
 */
export function buildProductJsonLd(product: ProductLike, canonicalUrl: string): Record<string, unknown> {
  const imageUrl = product.primary_image_url || product.hero_image_url;
  const fullImageUrl = imageUrl
    ? imageUrl.startsWith("http")
      ? imageUrl
      : `${SITE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`
    : `${SITE_URL}/brand/wrangler-logo.png`;

  const offers: Record<string, unknown> = {
    "@type": "Offer",
    url: canonicalUrl,
    priceCurrency: product.min_price_pkr ? "PKR" : "USD",
    price: product.min_price_pkr ?? product.min_price_usd ?? 0,
    priceValidUntil: "2027-12-31",
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: {
      "@id": ORG_ID,
    },
  };

  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    name: product.name,
    sku: product.sku,
    mpn: product.sku,
    description:
      product.description ||
      `${product.name} precision surgical instrument. Calibrated to DIN EN ISO 7153-1, German stainless steel, ISO 13485:2016 and CE MDR Class Ir compliant.`,
    image: [fullImageUrl],
    brand: {
      "@type": "Brand",
      name: "Wrangler Instruments",
    },
    manufacturer: {
      "@id": ORG_ID,
    },
    category: product.category_name || "Surgical Instruments",
    material: product.material_grade || "DIN EN ISO 7153-1 Martensitic Stainless Steel (AISI 420)",
    color: product.finish_type || "Satin Anti-Glare",
    offers,
  };

  const medicalDeviceNode: Record<string, unknown> = {
    "@type": "MedicalDevice",
    "@id": `${canonicalUrl}#medical-device`,
    name: product.name,
    code: {
      "@type": "MedicalCode",
      code: product.sku,
      codingSystem: "Wrangler Catalog SKU / DIN EN ISO 7153-1",
    },
    legalStatus:
      product.mdr_class === "class_1_reusable" || !product.mdr_class
        ? "CE Mark MDR 2017/745 Class Ir Reusable Surgical Instrument"
        : `CE Mark MDR 2017/745 ${product.mdr_class}`,
    recognizingAuthority: {
      "@type": "Organization",
      name: "TÜV SÜD Product Service GmbH",
      url: "https://www.tuvsud.com",
    },
    purpose: `Precision surgical intervention in ${product.specialty_name || "operating theatre"} procedures`,
    procedure: "Surgical Intervention",
    contraindication:
      product.autoclavable === false
        ? "Single use only. Do not re-sterilize."
        : "Do not exceed maximum autoclave reprocessing temperature (134°C / 273°F)",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [productNode, medicalDeviceNode],
  };
}

/**
 * Builds Schema.org TechArticle JSON-LD for clinical guides and whitepapers.
 */
export function buildArticleJsonLd(article: ArticleLike, canonicalUrl: string): Record<string, unknown> {
  const fullImageUrl = article.heroImage
    ? article.heroImage.startsWith("http")
      ? article.heroImage
      : `${SITE_URL}${article.heroImage.startsWith("/") ? "" : "/"}${article.heroImage}`
    : `${SITE_URL}/brand/wrangler-logo.png`;

  const authorName =
    typeof article.author === "string"
      ? article.author
      : article.author?.name || "Wrangler Surgical Clinical Engineering Directorate";

  const authorTitle =
    typeof article.author === "object" && article.author?.title
      ? article.author.title
      : "Head of Metallurgical Quality Assurance";

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${canonicalUrl}#article`,
    headline: article.title,
    description: article.metaDescription || article.excerpt || article.subtitle || article.title,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    image: [fullImageUrl],
    datePublished: article.publishedDate || "2026-10-01",
    dateModified: article.updatedDate || article.publishedDate || "2026-10-18",
    author: {
      "@type": "Person",
      name: authorName,
      jobTitle: authorTitle,
    },
    publisher: {
      "@id": ORG_ID,
    },
    inLanguage: "en-US",
    keywords: [
      "surgical instruments",
      "metallurgy",
      "autoclave sterilization",
      "CE MDR",
      "DIN 7153-1",
      "ISO 13485",
      "chemical passivation",
    ],
  };
}

/**
 * Builds Schema.org ContactPage JSON-LD.
 */
export function buildContactPageJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/contact#webpage`,
    url: `${SITE_URL}/contact`,
    name: "Contact Works & Commercial Sales — Sialkot & Lahore Facilities",
    description:
      "Connect directly with Wrangler Surgical Instruments. Inquire regarding hospital tenders, private-label OEM manufacturing, distributor partnerships, or schedule a Sialkot factory audit.",
    mainEntity: {
      "@id": ORG_ID,
    },
  };
}

/**
 * Builds Schema.org CollectionPage JSON-LD for category indices and catalogs.
 */
export function buildCollectionPageJsonLd(options: CollectionPageOptions): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${options.url}#collection`,
    url: options.url,
    name: options.name,
    description: options.description,
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    ...(options.numberOfItems !== undefined ? { numberOfItems: options.numberOfItems } : {}),
  };
}

/**
 * Combines multiple schema nodes into a unified JSON-LD graph.
 */
export function buildCombinedJsonLd(schemas: Array<Record<string, unknown>>): Record<string, unknown> {
  const allNodes: unknown[] = [];

  for (const schema of schemas) {
    if (Array.isArray(schema["@graph"])) {
      allNodes.push(...schema["@graph"]);
    } else {
      const { "@context": _, ...rest } = schema;
      allNodes.push(rest);
    }
  }

  return {
    "@context": "https://schema.org",
    "@graph": allNodes,
  };
}
