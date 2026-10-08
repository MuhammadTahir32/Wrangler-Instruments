import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductsListingPage } from "@/features/catalog/ProductsListingPage";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";

// Mock TanStack Router
const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
  Link: ({
    children,
    to,
    search,
    className,
    "aria-label": ariaLabel,
    "aria-current": ariaCurrent,
  }: {
    children: React.ReactNode;
    to: string;
    search?: unknown;
    className?: string;
    "aria-label"?: string;
    "aria-current"?: string;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      data-search={JSON.stringify(search)}
      className={className}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
    </a>
  ),
}));

const mockSearchResult: CatalogSearchResult = {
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
      finish_type: "Satin Anti-Glare",
      category_id: "cat-forceps",
      category_name: "Forceps",
      category_slug: "forceps",
      specialty_name: "Plastic & General Surgery",
      primary_image_url: "/products/wr-101-120.webp",
      active_variants_count: 1,
      min_price_pkr: 1450,
      min_price_usd: 8.5,
    },
    {
      id: "prod-2",
      sku: "WR-204-145",
      slug: "metzenbaum-scissors-145mm-curved",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      status: "active",
      description: "Triple-forged dissecting scissors with curved blunt tips.",
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_ir",
      material_grade: "German AISI 420 Martensitic Steel",
      finish_type: "Satin Anti-Glare",
      category_id: "cat-scissors-shears",
      category_name: "Scissors & Shears",
      category_slug: "scissors-shears",
      specialty_name: "General & Thoracic",
      primary_image_url: "/products/wr-204-145.webp",
      active_variants_count: 1,
      min_price_pkr: null,
      min_price_usd: 14,
    },
  ],
  total_count: 42,
  page: 1,
  per_page: 24,
  total_pages: 2,
  facet_counts: {
    category: { forceps: 1, "scissors-shears": 1 },
    clinical_grade: { operating_room: 2 },
    reusable_or_single: { reusable: 2 },
    specialty: { "General Surgery": 2 },
  },
};

const defaultSearch: CatalogSearch = {
  sort: "relevance",
  view: "grid",
  page: 1,
  pageSize: 24,
};

describe("<ProductsListingPage /> Component Suite (P5-01)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders catalog header, breadcrumbs, and SKU count badge", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    expect(screen.getByText(/MASTER SURGICAL CATALOG · SIALKOT FACILITY/i)).toBeInTheDocument();
    expect(screen.getByText(/Clinical Surgical Instruments Master Index/i)).toBeInTheDocument();
    expect(screen.getByText(/42 SKUs/i)).toBeInTheDocument();
    expect(screen.getByText(/DIN EN ISO 7153-1/i)).toBeInTheDocument();
  });

  it("renders products in Visual Plate Grid mode by default", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    // Check SKU labels
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getByText("WR-204-145")).toBeInTheDocument();

    // Check product titles
    expect(screen.getByText(/Adson Tissue Forceps 120mm/i)).toBeInTheDocument();
    expect(screen.getByText(/Metzenbaum Dissecting Scissors 145mm/i)).toBeInTheDocument();

    // Check COD price tag for eligible item
    expect(screen.getByText(/PKR 1,450/i)).toBeInTheDocument();
    expect(screen.getByText(/COD In Stock/i)).toBeInTheDocument();

    // Check Wholesale RFQ tag for export item
    expect(screen.getByText(/Wholesale RFQ/i)).toBeInTheDocument();
  });

  it("renders Procurement Table mode when view='table'", () => {
    const tableSearch: CatalogSearch = { ...defaultSearch, view: "table" };
    render(<ProductsListingPage search={tableSearch} data={mockSearchResult} />);

    // Table headers
    expect(screen.getByText("SKU Code")).toBeInTheDocument();
    expect(screen.getByText("Instrument Specification")).toBeInTheDocument();
    expect(screen.getByText("Clinical Grade")).toBeInTheDocument();
    expect(screen.getByText("Procurement Lane")).toBeInTheDocument();

    // Table rows
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getAllByText("German AISI 420 Martensitic Steel")).toHaveLength(2);
  });

  it("allows searching and triggers navigate on submit", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    const searchInput = screen.getByPlaceholderText(/Search SKU, instrument name, or alloy.../i);
    fireEvent.change(searchInput, { target: { value: "Forceps" } });
    expect(searchInput).toHaveValue("Forceps");

    fireEvent.submit(searchInput.closest("form")!);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("allows changing sort and updates URL state", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    const sortSelect = screen.getByLabelText(/Sort:/i);
    fireEvent.change(sortSelect, { target: { value: "sku_asc" } });

    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("allows toggling view mode to table", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    const tableButton = screen.getByRole("button", { name: /Table mode/i });
    fireEvent.click(tableButton);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("renders pagination controls when total_pages > 1", () => {
    render(<ProductsListingPage search={defaultSearch} data={mockSearchResult} />);

    expect(screen.getByRole("navigation", { name: /Pagination Navigation/i })).toBeInTheDocument();
    expect(screen.getAllByText(/of/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText(/Next page/i)).toBeInTheDocument();
  });

  it("renders clean empty state with reset button when no instruments match", () => {
    const emptyResult: CatalogSearchResult = {
      ...mockSearchResult,
      items: [],
      total_count: 0,
      total_pages: 1,
    };

    render(
      <ProductsListingPage
        search={{ ...defaultSearch, q: "non-existent-instrument" }}
        data={emptyResult}
      />,
    );

    expect(screen.getByText(/No Instruments Matched Your Parameters/i)).toBeInTheDocument();
    expect(screen.getByText(/Reset All Filters/i)).toBeInTheDocument();
  });
});
