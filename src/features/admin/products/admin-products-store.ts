/**
 * Admin Product Catalog Data Store
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §4 & §5
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import rawSampleCatalog from "../../../../data/sample-catalog.json";
import rawTaxonomy from "../../../../data/taxonomy.json";
import { queryClient, queryKeys } from "@/lib/query-client";
import { executeCachePurge } from "@/server/cache-purge";

export type AdminProductStatus = "active" | "draft" | "archived";

export interface AdminProductVariant {
  id: string;
  size_label: string;
  sku: string;
  price_pkr: number | null;
  stock: number;
}

export interface AdminProductImage {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
}

export interface AdminProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_slug: string;
  category_name: string;
  status: AdminProductStatus;
  description: string;
  clinical_grade: string;
  price_mode: "quote_only" | "public_pkr";
  price_pkr: number | null;
  moq: number;
  pack_size: number;
  lead_time_days: number;
  material: string;
  hardness_hrc: string;
  length_mm: number;
  length_inch: number;
  jaw_length_mm: number;
  tip_profile: string;
  joint_type: string;
  autoclave_cycles: string;
  stock_on_hand: number;
  reserved_stock: number;
  reorder_point: number;
  variants: AdminProductVariant[];
  images: AdminProductImage[];
  certifications: string[];
  mdr_class: string;
  ifu_document_url: string;
  meta_title: string;
  meta_description: string;
  created_at: string;
  updated_at: string;
}

interface RawItem {
  sku: string;
  name: string;
  slug: string;
  category_slug: string;
  length_mm: number;
  length_inch: number;
  family: string;
  application: string;
  style: string;
  tip_style: string;
  tip_type: string;
  brand: string;
  grade: string;
  material: string;
  sterility: string;
  price_mode: string;
  price_pkr: number | null;
  cod_eligible: boolean;
  moq: number;
  pack_size: number;
  lead_time_days: number;
  images: string[];
  certifications: string[];
}

interface TaxonomyCategory {
  id: number;
  slug: string;
  name: string;
}

export const ADMIN_PRODUCTS_STORAGE_KEY = "wrangler_admin_products_v1";

export function createInitialAdminProducts(): AdminProduct[] {
  const sampleItems = rawSampleCatalog as RawItem[];
  const categories = (rawTaxonomy.categories || []) as TaxonomyCategory[];
  const allProducts: AdminProduct[] = [];

  const categoryCounts = new Map<string, number>();

  // 1. Process sample items
  sampleItems.forEach((raw, idx) => {
    const category = categories.find((c) => c.slug === raw.category_slug);
    const categoryName = category ? category.name : raw.category_slug;
    const currentCount = categoryCounts.get(raw.category_slug) || 0;
    categoryCounts.set(raw.category_slug, currentCount + 1);

    const stock = raw.cod_eligible ? (idx % 7 === 0 ? 8 : 45 + (idx % 80)) : 120;
    const reserved = idx % 5 === 0 ? 4 : 0;
    const reorder = 15;

    const images: AdminProductImage[] = (raw.images || []).map((imgUrl, imgIdx) => ({
      id: `img-${raw.sku.toLowerCase()}-${imgIdx}`,
      url: imgUrl,
      altText: `${raw.name} ${raw.length_mm}mm surgical specimen plate`,
      isPrimary: imgIdx === 0,
    }));

    if (images.length === 0) {
      images.push({
        id: `img-${raw.sku.toLowerCase()}-placeholder`,
        url: "/images/products/placeholder.webp",
        altText: `${raw.name} technical specification plate`,
        isPrimary: true,
      });
    }

    const variants: AdminProductVariant[] = [
      {
        id: `var-${raw.sku.toLowerCase()}-primary`,
        size_label: `${raw.length_mm} mm (${raw.length_inch} in)`,
        sku: raw.sku,
        price_pkr: raw.cod_eligible ? raw.price_pkr : null,
        stock,
      },
    ];

    allProducts.push({
      id: `prod-${raw.sku.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      sku: raw.sku,
      name: raw.name,
      slug: raw.slug,
      category_slug: raw.category_slug,
      category_name: categoryName,
      status: "active",
      description: `${raw.name} precision-forged for ${raw.application}. Calibrated total length ${raw.length_mm}mm (${raw.length_inch} in). Alloy formulation: ${raw.material}.`,
      clinical_grade: raw.grade.toLowerCase().includes("triple") ? "Operating Room (OR)" : "Ward & Clinic",
      price_mode: raw.cod_eligible ? "public_pkr" : "quote_only",
      price_pkr: raw.cod_eligible ? raw.price_pkr : null,
      moq: raw.moq || 1,
      pack_size: raw.pack_size || 1,
      lead_time_days: raw.lead_time_days || 14,
      material: raw.material || "German AISI 420 Martensitic",
      hardness_hrc: "HRC 50–54",
      length_mm: raw.length_mm,
      length_inch: raw.length_inch,
      jaw_length_mm: Math.round(raw.length_mm * 0.22),
      tip_profile: raw.tip_type || raw.tip_style || "1x2 Teeth",
      joint_type: "Box Joint Precision Milled",
      autoclave_cycles: "500+ Cycles at 134°C",
      stock_on_hand: stock,
      reserved_stock: reserved,
      reorder_point: reorder,
      variants,
      images,
      certifications: raw.certifications || ["ISO 13485:2016", "CE MDR Class Ir"],
      mdr_class: "Class Ir (Reusable Surgical)",
      ifu_document_url: `/docs/ifu/ifu-${raw.category_slug}.pdf`,
      meta_title: `${raw.name} (${raw.sku}) | Wrangler Surgical Instruments`,
      meta_description: `Direct factory manufacturing of ${raw.name} from ISO 13485 facility in Sialkot. Available for B2B wholesale export tender and domestic procurement.`,
      created_at: new Date(Date.now() - idx * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    });
  });

  // 2. Synthesize remaining models so each category has 5 products (28 * 5 = 140 products)
  const modelDescriptors = ["Precision", "Calibrated Standard", "Surgical Curve", "Micro-Fine", "Heavy Duty"];

  categories.forEach((cat) => {
    const existing = categoryCounts.get(cat.slug) || 0;
    const needed = Math.max(0, 5 - existing);

    for (let i = 0; i < needed; i++) {
      const modelIdx = existing + i;
      const modelName = modelDescriptors[modelIdx % modelDescriptors.length] || "Standard";
      const code = (cat.id * 10 + modelIdx + 1).toString().padStart(3, "0");
      const lengthMm = 120 + modelIdx * 20;
      const lengthIn = parseFloat((lengthMm / 25.4).toFixed(1));
      const sku = `WR-${code}-${lengthMm}`;
      const slug = `${cat.slug}-${modelName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${lengthMm}mm`;
      const name = `${cat.name} ${modelName} (${lengthMm}mm)`;

      const isCod = (cat.id + modelIdx) % 2 === 0;
      const pricePkr = isCod ? 1400 + (cat.id * 80) + (modelIdx * 150) : null;
      const stock = isCod ? ((cat.id + modelIdx) % 6 === 0 ? 12 : 55 + modelIdx * 10) : 100;
      const reserved = (cat.id + modelIdx) % 5 === 0 ? 4 : 0;

      const variants: AdminProductVariant[] = [
        {
          id: `var-${sku.toLowerCase()}-primary`,
          size_label: `${lengthMm} mm (${lengthIn} in)`,
          sku,
          price_pkr: pricePkr,
          stock,
        },
      ];

      const images: AdminProductImage[] = [
        {
          id: `img-${sku.toLowerCase()}-1`,
          url: `/products/wr-${cat.slug}-specimen.webp`,
          altText: `${name} clinical specification plate`,
          isPrimary: true,
        },
      ];

      allProducts.push({
        id: `prod-${sku.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        sku,
        name,
        slug,
        category_slug: cat.slug,
        category_name: cat.name,
        status: "active",
        description: `Precision-forged ${cat.name.toLowerCase()} instrument engineered with calibrated ${lengthMm}mm frame. German AISI 420 Martensitic Stainless Steel with satin anti-glare finish.`,
        clinical_grade: modelIdx % 2 === 0 ? "Operating Room (OR)" : "Ward & Clinic",
        price_mode: isCod ? "public_pkr" : "quote_only",
        price_pkr: pricePkr,
        moq: isCod ? 1 : 10,
        pack_size: 1,
        lead_time_days: 14,
        material: "German AISI 420 Martensitic",
        hardness_hrc: "HRC 50–54",
        length_mm: lengthMm,
        length_inch: lengthIn,
        jaw_length_mm: Math.round(lengthMm * 0.22),
        tip_profile: modelIdx % 2 === 0 ? "Atraumatic Serrated" : "Delicate Precision",
        joint_type: "Box Joint Precision Milled",
        autoclave_cycles: "500+ Cycles at 134°C",
        stock_on_hand: stock,
        reserved_stock: reserved,
        reorder_point: 15,
        variants,
        images,
        certifications: ["ISO 13485:2016", "CE MDR Class Ir", "UKCA Medical Conformity"],
        mdr_class: "Class Ir (Reusable Surgical)",
        ifu_document_url: `/docs/ifu/ifu-${cat.slug}.pdf`,
        meta_title: `${name} (${sku}) | Wrangler Surgical`,
        meta_description: `Direct manufacturer procurement of ${name} from ISO 13485 works in Sialkot, Pakistan.`,
        created_at: new Date(Date.now() - (allProducts.length + 1) * 86400000).toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
  });

  // Assign status distribution: 120 active, 15 draft, 5 archived
  return allProducts.map((p, idx) => ({
    ...p,
    status: (idx < 120 ? "active" : idx < 135 ? "draft" : "archived") as AdminProductStatus,
  }));
}

export function loadAdminProducts(): AdminProduct[] {
  if (typeof window === "undefined") {
    return createInitialAdminProducts();
  }

  try {
    const raw = window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminProduct[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Storage load fallback
  }

  const initial = createInitialAdminProducts();
  saveAdminProducts(initial);
  return initial;
}

export function saveAdminProducts(products: AdminProduct[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ADMIN_PRODUCTS_STORAGE_KEY,
      JSON.stringify(products),
    );
  } catch {
    // LocalStorage write fail silent
  }
}

export interface UseAdminProductsStoreReturn {
  products: AdminProduct[];
  isLoading: boolean;
  getProduct: (id: string) => AdminProduct | undefined;
  createProduct: (product: Partial<AdminProduct>) => AdminProduct;
  updateProduct: (id: string, updates: Partial<AdminProduct>) => AdminProduct | undefined;
  bulkUpdateStatus: (ids: string[], status: AdminProductStatus) => void;
  archiveProduct: (id: string) => void;
  deleteProduct: (id: string) => void;
  bulkDeleteProducts: (ids: string[]) => void;
  resetToDefaults: () => void;
}

export function useAdminProductsStore(): UseAdminProductsStoreReturn {
  const [products, setProducts] = useState<AdminProduct[]>(() => loadAdminProducts());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    saveAdminProducts(products);
  }, [products]);

  const getProduct = useCallback(
    (id: string): AdminProduct | undefined => {
      return products.find((p) => p.id === id || p.sku.toLowerCase() === id.toLowerCase());
    },
    [products],
  );

  const createProduct = useCallback(
    (input: Partial<AdminProduct>): AdminProduct => {
      const sku = input.sku?.trim().toUpperCase() || `WR-${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`;
      const name = input.name?.trim() || "Untitled Surgical Instrument";
      const id = `prod-${sku.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;

      const newProduct: AdminProduct = {
        id,
        sku,
        name,
        slug: input.slug?.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category_slug: input.category_slug || "general-surgery",
        category_name: input.category_name || "General Surgery",
        status: input.status || "draft",
        description: input.description || "",
        clinical_grade: input.clinical_grade || "Operating Room (OR)",
        price_mode: input.price_mode || "quote_only",
        price_pkr: input.price_pkr ?? null,
        moq: input.moq || 1,
        pack_size: input.pack_size || 1,
        lead_time_days: input.lead_time_days || 14,
        material: input.material || "German AISI 420 Martensitic",
        hardness_hrc: input.hardness_hrc || "HRC 50–54",
        length_mm: input.length_mm || 140,
        length_inch: input.length_inch || 5.5,
        jaw_length_mm: input.jaw_length_mm || 30,
        tip_profile: input.tip_profile || "Cross-Serrated",
        joint_type: input.joint_type || "Box Joint Precision Milled",
        autoclave_cycles: input.autoclave_cycles || "500+ Cycles at 134°C",
        stock_on_hand: input.stock_on_hand || 50,
        reserved_stock: input.reserved_stock || 0,
        reorder_point: input.reorder_point || 15,
        variants: input.variants || [
          {
            id: `var-${sku.toLowerCase()}-primary`,
            size_label: "140 mm (5.5 in)",
            sku,
            price_pkr: input.price_pkr ?? null,
            stock: input.stock_on_hand || 50,
          },
        ],
        images: input.images || [
          {
            id: `img-${sku.toLowerCase()}-1`,
            url: "/images/products/placeholder.webp",
            altText: `${name} specimen plate`,
            isPrimary: true,
          },
        ],
        certifications: input.certifications || ["ISO 13485:2016", "CE MDR Class Ir"],
        mdr_class: input.mdr_class || "Class Ir (Reusable Surgical)",
        ifu_document_url: input.ifu_document_url || "/docs/ifu/standard-surgical.pdf",
        meta_title: input.meta_title || `${name} (${sku}) | Wrangler Surgical`,
        meta_description: input.meta_description || `${name} manufactured by Wrangler Surgical Instruments in Sialkot, Pakistan.`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setProducts((prev) => [newProduct, ...prev]);
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
      void executeCachePurge({
        entityType: "product",
        slug: newProduct.slug,
        categorySlug: newProduct.category_slug,
      });
      return newProduct;
    },
    [],
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<AdminProduct>): AdminProduct | undefined => {
      let updated: AdminProduct | undefined;

      setProducts((prev) =>
        prev.map((item) => {
          if (item.id === id || item.sku.toLowerCase() === id.toLowerCase()) {
            updated = {
              ...item,
              ...updates,
              updated_at: new Date().toISOString(),
            };
            return updated;
          }
          return item;
        }),
      );

      if (updated) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
        void executeCachePurge({
          entityType: "product",
          slug: (updated as AdminProduct).slug,
          categorySlug: (updated as AdminProduct).category_slug,
        });
      }

      return updated;
    },
    [],
  );

  const bulkUpdateStatus = useCallback(
    (ids: string[], status: AdminProductStatus): void => {
      setProducts((prev) =>
        prev.map((item) =>
          ids.includes(item.id)
            ? { ...item, status, updated_at: new Date().toISOString() }
            : item,
        ),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
      void executeCachePurge({ entityType: "product" });
    },
    [],
  );

  const archiveProduct = useCallback((id: string): void => {
    let archivedSlug: string | undefined;
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          archivedSlug = item.slug;
          return { ...item, status: "archived", updated_at: new Date().toISOString() };
        }
        return item;
      }),
    );
    void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
    void executeCachePurge({ entityType: "product", slug: archivedSlug });
  }, []);

  const deleteProduct = useCallback((id: string): void => {
    let deletedProduct: AdminProduct | undefined;
    setProducts((prev) => {
      deletedProduct = prev.find((item) => item.id === id);
      return prev.filter((item) => item.id !== id);
    });
    void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
    if (deletedProduct) {
      void executeCachePurge({
        entityType: "product",
        slug: (deletedProduct as AdminProduct).slug,
        categorySlug: (deletedProduct as AdminProduct).category_slug,
      });
    }
  }, []);

  const bulkDeleteProducts = useCallback((ids: string[]): void => {
    setProducts((prev) => prev.filter((item) => !ids.includes(item.id)));
    void queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all });
    void executeCachePurge({ entityType: "product" });
  }, []);

  const resetToDefaults = useCallback((): void => {
    setIsLoading(true);
    const initial = createInitialAdminProducts();
    saveAdminProducts(initial);
    setProducts(initial);
    setIsLoading(false);
  }, []);

  return useMemo(
    () => ({
      products,
      isLoading,
      getProduct,
      createProduct,
      updateProduct,
      bulkUpdateStatus,
      archiveProduct,
      deleteProduct,
      bulkDeleteProducts,
      resetToDefaults,
    }),
    [
      products,
      isLoading,
      getProduct,
      createProduct,
      updateProduct,
      bulkUpdateStatus,
      archiveProduct,
      deleteProduct,
      bulkDeleteProducts,
      resetToDefaults,
    ],
  );
}
