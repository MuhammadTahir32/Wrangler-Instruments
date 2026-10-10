/**
 * Admin Content & Editorial Governance Reactive Store
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3, §12.2 and Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";

export type ArticleCategory =
  | "clinical_guides"
  | "regulatory_compliance"
  | "materials_science"
  | "company_news";

export interface ArticleRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMarkdown: string;
  coverImageUrl?: string;
  authorName: string;
  category: ArticleCategory;
  readingTimeMinutes: number;
  isPublished: boolean;
  publishedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  bodyMarkdown: string;
  metaTitle?: string;
  metaDescription?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteBlockRecord {
  id: string;
  key: string;
  name: string;
  description: string;
  content: Record<string, string | number | boolean>;
  isActive: boolean;
  updatedAt: string;
}

export interface PromotionRecord {
  id: string;
  code: string;
  name: string;
  discountType: "percentage" | "fixed_pkr";
  discountValue: number;
  minOrderAmountPkr: number;
  maxDiscountPkr?: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number;
  timesUsed: number;
  isActive: boolean;
  createdAt: string;
}

export interface LocationRecord {
  id: string;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  countryCode: string;
  phone?: string;
  email?: string;
  isFactory: boolean;
  isHeadquarters: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ContentState {
  articles: ArticleRecord[];
  pages: PageRecord[];
  siteBlocks: SiteBlockRecord[];
  promotions: PromotionRecord[];
  locations: LocationRecord[];
}

export const ADMIN_CONTENT_STORAGE_KEY = "wrangler_admin_content_v1";

export const ARTICLE_CATEGORY_CONFIG: Record<
  ArticleCategory,
  { label: string; badgeClass: string; desc: string }
> = {
  clinical_guides: {
    label: "Clinical Protocol & IFU",
    badgeClass: "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-300)]",
    desc: "Hospital reprocessing, autoclaving, and handling protocols",
  },
  regulatory_compliance: {
    label: "Regulatory & MDR",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    desc: "CE MDR Class Ir, UKCA, and FDA technical documentation",
  },
  materials_science: {
    label: "Materials & Metallurgy",
    badgeClass: "bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-800)] border-[var(--color-tungsten-300)]",
    desc: "AISI 420/440 martensitic alloys, ASTM F899 standards",
  },
  company_news: {
    label: "Works & Plant News",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    desc: "Sialkot forge upgrades, trade shows, and corporate updates",
  },
};

export function createInitialContentState(): ContentState {
  const articles: ArticleRecord[] = [
    {
      id: "art-1",
      slug: "care-sterilization-of-equipment",
      title: "Care & Sterilization Protocol for Reusable Surgical Instruments",
      excerpt: "A comprehensive protocol on chemical passivation, ultrasonic debridement, and autoclave loading to extend instrument longevity and ensure patient safety.",
      bodyMarkdown: `# Care & Sterilization Protocol for Reusable Surgical Instruments

## §01 Point-of-Use Decontamination & Enzymatic Pre-Treatment
Instrument care begins in the operating room immediately following the completion of the surgical procedure. Blood, body fluids, saline, and cellular debris contain chloride ions that initiate rapid pitting corrosion on martensitic stainless steel if permitted to dry onto instrument surfaces.

Within 15 minutes post-procedure, instruments must be pre-treated with a neutral pH (pH 7.0–8.5) enzymatic foam or gel spray. Saline solution must never be used for wiping, soaking, or holding instruments.

## §02 Ultrasonic Cavitation & Mechanical Debridement
Following automated washer-disinfector cycles, instruments should undergo ultrasonic cavitation. Ultrasonic waves (typically 35–45 kHz) create millions of microscopic vacuum bubbles that implode against metal surfaces, pulling stubborn micro-debris out of serrations and box locks.

## §03 Autoclaving Parameters & Steam Quality
Steam autoclaving remains the gold standard for CSSD sterilization. Recommended parameters:
- **Pre-vacuum cycle**: 134°C (273°F) for 3.5 to 5 minutes at 2.2 bar pressure.
- **Gravity displacement cycle**: 121°C (250°F) for minimum 30 minutes.`,
      coverImageUrl: "/images/resources/sterilization-protocol.webp",
      authorName: "Tariq Mahmood (M.Sc. Metallurgy)",
      category: "clinical_guides",
      readingTimeMinutes: 6,
      isPublished: true,
      publishedAt: "2026-10-01T08:00:00Z",
      metaTitle: "Care & Sterilization Protocol | Reusable Surgical Instruments | Wrangler",
      metaDescription: "Standard clinical reprocessing protocol for reusable surgical instruments. Step-by-step instructions for ultrasonic cleaning, 134°C steam autoclaving, and passivation.",
      createdAt: "2026-09-15T10:00:00Z",
      updatedAt: "2026-10-02T12:00:00Z",
    },
    {
      id: "art-2",
      slug: "electrosurgery-safety-and-care",
      title: "Clinical Electrosurgery Safety & Insulation Integrity Guidelines",
      excerpt: "Critical guidelines on active electrode insulation testing, capacitive coupling prevention, and generator power calibration across monopolar and bipolar modes.",
      bodyMarkdown: `# Clinical Electrosurgery Safety & Insulation Integrity

## §01 Principles of Radiofrequency Surgical Energy
High-frequency alternating electrical current (300 kHz to 3 MHz) generates controlled intracellular heating. The distinction between cutting (continuous sine wave) and coagulation (interrupted modulated bursts) dictates cellular vaporization versus protein denaturation.

## §02 Insulation Testing & Micro-Dielectric Defects
Over 18% of reusable electrosurgical laparoscopic shafts exhibit microscopic insulation tears imperceptible to the naked human eye. Routine electronic poroscopic high-voltage insulation testing (2.5 kV to 4.5 kV) must be conducted at every CSSD cycle.

## §03 Capacitive Coupling & Prevention
Capacitive coupling occurs when radiofrequency energy is transferred through intact insulation into adjacent conductive materials like metal trocars. Always utilize all-metal trocar assemblies or hybrid systems without ungrounded plastic collars.`,
      coverImageUrl: "/images/resources/electrosurgery-guidelines.webp",
      authorName: "Dr. Farooq Qureshi (Lead Biomedical Consultant)",
      category: "clinical_guides",
      readingTimeMinutes: 8,
      isPublished: true,
      publishedAt: "2026-09-28T09:00:00Z",
      metaTitle: "Electrosurgery Safety & Insulation Protocol | Wrangler Surgical",
      metaDescription: "Clinical safety manual for high-frequency surgical electrosurgery units. Dielectric insulation testing, active electrode monitoring, and capacitive coupling safeguards.",
      createdAt: "2026-09-10T11:00:00Z",
      updatedAt: "2026-09-28T09:00:00Z",
    },
    {
      id: "art-3",
      slug: "surgical-instrument-alloys-metallurgy",
      title: "Surgical Instrument Alloys: Metallurgy & ASTM F899 Compliance",
      excerpt: "A deep dive into 420-series martensitic stainless steels, tungsten carbide inserts, vacuum hardening, and why raw alloy chemistry dictates cutting edge longevity.",
      bodyMarkdown: `# Surgical Instrument Alloys: Metallurgy & ASTM F899 Compliance

## §01 Martensitic Stainless Steels (AISI 420A / 420B / 420C)
Martensitic stainless steels form the backbone of cutting and grasping instrumentation. With a chromium content of 12.0% to 14.0% and carbon varying between 0.15% (420A) to 0.45% (420C), these alloys achieve superior Rockwell hardness (50–54 HRC) through vacuum quench-hardening.

## §02 Tungsten Carbide (TC) Inlay Brazing
For needle holders and heavy scissors, cobalt-bonded tungsten carbide inserts (94% WC, 6% Co) provide 70–72 HRC wear resistance. Precision silver-copper vacuum brazing at 850°C ensures metallurgical fusion without micro-voids.

## §03 ASTM A967 Chemical Passivation
After grinding and polishing, instruments undergo nitric or citric acid passivation to remove free surface iron and form an enriched chromium oxide (Cr2O3) passive barrier.`,
      coverImageUrl: "/images/resources/metallurgy-alloys.webp",
      authorName: "Tariq Mahmood (M.Sc. Metallurgy)",
      category: "materials_science",
      readingTimeMinutes: 7,
      isPublished: true,
      publishedAt: "2026-09-20T10:00:00Z",
      metaTitle: "Surgical Instrument Metallurgy & ASTM F899 Standards | Wrangler",
      metaDescription: "Technical metallurgical analysis of surgical stainless steel alloys: 420 martensitic steel, tungsten carbide inserts, vacuum heat treatment, and passivation.",
      createdAt: "2026-09-01T08:00:00Z",
      updatedAt: "2026-09-20T10:00:00Z",
    },
    {
      id: "art-4",
      slug: "eu-mdr-2017-745-class-ir-compliance",
      title: "Navigating EU MDR 2017/745 Class Ir Certification for Sialkot Manufacturers",
      excerpt: "Technical roadmap for achieving Notified Body Annex IX conformity assessment for reusable surgical instruments under Regulation (EU) 2017/745.",
      bodyMarkdown: `# Navigating EU MDR 2017/745 Class Ir Certification

## §01 The Class Ir Reusable Surgical Instrument Classification
Under the European Medical Device Regulation (EU) 2017/745, reusable surgical instruments are classified as Class Ir (reusable surgical device). This mandates third-party Notified Body assessment of the reprocessing instructions and cleaning validation.

## §02 Validating Cleaning and Sterilization Instructions (ISO 17664)
Manufacturers must demonstrate that specified cleaning protocols reliably reduce soil markers (protein < 6.4 µg/cm², hemoglobin < 2.2 µg/cm²) across worst-case challenging instrument geometries like box-locks and cannulations.`,
      coverImageUrl: "/images/resources/eu-mdr-guide.webp",
      authorName: "Zainab Malik (Regulatory Affairs Director)",
      category: "regulatory_compliance",
      readingTimeMinutes: 5,
      isPublished: false,
      metaTitle: "EU MDR Class Ir Reusable Instrument Guide | Wrangler Surgical",
      metaDescription: "Comprehensive compliance guide for EU MDR 2017/745 Class Ir reusable surgical instruments and ISO 17664 reprocessing validation.",
      createdAt: "2026-10-05T14:00:00Z",
      updatedAt: "2026-10-08T16:00:00Z",
    },
  ];

  const pages: PageRecord[] = [
    {
      id: "page-1",
      slug: "about",
      title: "About Wrangler Surgical Instruments",
      bodyMarkdown: `# Drop-Forged Surgical Excellence Since 1994
Headquartered in the historic surgical manufacturing cluster of Sialkot, Pakistan, Wrangler Surgical Instruments manufactures precision surgical, dental, and electrosurgical instruments for hospital procurement networks, NHS trusts, and global healthcare distributors.`,
      metaTitle: "About Us | Precision Surgical Instrument Manufacturers | Wrangler",
      metaDescription: "Learn about Wrangler Surgical Instruments' legacy: Sialkot manufacturing plant, German forgings, ISO 13485 certification, and global export infrastructure.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "page-2",
      slug: "quality",
      title: "Quality Assurance, Metallurgy & ISO Standards",
      bodyMarkdown: `# ISO 13485:2016 & CE MDR Certified Quality Management
Every Wrangler surgical instrument is subject to 100% optical inspection, Rockwell hardness testing (HRC), ultrasonic cleaning, and chemical passivation.`,
      metaTitle: "Quality Assurance & Metallurgy | Wrangler Surgical Instruments",
      metaDescription: "Discover Wrangler's stringent quality standards: ASTM F899 metallurgy, ISO 13485 certification, CE MDR Class Ir conformity, and boil test passivation.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "page-3",
      slug: "private-label",
      title: "OEM Contract Manufacturing & Private Label",
      bodyMarkdown: `# Turnkey Private Label Manufacturing for Global Brands
From custom drop-forging dies to high-definition laser marking with your hospital network or distributor brand logo and GS1 DataMatrix 2D barcodes.`,
      metaTitle: "OEM Contract Manufacturing & Private Label | Wrangler Surgical",
      metaDescription: "Turnkey OEM contract manufacturing in Sialkot. Custom drop-forging, CNC machining, laser branding, and sterile blister packaging.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "page-4",
      slug: "terms",
      title: "Institutional Terms of Supply & Commercial Conditions",
      bodyMarkdown: `# Commercial Terms & Conditions of Supply
Governing international wholesale orders, domestic Cash on Delivery (COD), Incoterms 2020 delivery baselines, and quality acceptance warranties.`,
      metaTitle: "Terms of Supply | Wrangler Surgical Instruments",
      metaDescription: "Read the commercial terms and conditions governing international export orders, Incoterms 2020 FOB/CIF, and domestic Pakistan COD fulfillment.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "page-5",
      slug: "privacy",
      title: "Privacy Notice & Data Protection Policy",
      bodyMarkdown: `# Data Protection & Privacy Notice
Committed to protecting institutional procurement data, order history, and contact details in accordance with applicable data protection laws.`,
      metaTitle: "Privacy Policy | Wrangler Surgical Instruments",
      metaDescription: "Wrangler Surgical Instruments privacy notice. How we handle procurement inquiries, quote requests, and order account information securely.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "page-6",
      slug: "shipping-returns",
      title: "Shipping, Air Freight Corridors & Return Protocols",
      bodyMarkdown: `# Global Shipping & Domestic Pakistan Delivery Protocols
Details on TCS Express 24-48h nationwide delivery, air cargo via DHL/Emirates SkyCargo, and 30-day institutional return and exchange conditions.`,
      metaTitle: "Shipping & Returns Policy | Wrangler Surgical Instruments",
      metaDescription: "Domestic Pakistan COD delivery timelines, courier tracking, and international air cargo corridors for hospital procurement orders.",
      isPublished: true,
      createdAt: "2026-08-01T00:00:00Z",
      updatedAt: "2026-10-01T00:00:00Z",
    },
  ];

  const siteBlocks: SiteBlockRecord[] = [
    {
      id: "block-1",
      key: "home_hero",
      name: "Homepage Hero Calibration Plate",
      description: "Primary headline, value proposition and visual callouts on the storefront hero.",
      content: {
        headline: "Drop-Forged Surgical Precision. Engineered in Sialkot.",
        subheadline: "Exporting certified surgical, electrosurgical, and micro-instruments to NHS hospital trusts, German clinics, and domestic healthcare networks.",
        primaryCtaText: "Request Institutional RFQ",
        primaryCtaUrl: "/quote",
        secondaryCtaText: "Explore 140 Instruments",
        secondaryCtaUrl: "/products",
        badgeText: "ISO 13485:2016 & CE MDR Certified",
      },
      isActive: true,
      updatedAt: "2026-10-08T10:00:00Z",
    },
    {
      id: "block-2",
      key: "trust_ticker",
      name: "Global Trust & Certification Ticker",
      description: "Metrics displayed below the hero banner.",
      content: {
        annualInstrumentsExported: "450,000+",
        partnerHospitalsCount: "120+",
        activeExportCountries: "34",
        averageRfqResponseHours: "4",
      },
      isActive: true,
      updatedAt: "2026-10-07T12:00:00Z",
    },
    {
      id: "block-3",
      key: "announcement_banner",
      name: "Top Storefront Global Announcement Bar",
      description: "Top bar displayed across all storefront pages.",
      content: {
        message: "Medica Düsseldorf 2026: Visit our Sialkot delegation at Hall 10 / Stand B42. Domestic Pakistan COD orders dispatched within 24h via TCS.",
        actionText: "Schedule Plant Tour",
        actionUrl: "/contact",
        bannerType: "info",
        dismissible: true,
      },
      isActive: true,
      updatedAt: "2026-10-09T08:00:00Z",
    },
    {
      id: "block-4",
      key: "plant_notice",
      name: "Factory Maintenance & Dispatch Notice",
      description: "Operational banner when forging lines or laser marking stations undergo calibration.",
      content: {
        noticeTitle: "Scheduled Metallurgy Lab Calibration",
        noticeText: "Atmospheric furnace #2 undergoing routine calibration. All existing orders dispatching on schedule.",
        isUrgent: false,
      },
      isActive: false,
      updatedAt: "2026-10-04T15:00:00Z",
    },
  ];

  const promotions: PromotionRecord[] = [
    {
      id: "promo-1",
      code: "SIALKOT-DIRECT-2026",
      name: "Direct Sialkot Factory Incentive",
      discountType: "percentage",
      discountValue: 10,
      minOrderAmountPkr: 50000,
      maxDiscountPkr: 15000,
      validFrom: "2026-10-01T00:00:00Z",
      validUntil: "2026-12-31T23:59:59Z",
      usageLimit: 100,
      timesUsed: 14,
      isActive: true,
      createdAt: "2026-09-30T10:00:00Z",
    },
    {
      id: "promo-2",
      code: "NHS-BULK-10",
      name: "NHS Trust General Theatre Voucher",
      discountType: "percentage",
      discountValue: 15,
      minOrderAmountPkr: 200000,
      maxDiscountPkr: 50000,
      validFrom: "2026-09-01T00:00:00Z",
      validUntil: "2026-11-30T23:59:59Z",
      usageLimit: 25,
      timesUsed: 8,
      isActive: true,
      createdAt: "2026-08-25T11:00:00Z",
    },
    {
      id: "promo-3",
      code: "DOMESTIC-COD-5",
      name: "Pakistan Domestic Practice Starter",
      discountType: "fixed_pkr",
      discountValue: 2500,
      minOrderAmountPkr: 25000,
      validFrom: "2026-10-01T00:00:00Z",
      validUntil: "2026-10-31T23:59:59Z",
      usageLimit: 50,
      timesUsed: 19,
      isActive: true,
      createdAt: "2026-09-28T09:00:00Z",
    },
    {
      id: "promo-4",
      code: "OEM-TOOLING-WAIVER",
      name: "Custom Laser Etching Die Fee Waiver",
      discountType: "fixed_pkr",
      discountValue: 15000,
      minOrderAmountPkr: 500000,
      validFrom: "2026-08-01T00:00:00Z",
      validUntil: "2026-12-31T23:59:59Z",
      usageLimit: 10,
      timesUsed: 4,
      isActive: true,
      createdAt: "2026-07-28T14:00:00Z",
    },
  ];

  const locations: LocationRecord[] = [
    {
      id: "loc-1",
      name: "Wrangler Drop-Forge Plant & Metallurgical QA Lab",
      addressLine1: "Industrial Estate, Ugoki Road",
      addressLine2: "Sector 4, Plot 18-22",
      city: "Sialkot",
      stateProvince: "Punjab",
      countryCode: "PK",
      phone: "+92 52 355 1200",
      email: "works@wranglersurgical.com",
      isFactory: true,
      isHeadquarters: true,
      isActive: true,
      sortOrder: 1,
      createdAt: "2026-08-01T00:00:00Z",
    },
    {
      id: "loc-2",
      name: "Lahore Central Dispatch Hub & Courier Depot",
      addressLine1: "Cargo Complex, Allama Iqbal International Airport",
      addressLine2: "Warehouse Zone B, Unit 7",
      city: "Lahore",
      stateProvince: "Punjab",
      countryCode: "PK",
      phone: "+92 42 3578 9911",
      email: "dispatch@wranglersurgical.com",
      isFactory: false,
      isHeadquarters: false,
      isActive: true,
      sortOrder: 2,
      createdAt: "2026-08-01T00:00:00Z",
    },
    {
      id: "loc-3",
      name: "London Commercial Representative & Clinical Liaison",
      addressLine1: "124 City Road",
      addressLine2: "Suite 302",
      city: "London",
      stateProvince: "Greater London",
      countryCode: "GB",
      phone: "+44 20 7946 0192",
      email: "uk@wranglersurgical.com",
      isFactory: false,
      isHeadquarters: false,
      isActive: true,
      sortOrder: 3,
      createdAt: "2026-08-01T00:00:00Z",
    },
  ];

  return {
    articles,
    pages,
    siteBlocks,
    promotions,
    locations,
  };
}

export function loadContentStateFromStorage(): ContentState {
  if (typeof window === "undefined") {
    return createInitialContentState();
  }
  try {
    const raw = localStorage.getItem(ADMIN_CONTENT_STORAGE_KEY);
    if (!raw) return createInitialContentState();
    const parsed = JSON.parse(raw) as Partial<ContentState>;
    if (
      !parsed ||
      !Array.isArray(parsed.articles) ||
      !Array.isArray(parsed.pages) ||
      !Array.isArray(parsed.siteBlocks) ||
      !Array.isArray(parsed.promotions) ||
      !Array.isArray(parsed.locations)
    ) {
      return createInitialContentState();
    }
    return {
      articles: parsed.articles,
      pages: parsed.pages,
      siteBlocks: parsed.siteBlocks,
      promotions: parsed.promotions,
      locations: parsed.locations,
    };
  } catch {
    return createInitialContentState();
  }
}

export function saveContentStateToStorage(state: ContentState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_CONTENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fail gracefully
  }
}

export function useAdminContentStore() {
  const [state, setState] = useState<ContentState>(loadContentStateFromStorage);

  // Sync cross-tab changes
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_CONTENT_STORAGE_KEY && event.newValue) {
        try {
          const fresh = JSON.parse(event.newValue) as ContentState;
          setState(fresh);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 1. Article Actions
  const saveArticle = useCallback((article: Omit<ArticleRecord, "createdAt" | "updatedAt"> & { createdAt?: string }) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const exists = prev.articles.some((a) => a.id === article.id);
      let nextArticles: ArticleRecord[];

      if (exists) {
        nextArticles = prev.articles.map((a) =>
          a.id === article.id
            ? {
                ...a,
                ...article,
                updatedAt: now,
              }
            : a
        );
      } else {
        const newRecord: ArticleRecord = {
          ...article,
          createdAt: article.createdAt || now,
          updatedAt: now,
        };
        nextArticles = [newRecord, ...prev.articles];
      }

      const nextState = { ...prev, articles: nextArticles };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const toggleArticlePublish = useCallback((articleId: string) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const nextArticles = prev.articles.map((a) => {
        if (a.id !== articleId) return a;
        const willPublish = !a.isPublished;
        return {
          ...a,
          isPublished: willPublish,
          publishedAt: willPublish ? (a.publishedAt || now) : a.publishedAt,
          updatedAt: now,
        };
      });

      const nextState = { ...prev, articles: nextArticles };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const deleteArticle = useCallback((articleId: string) => {
    setState((prev) => {
      const nextArticles = prev.articles.filter((a) => a.id !== articleId);
      const nextState = { ...prev, articles: nextArticles };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  // 2. Page Actions
  const savePage = useCallback((page: Omit<PageRecord, "createdAt" | "updatedAt"> & { createdAt?: string }) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const exists = prev.pages.some((p) => p.id === page.id);
      let nextPages: PageRecord[];

      if (exists) {
        nextPages = prev.pages.map((p) =>
          p.id === page.id
            ? {
                ...p,
                ...page,
                updatedAt: now,
              }
            : p
        );
      } else {
        const newRecord: PageRecord = {
          ...page,
          createdAt: page.createdAt || now,
          updatedAt: now,
        };
        nextPages = [...prev.pages, newRecord];
      }

      const nextState = { ...prev, pages: nextPages };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const togglePagePublish = useCallback((pageId: string) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const nextPages = prev.pages.map((p) =>
        p.id === pageId
          ? {
              ...p,
              isPublished: !p.isPublished,
              updatedAt: now,
            }
          : p
      );

      const nextState = { ...prev, pages: nextPages };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  // 3. Site Block Actions
  const updateSiteBlock = useCallback((blockId: string, contentUpdates: Record<string, string | number | boolean>) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const nextBlocks = prev.siteBlocks.map((b) =>
        b.id === blockId
          ? {
              ...b,
              content: { ...b.content, ...contentUpdates },
              updatedAt: now,
            }
          : b
      );

      const nextState = { ...prev, siteBlocks: nextBlocks };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const toggleSiteBlockActive = useCallback((blockId: string) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const nextBlocks = prev.siteBlocks.map((b) =>
        b.id === blockId
          ? {
              ...b,
              isActive: !b.isActive,
              updatedAt: now,
            }
          : b
      );

      const nextState = { ...prev, siteBlocks: nextBlocks };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  // 4. Promotion Actions
  const savePromotion = useCallback((promotion: Omit<PromotionRecord, "createdAt"> & { createdAt?: string }) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const exists = prev.promotions.some((p) => p.id === promotion.id);
      let nextPromotions: PromotionRecord[];

      if (exists) {
        nextPromotions = prev.promotions.map((p) =>
          p.id === promotion.id
            ? {
                ...p,
                ...promotion,
              }
            : p
        );
      } else {
        const newRecord: PromotionRecord = {
          ...promotion,
          createdAt: promotion.createdAt || now,
        };
        nextPromotions = [newRecord, ...prev.promotions];
      }

      const nextState = { ...prev, promotions: nextPromotions };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const togglePromotionActive = useCallback((promotionId: string) => {
    setState((prev) => {
      const nextPromotions = prev.promotions.map((p) =>
        p.id === promotionId ? { ...p, isActive: !p.isActive } : p
      );

      const nextState = { ...prev, promotions: nextPromotions };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const deletePromotion = useCallback((promotionId: string) => {
    setState((prev) => {
      const nextPromotions = prev.promotions.filter((p) => p.id !== promotionId);
      const nextState = { ...prev, promotions: nextPromotions };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  // 5. Location Actions
  const saveLocation = useCallback((location: Omit<LocationRecord, "createdAt"> & { createdAt?: string }) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const exists = prev.locations.some((l) => l.id === location.id);
      let nextLocations: LocationRecord[];

      if (exists) {
        nextLocations = prev.locations.map((l) =>
          l.id === location.id
            ? {
                ...l,
                ...location,
              }
            : l
        );
      } else {
        const newRecord: LocationRecord = {
          ...location,
          createdAt: location.createdAt || now,
        };
        nextLocations = [...prev.locations, newRecord].sort((a, b) => a.sortOrder - b.sortOrder);
      }

      const nextState = { ...prev, locations: nextLocations };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const toggleLocationActive = useCallback((locationId: string) => {
    setState((prev) => {
      const nextLocations = prev.locations.map((l) =>
        l.id === locationId ? { ...l, isActive: !l.isActive } : l
      );

      const nextState = { ...prev, locations: nextLocations };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const deleteLocation = useCallback((locationId: string) => {
    setState((prev) => {
      const nextLocations = prev.locations.filter((l) => l.id !== locationId);
      const nextState = { ...prev, locations: nextLocations };
      saveContentStateToStorage(nextState);
      return nextState;
    });
  }, []);

  const resetToInitialContent = useCallback(() => {
    const initial = createInitialContentState();
    saveContentStateToStorage(initial);
    setState(initial);
  }, []);

  // Aggregated KPIs
  const metrics = useMemo(() => {
    const totalArticles = state.articles.length;
    const publishedArticles = state.articles.filter((a) => a.isPublished).length;
    const totalPages = state.pages.length;
    const publishedPages = state.pages.filter((p) => p.isPublished).length;
    const activeBlocks = state.siteBlocks.filter((b) => b.isActive).length;
    const activePromotions = state.promotions.filter((p) => p.isActive).length;
    const activeLocations = state.locations.filter((l) => l.isActive).length;
    const totalRedeemedPromotions = state.promotions.reduce((sum, p) => sum + p.timesUsed, 0);

    return {
      totalArticles,
      publishedArticles,
      draftArticles: totalArticles - publishedArticles,
      totalPages,
      publishedPages,
      activeBlocks,
      totalBlocks: state.siteBlocks.length,
      activePromotions,
      totalPromotions: state.promotions.length,
      totalRedeemedPromotions,
      activeLocations,
      totalLocations: state.locations.length,
    };
  }, [state]);

  return {
    articles: state.articles,
    pages: state.pages,
    siteBlocks: state.siteBlocks,
    promotions: state.promotions,
    locations: state.locations,
    metrics,
    saveArticle,
    toggleArticlePublish,
    deleteArticle,
    savePage,
    togglePagePublish,
    updateSiteBlock,
    toggleSiteBlockActive,
    savePromotion,
    togglePromotionActive,
    deletePromotion,
    saveLocation,
    toggleLocationActive,
    deleteLocation,
    resetToInitialContent,
  };
}
