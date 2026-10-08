import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CategoryHeader } from "@/features/catalog/CategoryHeader";
import { CategoryPage } from "@/features/catalog/CategoryPage";
import { getCategoryBySlug, getAllCategories } from "@/lib/categories";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";

// Mock TanStack Router
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({
    children,
    to,
    params,
    search,
    className,
    "aria-label": ariaLabel,
    "aria-current": ariaCurrent,
  }: {
    children: React.ReactNode;
    to: string;
    params?: Record<string, string>;
    search?: unknown;
    className?: string;
    "aria-label"?: string;
    "aria-current"?: string;
  }) => {
    let href = typeof to === "string" ? to : "#";
    if (params?.slug) {
      href = href.replace("$slug", params.slug);
    }
    return (
      <a
        href={href}
        data-search={JSON.stringify(search)}
        className={className}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
      >
        {children}
      </a>
    );
  },
}));

const mockForcepsData: CatalogSearchResult = {
  items: [
    {
      id: "prod-1",
      sku: "WR-101-120",
      slug: "adson-tissue-forceps-120mm-1x2",
      name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
      status: "active",
      description: "Delicate operating room tissue forceps with 1x2 micro-teeth.",
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_ir",
      material_grade: "German AISI 420 Martensitic Steel",
      finish_type: "satin_anti_glare",
      length_mm: 120,
      category_id: "cat-forceps",
      category_name: "Forceps",
      category_slug: "forceps",
      specialty_name: "Plastic & General Surgery",
      primary_image_url: "/products/wr-101-120.webp",
      active_variants_count: 1,
      min_price_pkr: 1450,
      min_price_usd: 8.5,
      wholesale_moq: 1,
      is_cod_eligible: true,
    },
    {
      id: "prod-2",
      sku: "WR-102-140",
      slug: "crile-hemostatic-forceps-140mm-curved",
      name: "Crile Hemostatic Forceps 140mm Curved",
      status: "active",
      description: "Transverse serrated jaws for atraumatic blood vessel occlusion.",
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_ir",
      material_grade: "German AISI 420 Martensitic Steel",
      finish_type: "satin_anti_glare",
      length_mm: 140,
      category_id: "cat-forceps",
      category_name: "Forceps",
      category_slug: "forceps",
      specialty_name: "Cardiovascular & Thoracic",
      primary_image_url: "/products/wr-102-140.webp",
      active_variants_count: 1,
      min_price_pkr: 1850,
      min_price_usd: 11.0,
      wholesale_moq: 1,
      is_cod_eligible: true,
    },
  ],
  total_count: 2,
  page: 1,
  per_page: 24,
  total_pages: 1,
  facet_counts: {
    specialty: {},
    category: {},
    clinical_grade: {},
    mdr_class: {},
    reusable_or_single: {},
    material_grade: {},
    finish_type: {},
    handle_type: {},
    tip_configuration: {},
    procurement_channel: {},
    length_range: {},
  },
};

const defaultSearch: CatalogSearch = {
  sort: "relevance",
  view: "grid",
  page: 1,
  pageSize: 24,
};

describe("Category Pages Suite (P5-04)", () => {
  describe("Category Metadata Dictionary", () => {
    it("provides complete metadata for all 28 authentic categories", () => {
      const all = getAllCategories();
      expect(all.length).toBe(28);

      const forceps = getCategoryBySlug("forceps");
      expect(forceps.name).toBe("Forceps");
      expect(forceps.metallurgySpec).toContain("German AISI 420");
      expect(forceps.autoclaveReprocessing).toContain("134°C");
      expect(forceps.siblingSlugs).toContain("scissors-shears");
    });

    it("generates resilient formatted fallback for custom/new categories", () => {
      const custom = getCategoryBySlug("electrosurgical-bipolar-forceps");
      expect(custom.name).toBe("Electrosurgical Bipolar Forceps");
      expect(custom.headline).toContain("Electrosurgical Bipolar Forceps");
      expect(custom.metallurgySpec).toBeDefined();
    });
  });

  describe("<CategoryHeader /> Component", () => {
    const category = getCategoryBySlug("forceps");

    it("renders category breadcrumb trail and active SKU count", () => {
      render(<CategoryHeader category={category} totalCount={5} />);

      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Catalog")).toBeInTheDocument();
      expect(screen.getByText("Forceps")).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Forceps Surgical Instruments");
      expect(screen.getByText("5 SKUs")).toBeInTheDocument();
    });

    it("toggles collapsible clinical and metallurgy specifications disclosure", () => {
      render(<CategoryHeader category={category} totalCount={5} />);

      const toggleBtn = screen.getByRole("button", {
        name: /View Clinical Indications, Metallurgy & Autoclave Specifications/i,
      });
      expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText(/German AISI 420 Martensitic Stainless Steel/i)).not.toBeInTheDocument();

      // Expand disclosure
      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByText(/German AISI 420 Martensitic Stainless Steel/i)).toBeInTheDocument();
      expect(screen.getByText(/Class B Pre-Vacuum Autoclave at 134°C/i)).toBeInTheDocument();
      expect(screen.getByText("Plastic & Reconstructive Microsurgery")).toBeInTheDocument();

      // Collapse disclosure
      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText(/German AISI 420 Martensitic Stainless Steel/i)).not.toBeInTheDocument();
    });

    it("renders sibling category navigation pills linking to sibling routes", () => {
      render(<CategoryHeader category={category} totalCount={5} />);

      expect(screen.getByText(/Related Categories:/i)).toBeInTheDocument();
      expect(screen.getByText("Scissors & Shears")).toBeInTheDocument();
      expect(screen.getByText("Needle Holders")).toBeInTheDocument();
      expect(screen.getByText("Clamps")).toBeInTheDocument();
      expect(screen.getByText("Retractors")).toBeInTheDocument();

      const scissorsLink = screen.getByRole("link", { name: /Scissors & Shears/i });
      expect(scissorsLink).toHaveAttribute("href", "/categories/scissors-shears");
    });
  });

  describe("<CategoryPage /> Component", () => {
    const category = getCategoryBySlug("forceps");

    it("renders category page with search placeholder and filtered instruments", () => {
      render(
        <CategoryPage
          category={category}
          search={defaultSearch}
          data={mockForcepsData}
        />
      );

      // Search input with category name
      expect(screen.getByPlaceholderText("Search within Forceps...")).toBeInTheDocument();

      // Instruments in grid
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("WR-102-140")).toBeInTheDocument();
      expect(screen.getByText(/Adson Tissue Forceps 120mm/i)).toBeInTheDocument();
      expect(screen.getByText(/Crile Hemostatic Forceps 140mm/i)).toBeInTheDocument();
    });

    it("renders Procurement Table when view='table'", () => {
      render(
        <CategoryPage
          category={category}
          search={{ ...defaultSearch, view: "table" }}
          data={mockForcepsData}
        />
      );

      expect(screen.getByText("SKU Code")).toBeInTheDocument();
      expect(screen.getByText("Instrument Specification")).toBeInTheDocument();
      expect(screen.getByText("Procurement Lane")).toBeInTheDocument();
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("WR-102-140")).toBeInTheDocument();
    });

    it("renders empty state with reset category filters button when items are empty", () => {
      const emptyData: CatalogSearchResult = {
        ...mockForcepsData,
        items: [],
        total_count: 0,
      };

      render(
        <CategoryPage
          category={category}
          search={defaultSearch}
          data={emptyData}
        />
      );

      expect(screen.getByText("No Forceps Instruments Found")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Reset Category Filters/i })).toBeInTheDocument();
    });

    it("renders loading skeletons when isLoading=true", () => {
      render(
        <CategoryPage
          category={category}
          search={defaultSearch}
          data={mockForcepsData}
          isLoading={true}
        />
      );

      expect(screen.getByRole("status", { name: /Loading catalog instruments/i })).toBeInTheDocument();
    });
  });
});
