import { describe, it, expect } from "vitest";
import type { Product, ProductVariant, Category } from "@/types/database";

describe("Database Types & Catalog Modeling", () => {
  it("enforces valid shape for category entities", () => {
    const sampleCategory: Category = {
      id: "11111111-1111-1111-1111-111111111111",
      slug: "hemostatic-forceps",
      name: "Hemostatic Forceps",
      specialty: "General Surgery",
      parent_id: null,
      description: "Artery forceps and clamps for surgical vessel occlusion.",
      hero_image_url: "/media/categories/hemostatic.webp",
      sort_order: 1,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(sampleCategory.slug).toBe("hemostatic-forceps");
    expect(sampleCategory.is_active).toBe(true);
  });

  it("enforces regulatory device attributes on master products", () => {
    const sampleProduct: Product = {
      id: "22222222-2222-2222-2222-222222222222",
      sku: "WS-HF-0100",
      legacy_sku: "HF-100",
      slug: "halsted-mosquito-forceps",
      name: "Halsted Mosquito Forceps",
      primary_category_id: "11111111-1111-1111-1111-111111111111",
      status: "active",
      description: "Delicate hemostatic forceps for small vessel ligation.",
      specifications: {
        pattern: "Mosquito",
        ratchet: true,
      },
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_ir",
      gmdn_code: "35198",
      udi_di: "08964000100123",
      ce_marked: true,
      fda_listed: true,
      ukca_marked: true,
      autoclavable: true,
      blade_profile: null,
      curvature: "Straight",
      jaw_type: "Transverse Serrations",
      tip_configuration: "Fine Tip",
      working_end_length_mm: 20,
      total_length_mm: 125,
      weight_grams: 28,
      material_grade: "AISI 420 Martensitic Stainless Steel",
      finish_type: "Satin Anti-Glare",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(sampleProduct.mdr_class).toBe("class_ir");
    expect(sampleProduct.clinical_grade).toBe("operating_room");
    expect(sampleProduct.ce_marked).toBe(true);
  });

  it("validates dual-lane commerce rules on product variants", () => {
    const exportVariant: ProductVariant = {
      id: "33333333-3333-3333-3333-333333333333",
      product_id: "22222222-2222-2222-2222-222222222222",
      sku: "WS-HF-0100-125S",
      name: "12.5 cm (5 in) Straight",
      size_label: "12.5 cm",
      variant_attributes: { length: "12.5 cm", shape: "Straight" },
      base_price_pkr: 1850,
      base_price_usd: 8.5,
      base_price_eur: 7.9,
      base_price_gbp: 6.8,
      moq_export: 50,
      moq_domestic: 1,
      pack_size: 1,
      is_cod_eligible: true,
      is_export_eligible: true,
      is_active: true,
      sort_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(exportVariant.moq_export).toBe(50);
    expect(exportVariant.moq_domestic).toBe(1);
    expect(exportVariant.is_cod_eligible).toBe(true);
  });
});
