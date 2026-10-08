import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductGrid } from "@/features/catalog/ProductGrid";
import { ProcurementTable } from "@/features/catalog/ProcurementTable";
import { GridSkeleton, TableSkeleton } from "@/features/catalog/CatalogSkeletons";
import { CatalogError } from "@/features/catalog/CatalogError";
import { ProductsListingPage } from "@/features/catalog/ProductsListingPage";
import type { CatalogProductView, CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";

// Mock TanStack Router
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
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

const mockItems: CatalogProductView[] = [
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
    finish: "satin_anti_glare",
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
    sku: "WR-204-145",
    slug: "metzenbaum-scissors-145mm-curved",
    name: "Metzenbaum Dissecting Scissors 145mm Curved",
    status: "active",
    description: "Curved dissecting blades with precision razor-honed edges.",
    clinical_grade: "operating_room",
    reusable_or_single: "reusable",
    mdr_class: "class_ir",
    material_grade: "German AISI 420 Martensitic Steel",
    finish: "mirror_polish",
    length_mm: 145,
    category_id: "cat-scissors",
    category_name: "Scissors",
    category_slug: "scissors",
    specialty_name: "Cardiovascular & Thoracic",
    primary_image_url: "/products/wr-204-145.webp",
    active_variants_count: 1,
    min_price_pkr: null,
    min_price_usd: null,
    wholesale_moq: 10,
    is_cod_eligible: false,
  },
];

const mockSearchResult: CatalogSearchResult = {
  items: mockItems,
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

describe("Grid & Table Views Component Suite (P5-03)", () => {
  describe("ProductGrid Specimen Cards", () => {
    it("renders calibrated DIN 4:5 cards with dimension ruler and grade tags", () => {
      render(<ProductGrid items={mockItems} />);

      // SKU and titles
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("WR-204-145")).toBeInTheDocument();

      // Calibrated DIN dimension rulers
      expect(screen.getByText(/120 mm \(4.7 in\)/i)).toBeInTheDocument();
      expect(screen.getByText(/145 mm \(5.7 in\)/i)).toBeInTheDocument();

      // Clinical grade badge
      expect(screen.getAllByText("Val OR Grade")).toHaveLength(2);

      // MDR Class Ir pill
      expect(screen.getAllByText("MDR Class Ir")).toHaveLength(2);
    });

    it("increments and decrements quantity and triggers onAddToCart", () => {
      const handleAddToCart = vi.fn();
      render(<ProductGrid items={mockItems} onAddToCart={handleAddToCart} />);

      // COD item starts at qty 1
      const addCodBtn = screen.getByRole("button", { name: /Add Adson Tissue Forceps 120mm \(1x2 Teeth\) to order/i });
      expect(addCodBtn).toHaveTextContent("Add (1)");

      // Increment qty
      const incBtns = screen.getAllByRole("button", { name: /Increase quantity/i });
      fireEvent.click(incBtns[0]);
      expect(addCodBtn).toHaveTextContent("Add (2)");

      // Decrement qty
      const decBtns = screen.getAllByRole("button", { name: /Decrease quantity/i });
      fireEvent.click(decBtns[0]);
      expect(addCodBtn).toHaveTextContent("Add (1)");

      // Cannot decrement below 1 for COD
      fireEvent.click(decBtns[0]);
      expect(addCodBtn).toHaveTextContent("Add (1)");

      // Click Add
      fireEvent.click(addCodBtn);
      expect(handleAddToCart).toHaveBeenCalledWith(mockItems[0], 1);
    });

    it("honors wholesale export MOQ minimum of 10 for export items", () => {
      const handleAddToCart = vi.fn();
      render(<ProductGrid items={mockItems} onAddToCart={handleAddToCart} />);

      // Export item starts at qty 10
      const addExportBtn = screen.getByRole("button", { name: /Add Metzenbaum Dissecting Scissors 145mm Curved to quote dossier/i });
      expect(addExportBtn).toHaveTextContent("+ RFQ (10)");

      // Attempt to decrement below 10
      const decBtns = screen.getAllByRole("button", { name: /Decrease quantity/i });
      fireEvent.click(decBtns[1]); // Decrement second item
      expect(addExportBtn).toHaveTextContent("+ RFQ (10)");

      // Increment to 11
      const incBtns = screen.getAllByRole("button", { name: /Increase quantity/i });
      fireEvent.click(incBtns[1]);
      expect(addExportBtn).toHaveTextContent("+ RFQ (11)");

      fireEvent.click(addExportBtn);
      expect(handleAddToCart).toHaveBeenCalledWith(mockItems[1], 11);
    });
  });

  describe("ProcurementTable High-Density Table", () => {
    it("renders table with SKU Code, specification, and metallurgy", () => {
      render(<ProcurementTable items={mockItems} />);

      expect(screen.getByText("SKU Code")).toBeInTheDocument();
      expect(screen.getByText("Instrument Specification")).toBeInTheDocument();
      expect(screen.getByText("Clinical Grade")).toBeInTheDocument();
      expect(screen.getByText("Procurement Lane")).toBeInTheDocument();

      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    });

    it("handles row checkbox selection and shows sticky bulk action bar", () => {
      const handleAddBulk = vi.fn();
      render(<ProcurementTable items={mockItems} onAddBulkToCart={handleAddBulk} />);

      // Initially no bulk action bar
      expect(screen.queryByTestId("bulk-action-bar")).not.toBeInTheDocument();

      // Select first row
      const firstRowCheckbox = screen.getByLabelText(/Select Adson Tissue Forceps 120mm \(1x2 Teeth\)/i);
      fireEvent.click(firstRowCheckbox);

      // Bulk action bar appears
      const bulkBar = screen.getByTestId("bulk-action-bar");
      expect(bulkBar).toBeInTheDocument();
      expect(screen.getByText(/1 instrument selected/i)).toBeInTheDocument();

      // Submit bulk action
      const bulkBtn = screen.getByRole("button", { name: /Add Selected to Quote Dossier/i });
      fireEvent.click(bulkBtn);

      expect(handleAddBulk).toHaveBeenCalledTimes(1);
      expect(handleAddBulk).toHaveBeenCalledWith([
        { item: mockItems[0], quantity: 1 },
      ]);
    });

    it("handles select all checkbox and deselect all action", () => {
      render(<ProcurementTable items={mockItems} />);

      const selectAllCheckbox = screen.getByLabelText(/Select all instruments in table/i);
      fireEvent.click(selectAllCheckbox);

      // Both items selected
      expect(screen.getByText(/2 instruments selected/i)).toBeInTheDocument();

      // Deselect all button in bar
      const deselectBtn = screen.getByRole("button", { name: /Deselect All/i });
      fireEvent.click(deselectBtn);

      // Bulk action bar disappears
      expect(screen.queryByTestId("bulk-action-bar")).not.toBeInTheDocument();
    });

    it("opens specimen zoom modal on thumbnail click and closes on dismiss", () => {
      render(<ProcurementTable items={mockItems} />);

      // Click first plate thumbnail
      const thumb = screen.getByAltText("Adson Tissue Forceps 120mm (1x2 Teeth)");
      fireEvent.click(thumb);

      // Modal dialog opens
      const modal = screen.getByRole("dialog");
      expect(modal).toBeInTheDocument();
      expect(screen.getByText(/Calibrated 4:5 Specimen Plate/i)).toBeInTheDocument();

      // Close modal
      const closeBtn = screen.getByLabelText(/Close zoom preview/i);
      fireEvent.click(closeBtn);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("switches density when toggle buttons are clicked", () => {
      const handleDensityChange = vi.fn();
      render(
        <ProcurementTable
          items={mockItems}
          density="comfortable"
          onDensityChange={handleDensityChange}
        />
      );

      const highDensityBtn = screen.getByRole("button", { name: /High Density/i });
      fireEvent.click(highDensityBtn);
      expect(handleDensityChange).toHaveBeenCalledWith("compact");
    });
  });

  describe("Catalog Skeletons and Error State", () => {
    it("renders GridSkeleton with pulse cards", () => {
      render(<GridSkeleton count={4} />);
      const skeleton = screen.getByRole("status", { name: /Loading catalog instruments/i });
      expect(skeleton).toBeInTheDocument();
      expect(skeleton.children).toHaveLength(4);
    });

    it("renders TableSkeleton with specified rows", () => {
      render(<TableSkeleton rows={5} density="compact" />);
      const skeleton = screen.getByRole("status", { name: /Loading procurement data/i });
      expect(skeleton).toBeInTheDocument();
    });

    it("renders CatalogError and handles retry and reset", () => {
      const handleRetry = vi.fn();
      const handleReset = vi.fn();

      render(
        <CatalogError
          message="Custom network connection failed"
          onRetry={handleRetry}
          onReset={handleReset}
        />
      );

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Custom network connection failed")).toBeInTheDocument();

      const retryBtn = screen.getByRole("button", { name: /Retry Request/i });
      fireEvent.click(retryBtn);
      expect(handleRetry).toHaveBeenCalledTimes(1);

      const resetBtn = screen.getByRole("button", { name: /Reset All Parameters/i });
      fireEvent.click(resetBtn);
      expect(handleReset).toHaveBeenCalledTimes(1);
    });
  });

  describe("ProductsListingPage View Integration", () => {
    it("renders TableSkeleton when isLoading=true and view='table'", () => {
      render(
        <ProductsListingPage
          search={{ ...defaultSearch, view: "table" }}
          data={mockSearchResult}
          isLoading={true}
        />
      );

      expect(screen.getByRole("status", { name: /Loading procurement data/i })).toBeInTheDocument();
    });

    it("renders CatalogError when error prop is passed", () => {
      render(
        <ProductsListingPage
          search={defaultSearch}
          data={mockSearchResult}
          error="Failed to connect to database"
        />
      );

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Failed to connect to database")).toBeInTheDocument();
    });
  });
});
