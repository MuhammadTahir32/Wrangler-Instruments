export type ResourceCategory =
  | "all"
  | "clinical_guides"
  | "biomedical_engineering"
  | "materials_science"
  | "regulatory_compliance";

export interface ArticleSection {
  id: string;
  sectionNumber: string; // e.g. "§01"
  title: string;
  content: string[];
  callout?: {
    type: "standard" | "warning" | "metallurgy";
    title: string;
    text: string;
  };
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
}

export interface RelatedInstrument {
  sku: string;
  name: string;
  category: string;
  material: string;
  finish: string;
  image: string;
  href: string;
}

export interface ResourceArticle {
  slug: string;
  code: string; // e.g. "REF-GUIDE-01"
  title: string;
  subtitle: string;
  excerpt: string;
  category: ResourceCategory;
  categoryLabel: string;
  readTime: string;
  publishedDate: string;
  author: {
    name: string;
    title: string;
    credentials: string;
  };
  reviewer: {
    name: string;
    title: string;
    certification?: string;
    credentials?: string;
  };
  sections: ArticleSection[];
  relatedInstruments: RelatedInstrument[];
  metaDescription: string;
  isFeatured?: boolean;
  heroImage?: string;
}
