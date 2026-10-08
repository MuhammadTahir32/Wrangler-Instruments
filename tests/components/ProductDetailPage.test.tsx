import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { ProductGallery } from "@/features/catalog/product-detail/ProductGallery";
import { ProductDossier } from "@/features/catalog/product-detail/ProductDossier";
import { ProductSpecTabs } from "@/features/catalog/product-detail/ProductSpecTabs";
import { StickyMobileActionBar } from "@/features/catalog/product-detail/StickyMobileActionBar";
import { ProductDetailPage } from "@/features/catalog/product-detail/ProductDetailPage";
import { getProductBySlug } from "@/lib/catalog";
import type { ProductDetailView } from "@/lib/catalog";

// Mock TanStack Router
const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
  Link: ({
    children,
    to,
    search,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    search?: unknown;
    className?: string;
  }) => (
    <a href={typeof to === "string" ? to : "#"} data-search={JSON.stringify(search)} className={className}>
      {children}
    </a>
  ),
}));

const mockProduct: ProductDetailView = {
  id: "prod-1",
  sku: "WR-101-120",
  slug: "adson-tissue-forceps-120mm-1x2",
  name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
  status: "active",
  description: "Delicate operating room tissue forceps with 1x2 micro-teeth.",
  long_description: "Adson Tissue Forceps manufactured to German standard DIN EN ISO 7153-1.",
  clinical_grade: "operating_room",
  reusable_or_single: "reusable",
  mdr_class: "class_ir",
  material_grade: "German AISI 420 Martensitic Steel",
  finish_type: "Satin Anti-Glare",
  category_id: "cat-forceps",
  category_name: "Forceps",
  category_slug: "forceps",
  specialty_name: "Plastic & Reconstructive Surgery",
  primary_image_url: "/products/wr-101-120.webp",
  active_variants_count: 2,
  min_price_pkr: 1450,
  min_price_usd: 8.5,
  is_quote_only: false,
  is_cod_eligible: true,
  moq: 5,
  pack_size: 1,
  length_mm: 120,
  hardness_hrc: "HRC 48 – 52",
  autoclave_cycles: "Min. 500 Autoclave Reprocessing Cycles at 134°C",
  tolerance_mm: "± 0.5 mm",
  country_of_origin: "Sialkot, Punjab, Pakistan",
  joint_mechanism: "Solid Forged Spring Action Resilient Leaf Mechanism",
  images_gallery: [
    {
      url: "/products/wr-101-120.webp",
      alt_text: "Adson Tissue Forceps — Full Dorsal View",
      angle_label: "Dorsal Specimen",
    },
    {
      url: "/products/wr-101-120-tip.webp",
      alt_text: "Adson Tissue Forceps — Macro Working End",
      angle_label: "Macro Tip (10x)",
    },
    {
      url: "/products/wr-101-120-profile.webp",
      alt_text: "Adson Tissue Forceps — Profile Alignment",
      angle_label: "Profile Hinge",
    },
    {
      url: "/products/wr-101-120-handle.webp",
      alt_text: "Adson Tissue Forceps — Handle Grip",
      angle_label: "Handle & Grip",
    },
  ],
  variants: [
    {
      id: "var-1",
      sku: "WR-101-120",
      name: "Adson Tissue Forceps (120mm)",
      size_label: "120 mm / 4.72 in",
      length_mm: 120,
      length_inch: 4.72,
      tip_style: "1x2 Teeth",
      price_pkr: 1450,
      price_usd: 8.5,
      is_cod_eligible: true,
      is_quote_only: false,
      moq: 5,
      pack_size: 1,
      stock_status: "in_stock",
    },
    {
      id: "var-2",
      sku: "WR-101-150",
      name: "Adson Tissue Forceps (150mm)",
      size_label: "150 mm / 5.91 in",
      length_mm: 150,
      length_inch: 5.91,
      tip_style: "1x2 Teeth",
      price_pkr: 1800,
      price_usd: 10.5,
      is_cod_eligible: true,
      is_quote_only: false,
      moq: 5,
      pack_size: 1,
      stock_status: "made_to_order",
    },
  ],
  documents: [
    {
      id: "doc-1",
      title: "EC Certificate EU MDR 2017/745 (TÜV SÜD Validated)",
      document_type: "ce_declaration",
      file_url: "/documents/EU-MDR-2017-745-TUV.pdf",
      file_size_formatted: "1.4 MB PDF",
      issuer: "TÜV SÜD Product Service GmbH",
    },
    {
      id: "doc-2",
      title: "ISO 13485:2016 Medical Devices Quality Management",
      document_type: "iso_certificate",
      file_url: "/documents/ISO-13485-2016.pdf",
      file_size_formatted: "840 KB PDF",
      issuer: "BSI Group Assurance",
    },
  ],
  ifu_summary: {
    ultrasonic_ph: "pH 7.0–8.5 neutral enzymatic detergent at 40°C",
    lubrication: "Medical-grade physiological silicone oil",
    autoclave_temp: "Pre-vacuum steam sterilization at 134°C",
    inspection: "Inspect under 2.5x magnification for micro-burrs",
  },
};

describe("Product Detail Page (PDP) Suite (P5-06)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<ProductGallery /> Component", () => {
    it("renders 4:5 specimen plate, DIN ruler overlay, and 4 angle thumbnails", () => {
      render(
        <ProductGallery
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      expect(screen.getByText("DIN EN ISO 7153-1")).toBeInTheDocument();
      expect(screen.getByText(/120 mm/)).toBeInTheDocument();
      expect(screen.getAllByText("Dorsal Specimen").length).toBeGreaterThan(0);
      expect(screen.getByText("Macro Tip (10x)")).toBeInTheDocument();
      expect(screen.getByText("Profile Hinge")).toBeInTheDocument();
      expect(screen.getByText("Handle & Grip")).toBeInTheDocument();
    });

    it("switches active angle view when thumbnail is clicked", () => {
      render(
        <ProductGallery
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      const tipBtn = screen.getByRole("button", {
        name: /View angle Macro Tip \(10x\)/i,
      });
      fireEvent.click(tipBtn);

      expect(tipBtn).toHaveAttribute("aria-pressed", "true");
    });

    it("opens and closes fullscreen inspection dialog", () => {
      render(
        <ProductGallery
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      const zoomBtn = screen.getByRole("button", {
        name: /Open fullscreen high-resolution inspection/i,
      });
      fireEvent.click(zoomBtn);

      expect(
        screen.getByRole("dialog", {
          name: /High-resolution specimen inspection/i,
        })
      ).toBeInTheDocument();

      const closeBtn = screen.getByRole("button", {
        name: /Close fullscreen inspection/i,
      });
      fireEvent.click(closeBtn);

      expect(
        screen.queryByRole("dialog", {
          name: /High-resolution specimen inspection/i,
        })
      ).not.toBeInTheDocument();
    });

    it("renders calibrated blueprint fallback on image error", () => {
      render(
        <ProductGallery
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      const img = screen.getAllByAltText(/Adson Tissue Forceps — Full Dorsal View/i)[0];
      fireEvent.error(img);

      expect(
        screen.getByText(/\[ Calibrated Specimen Plate \] · DIN EN ISO 7153-1/i)
      ).toBeInTheDocument();
    });
  });

  describe("<ProductDossier /> Component", () => {
    it("renders breadcrumbs, title, regulatory badges, and RFQ decision box", () => {
      render(
        <ProductDossier
          product={mockProduct}
          selectedVariant={mockProduct.variants[0]}
          onVariantChange={vi.fn()}
        />
      );

      expect(screen.getByText("SKU: WR-101-120")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 1, name: mockProduct.name })
      ).toBeInTheDocument();
      expect(screen.getByText(/CE MDR Class Ir Reusable/i)).toBeInTheDocument();
      expect(screen.getByText(/ISO 13485:2016 Certified/i)).toBeInTheDocument();
      expect(screen.getByText(/DIN EN ISO 7153-1 Steel/i)).toBeInTheDocument();
      expect(screen.getByText(/Wholesale Institutional Export/i)).toBeInTheDocument();
      expect(screen.getByText("5 Units")).toBeInTheDocument();
    });

    it("triggers onVariantChange when variant pill is clicked", () => {
      const handleVariantChange = vi.fn();
      render(
        <ProductDossier
          product={mockProduct}
          selectedVariant={mockProduct.variants[0]}
          onVariantChange={handleVariantChange}
        />
      );

      const variantPill = screen.getByRole("radio", {
        name: /150 mm \/ 5.91 in/i,
      });
      fireEvent.click(variantPill);

      expect(handleVariantChange).toHaveBeenCalledWith(mockProduct.variants[1]);
    });

    it("increments quantity and triggers onAddToQuote", () => {
      const handleAddToQuote = vi.fn();
      render(
        <ProductDossier
          product={mockProduct}
          selectedVariant={mockProduct.variants[0]}
          onVariantChange={vi.fn()}
          onAddToQuote={handleAddToQuote}
        />
      );

      const plusBtn = screen.getByRole("button", { name: /Increase quantity/i });
      fireEvent.click(plusBtn);

      const submitBtn = screen.getByRole("button", {
        name: /Add 6 Units to Quote Dossier/i,
      });
      fireEvent.click(submitBtn);

      expect(handleAddToQuote).toHaveBeenCalledWith(mockProduct.variants[0], 6);
    });

    it("renders domestic COD banner when product is COD eligible", () => {
      render(
        <ProductDossier
          product={mockProduct}
          selectedVariant={mockProduct.variants[0]}
          onVariantChange={vi.fn()}
        />
      );

      expect(screen.getByText(/PKR 1,450 \/ unit/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Order via Domestic Cash on Delivery/i)
      ).toBeInTheDocument();
    });
  });

  describe("<ProductSpecTabs /> Component", () => {
    it("renders tabs and displays metallurgical specs table by default", () => {
      render(
        <ProductSpecTabs
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      expect(screen.getByRole("tab", { name: /1. Metallurgical Specifications/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /2. Regulatory & QA/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /3. IFU & Sterilization Care/i })).toBeInTheDocument();

      expect(screen.getByText("Total Instrument Length")).toBeInTheDocument();
      expect(screen.getByText("Rockwell Hardness Rating")).toBeInTheDocument();
      expect(screen.getByText("HRC 48 – 52")).toBeInTheDocument();
    });

    it("switches to Regulatory tab and displays downloadable certificates", () => {
      render(
        <ProductSpecTabs
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      const regTab = screen.getByRole("tab", { name: /2. Regulatory & QA/i });
      fireEvent.click(regTab);

      expect(
        screen.getByText(/EC Certificate EU MDR 2017\/745/i)
      ).toBeInTheDocument();
      expect(screen.getAllByText(/Download Audit Certificate/i).length).toBe(2);
    });

    it("switches to IFU tab and displays decontamination protocol", () => {
      render(
        <ProductSpecTabs
          product={mockProduct}
          currentVariant={mockProduct.variants[0]}
        />
      );

      const ifuTab = screen.getByRole("tab", {
        name: /3. IFU & Sterilization Care/i,
      });
      fireEvent.click(ifuTab);

      expect(
        screen.getByText(/Enzymatic Ultrasonic Decontamination/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Pre-Vacuum Steam Autoclave Cycle/i)
      ).toBeInTheDocument();
    });
  });

  describe("<StickyMobileActionBar /> Component", () => {
    it("renders thumbnail, SKU, and Add to RFQ action button", () => {
      const handleAdd = vi.fn();
      render(
        <StickyMobileActionBar
          product={mockProduct}
          selectedVariant={mockProduct.variants[0]}
          onAddToQuote={handleAdd}
        />
      );

      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      const addBtn = screen.getByRole("button", { name: /Add to RFQ/i });
      fireEvent.click(addBtn);

      expect(handleAdd).toHaveBeenCalledWith(mockProduct.variants[0], 5);
    });
  });

  describe("<ProductDetailPage /> Component & Data Loader", () => {
    it("renders master layout with gallery, dossier, and spec tabs", () => {
      render(<ProductDetailPage product={mockProduct} />);

      expect(
        screen.getByRole("heading", { level: 1, name: mockProduct.name })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Technical Dossier & Certification Matrix/i)
      ).toBeInTheDocument();
    });

    it("loads real product detail by slug via getProductBySlug", async () => {
      const product = await getProductBySlug("adson-tissue-forceps-120mm-1x2");
      expect(product).not.toBeNull();
      expect(product?.sku).toBe("WR-101-120");
      expect(product?.images_gallery.length).toBe(4);
      expect(product?.variants.length).toBeGreaterThan(0);
      expect(product?.documents.length).toBe(4);
    });

    it("loads synthetic category items (e.g. rongeurs-instrument-3) via getProductBySlug", async () => {
      const product = await getProductBySlug("rongeurs-instrument-3");
      expect(product).not.toBeNull();
      expect(product?.name).toContain("Rongeurs Calibrated Specimen Model 3");
      expect(product?.category_slug).toBe("rongeurs");
      expect(product?.images_gallery.length).toBe(4);
      expect(product?.variants.length).toBeGreaterThan(0);
      expect(product?.documents.length).toBe(4);
      expect(product?.joint_mechanism).toContain("Double-Action Compound Leverage");
    });

    it("returns null for non-existent product slug", async () => {
      const product = await getProductBySlug("non-existent-product-sku-404");
      expect(product).toBeNull();
    });
  });
});
