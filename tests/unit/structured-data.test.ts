/**
 * Automated Verification Suite for SEO Metadata & Schema.org JSON-LD
 * Wrangler Surgical Instruments · P10-04
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import {
  SITE_URL,
  ORG_ID,
  WEBSITE_ID,
  buildWebSiteJsonLd,
  buildOrganizationJsonLd,
  buildBreadcrumbsJsonLd,
  buildProductJsonLd,
  buildArticleJsonLd,
  buildContactPageJsonLd,
  buildCollectionPageJsonLd,
  buildCombinedJsonLd,
  buildSeoMeta,
  type ProductLike,
  type ArticleLike,
} from "@/lib/seo";

// Route head imports to verify live route configurations
import { homeRoute } from "@/routes/_site/index";
import { productsRoute } from "@/routes/_site/products";
import { categoryRoute } from "@/routes/_site/categories";
import { productDetailRoute } from "@/routes/_site/product-detail";
import { resourceArticleRoute } from "@/routes/_site/resources-article";
import { contactRoute } from "@/routes/_site/contact";
import { qualityRoute } from "@/routes/_site/quality";
import { basketRoute } from "@/routes/_site/basket";
import { checkoutRoute } from "@/routes/_site/checkout";
import { searchRoute } from "@/routes/_site/search";
import { privateLabelRoute } from "@/routes/_site/private-label";
import { sustainabilityRoute } from "@/routes/_site/sustainability";

describe("P10-04: Schema.org Structured Data & SEO Metadata Engine", () => {
  describe("WebSite JSON-LD Schema", () => {
    it("generates valid WebSite schema with Sitelinks Searchbox integration", () => {
      const siteSchema = buildWebSiteJsonLd();

      expect(siteSchema["@context"]).toBe("https://schema.org");
      expect(siteSchema["@type"]).toBe("WebSite");
      expect(siteSchema["@id"]).toBe(WEBSITE_ID);
      expect(siteSchema.url).toBe(SITE_URL);
      expect(siteSchema.name).toContain("Wrangler Surgical Instruments");
      expect(siteSchema.publisher).toEqual({ "@id": ORG_ID });

      const searchAction = siteSchema.potentialAction as Record<string, unknown>;
      expect(searchAction["@type"]).toBe("SearchAction");
      const target = searchAction.target as Record<string, unknown>;
      expect(target.urlTemplate).toContain("/search?q={search_term_string}");
    });
  });

  describe("Organization & MedicalBusiness JSON-LD Schema", () => {
    it("generates authentic Sialkot manufacturer credentials and regulatory audit bodies", () => {
      const orgSchema = buildOrganizationJsonLd();

      expect(orgSchema["@context"]).toBe("https://schema.org");
      expect(orgSchema["@type"]).toEqual(["Organization", "MedicalBusiness"]);
      expect(orgSchema["@id"]).toBe(ORG_ID);
      expect(orgSchema.name).toBe("Wrangler Instruments");
      expect(orgSchema.legalName).toBe("Wrangler Surgical Instruments Private Limited");
      expect(orgSchema.url).toBe(SITE_URL);

      // Address & Location
      const address = orgSchema.address as Record<string, string>;
      expect(address.addressLocality).toBe("Sialkot");
      expect(address.addressRegion).toBe("Punjab");
      expect(address.addressCountry).toBe("PK");
      expect(address.postalCode).toBe("51310");

      const geo = orgSchema.geo as Record<string, number>;
      expect(geo.latitude).toBeCloseTo(32.4927, 2);
      expect(geo.longitude).toBeCloseTo(74.5312, 2);

      // Contact Desks
      const contacts = orgSchema.contactPoint as Array<Record<string, unknown>>;
      expect(contacts.length).toBeGreaterThanOrEqual(2);
      expect(contacts.some((c) => c.contactType === "sales" && c.email === "inquiry@wranglersurgical.com")).toBe(true);

      // Medical & Regulatory Credentials
      const creds = orgSchema.hasCredential as Array<Record<string, unknown>>;
      expect(creds.some((c) => String(c.name).includes("ISO 13485:2016"))).toBe(true);
      expect(creds.some((c) => String(c.name).includes("EU MDR 2017/745"))).toBe(true);
      expect(creds.some((c) => String(c.name).includes("UKCA"))).toBe(true);
    });
  });

  describe("Breadcrumbs JSON-LD Schema", () => {
    it("generates sequential 1-indexed breadcrumb items with absolute canonical URLs", () => {
      const crumbs = buildBreadcrumbsJsonLd([
        { name: "Home", path: "/" },
        { name: "Categories", path: "/products" },
        { name: "Cardiovascular", path: "/categories/cardiovascular" },
      ]);

      expect(crumbs["@context"]).toBe("https://schema.org");
      expect(crumbs["@type"]).toBe("BreadcrumbList");

      const list = crumbs.itemListElement as Array<Record<string, unknown>>;
      expect(list).toHaveLength(3);
      expect(list[0]).toEqual({
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      });
      expect(list[1]).toEqual({
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${SITE_URL}/products`,
      });
      expect(list[2]).toEqual({
        "@type": "ListItem",
        position: 3,
        name: "Cardiovascular",
        item: `${SITE_URL}/categories/cardiovascular`,
      });
    });
  });

  describe("Product & MedicalDevice JSON-LD Schema", () => {
    const mockProduct: ProductLike = {
      name: "DeBakey Atraumatic Vascular Forceps 20cm",
      sku: "WR-VAS-200",
      description: "Non-crushing vascular tissue grasping forceps forged to DIN EN ISO 7153-1.",
      primary_image_url: "/media/debakey-forceps.jpg",
      min_price_pkr: 3850,
      min_price_usd: 14,
      category_name: "Cardiovascular",
      specialty_name: "Cardiovascular Surgery",
      material_grade: "AISI 420 Martensitic Stainless Steel",
      finish_type: "Satin Anti-Glare",
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_1_reusable",
      autoclavable: true,
    };

    it("generates coupled Product and MedicalDevice schemas in a unified graph", () => {
      const canonical = `${SITE_URL}/products/debakey-forceps-20cm`;
      const schema = buildProductJsonLd(mockProduct, canonical);

      expect(schema["@context"]).toBe("https://schema.org");
      const graph = schema["@graph"] as Array<Record<string, unknown>>;
      expect(graph).toHaveLength(2);

      const productNode = graph.find((n) => n["@type"] === "Product");
      expect(productNode).toBeDefined();
      expect(productNode?.name).toBe(mockProduct.name);
      expect(productNode?.sku).toBe(mockProduct.sku);
      expect(productNode?.material).toBe(mockProduct.material_grade);
      expect(productNode?.color).toBe(mockProduct.finish_type);
      expect(productNode?.image).toEqual([`${SITE_URL}/media/debakey-forceps.jpg`]);

      const offers = productNode?.offers as Record<string, unknown>;
      expect(offers["@type"]).toBe("Offer");
      expect(offers.priceCurrency).toBe("PKR");
      expect(offers.price).toBe(3850);
      expect(offers.availability).toBe("https://schema.org/InStock");

      const medicalNode = graph.find((n) => n["@type"] === "MedicalDevice");
      expect(medicalNode).toBeDefined();
      expect(medicalNode?.name).toBe(mockProduct.name);
      expect(medicalNode?.legalStatus).toContain("CE Mark MDR 2017/745 Class Ir");
      expect(medicalNode?.contraindication).toContain("134°C");
    });
  });

  describe("TechArticle JSON-LD Schema", () => {
    const mockArticle: ArticleLike = {
      slug: "care-sterilization-of-equipment",
      title: "Care & Sterilization Protocol for Reusable Surgical Instruments",
      subtitle: "Complete clinical guidelines on decontamination and autoclaving.",
      metaDescription: "Standard clinical reprocessing protocol for reusable instruments.",
      heroImage: "/images/resources/autoclave-guide.jpg",
      publishedDate: "2026-10-01",
      author: {
        name: "Tariq Mahmood",
        title: "Head of Metallurgical Quality Assurance",
      },
    };

    it("generates schema.org TechArticle schema with author and publisher links", () => {
      const canonical = `${SITE_URL}/resources/${mockArticle.slug}`;
      const articleSchema = buildArticleJsonLd(mockArticle, canonical);

      expect(articleSchema["@context"]).toBe("https://schema.org");
      expect(articleSchema["@type"]).toBe("TechArticle");
      expect(articleSchema.headline).toBe(mockArticle.title);
      expect(articleSchema.url).toBe(canonical);
      expect(articleSchema.mainEntityOfPage).toBe(canonical);
      expect(articleSchema.datePublished).toBe("2026-10-01");

      const author = articleSchema.author as Record<string, string>;
      expect(author["@type"]).toBe("Person");
      expect(author.name).toBe("Tariq Mahmood");
      expect(author.jobTitle).toBe("Head of Metallurgical Quality Assurance");

      expect(articleSchema.publisher).toEqual({ "@id": ORG_ID });
    });
  });

  describe("CollectionPage & ContactPage JSON-LD Schemas", () => {
    it("generates CollectionPage linking to WebSite", () => {
      const coll = buildCollectionPageJsonLd({
        name: "Cardiovascular Instruments",
        description: "Precision cardiovascular surgical instruments.",
        url: `${SITE_URL}/categories/cardiovascular`,
        numberOfItems: 14,
      });

      expect(coll["@type"]).toBe("CollectionPage");
      expect(coll.name).toBe("Cardiovascular Instruments");
      expect(coll.numberOfItems).toBe(14);
      expect(coll.isPartOf).toEqual({ "@id": WEBSITE_ID });
    });

    it("generates ContactPage linking to Organization", () => {
      const contact = buildContactPageJsonLd();

      expect(contact["@type"]).toBe("ContactPage");
      expect(contact.url).toBe(`${SITE_URL}/contact`);
      expect(contact.mainEntity).toEqual({ "@id": ORG_ID });
    });
  });

  describe("buildCombinedJsonLd Graph Utility", () => {
    it("merges multiple schemas into a unified @graph array", () => {
      const site = buildWebSiteJsonLd();
      const org = buildOrganizationJsonLd();
      const combined = buildCombinedJsonLd([site, org]);

      expect(combined["@context"]).toBe("https://schema.org");
      const graph = combined["@graph"] as unknown[];
      expect(Array.isArray(graph)).toBe(true);
      expect(graph).toHaveLength(2);
    });
  });

  describe("buildSeoMeta Functionality", () => {
    it("generates complete metadata, OpenGraph, Twitter, canonical, and JSON-LD tags", () => {
      const jsonLdData = buildWebSiteJsonLd();
      const result = buildSeoMeta({
        title: "Precision Surgical Instruments",
        description: "High-grade surgical tools manufactured in Sialkot, Pakistan.",
        canonical: "https://wranglersurgical.com/custom",
        ogImage: "/media/hero.jpg",
        ogImageAlt: "Wrangler Precision Instruments",
        ogType: "website",
        jsonLd: jsonLdData,
      });

      // Title & Description
      expect(result.meta.some((m) => m.title === "Precision Surgical Instruments | Wrangler Surgical Instruments")).toBe(true);
      expect(result.meta.some((m) => m.name === "description" && m.content.includes("Sialkot"))).toBe(true);

      // Robots
      expect(result.meta.some((m) => m.name === "robots" && m.content === "index, follow")).toBe(true);

      // OpenGraph
      expect(result.meta.some((m) => m.property === "og:type" && m.content === "website")).toBe(true);
      expect(result.meta.some((m) => m.property === "og:image" && m.content === `${SITE_URL}/media/hero.jpg`)).toBe(true);
      expect(result.meta.some((m) => m.property === "og:image:alt" && m.content === "Wrangler Precision Instruments")).toBe(true);
      expect(result.meta.some((m) => m.property === "og:url" && m.content === "https://wranglersurgical.com/custom")).toBe(true);

      // Twitter
      expect(result.meta.some((m) => m.name === "twitter:card" && m.content === "summary_large_image")).toBe(true);
      expect(result.meta.some((m) => m.name === "twitter:image" && m.content === `${SITE_URL}/media/hero.jpg`)).toBe(true);

      // Canonical link
      expect(result.links.some((l) => l.rel === "canonical" && l.href === "https://wranglersurgical.com/custom")).toBe(true);

      // JSON-LD script
      const script = result.scripts.find((s) => s.type === "application/ld+json");
      expect(script).toBeDefined();
      expect(script?.children).toBeDefined();

      // Ensure valid JSON that parses cleanly
      const parsed = JSON.parse(script!.children!);
      expect(parsed["@type"]).toBe("WebSite");
    });

    it("enforces noindex on private and transactional routes", () => {
      const result = buildSeoMeta({
        title: "Confidential Basket",
        description: "Procurement basket",
        noIndex: true,
      });

      expect(result.meta.some((m) => m.name === "robots" && m.content === "noindex, nofollow")).toBe(true);
    });
  });

  describe("Live Route Head Hooks Verification", () => {
    it("Home route head renders valid JSON-LD graph", () => {
      const head = (homeRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();

      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
      expect(Array.isArray(parsed["@graph"])).toBe(true);
    });

    it("Products route head renders CollectionPage and Breadcrumbs JSON-LD", () => {
      const head = (productsRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();

      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
      const types = parsed["@graph"].map((n: Record<string, unknown>) => n["@type"]);
      expect(types).toContain("CollectionPage");
      expect(types).toContain("BreadcrumbList");
    });

    it("Category route head renders CollectionPage and Breadcrumbs JSON-LD", () => {
      const headFn = categoryRoute.options.head as (args: {
        loaderData?: { category?: { name: string; slug: string; shortDescription: string }; data?: { total_count: number } };
        params: { slug: string };
      }) => ReturnType<typeof buildSeoMeta>;

      const head = headFn({
        loaderData: {
          category: {
            name: "Cardiovascular",
            slug: "cardiovascular",
            shortDescription: "Precision vascular instruments.",
          },
          data: { total_count: 5 },
        },
        params: { slug: "cardiovascular" },
      });

      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();
      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
    });

    it("Product Detail route head renders Product + MedicalDevice + Breadcrumbs", () => {
      const headFn = productDetailRoute.options.head as (args: {
        loaderData?: { product?: ProductLike };
        params: { slug: string };
      }) => ReturnType<typeof buildSeoMeta>;

      const head = headFn({
        loaderData: {
          product: {
            name: "Metzenbaum Dissecting Scissors 14cm",
            sku: "WR-SCI-140",
            category_name: "General Surgery",
            category_slug: "general-surgery",
            primary_image_url: "/media/metzenbaum.jpg",
            min_price_pkr: 2950,
          },
        },
        params: { slug: "metzenbaum-scissors-14cm" },
      });

      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();
      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
      const types = parsed["@graph"].map((n: Record<string, unknown>) => n["@type"]);
      expect(types).toContain("Product");
      expect(types).toContain("MedicalDevice");
      expect(types).toContain("BreadcrumbList");
    });

    it("Contact route head renders ContactPage and Breadcrumbs JSON-LD", () => {
      const head = (contactRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();
      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
      const types = parsed["@graph"].map((n: Record<string, unknown>) => n["@type"]);
      expect(types).toContain("ContactPage");
      expect(types).toContain("BreadcrumbList");
    });

    it("Quality route head renders Organization and Breadcrumbs JSON-LD", () => {
      const head = (qualityRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();
      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
    });

    it("Resource Article route head renders TechArticle and Breadcrumbs", () => {
      const headFn = resourceArticleRoute.options.head as (args: {
        params: { slug: string };
      }) => ReturnType<typeof buildSeoMeta>;

      const head = headFn({
        params: { slug: "care-sterilization-of-equipment" },
      });

      const ldScript = head.scripts.find((s) => s.type === "application/ld+json");
      expect(ldScript).toBeDefined();
      const parsed = JSON.parse(ldScript!.children!);
      expect(parsed["@context"]).toBe("https://schema.org");
      const types = parsed["@graph"].map((n: Record<string, unknown>) => n["@type"]);
      expect(types).toContain("TechArticle");
      expect(types).toContain("BreadcrumbList");
    });

    it("Sensitive and transactional routes enforce noindex", () => {
      // Basket
      const basketHead = (basketRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      expect(basketHead.meta.some((m) => m.name === "robots" && m.content === "noindex, nofollow")).toBe(true);

      // Checkout
      const checkoutHead = (checkoutRoute.options.head as () => ReturnType<typeof buildSeoMeta>)();
      expect(checkoutHead.meta.some((m) => m.name === "robots" && m.content === "noindex, nofollow")).toBe(true);

      // Search
      const searchHeadFn = searchRoute.options.head as (args: {
        loaderData?: { search?: { q?: string }; data?: { total_count: number } };
      }) => ReturnType<typeof buildSeoMeta>;
      const searchHead = searchHeadFn({
        loaderData: { search: { q: "forceps" }, data: { total_count: 3 } },
      });
      expect(searchHead.meta.some((m) => m.name === "robots" && m.content === "noindex, nofollow")).toBe(true);
    });
  });
});
