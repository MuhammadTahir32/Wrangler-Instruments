import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FacetRail } from "@/features/catalog/FacetRail";
import { FilterChips } from "@/features/catalog/FilterChips";
import { MobileFilterDrawer } from "@/features/catalog/MobileFilterDrawer";
import type { CatalogSearchResult } from "@/types/database";
import type { CatalogSearch } from "@/lib/search-params";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
}));

const mockFacetCounts: CatalogSearchResult["facet_counts"] = {
  category: { forceps: 14, "scissors-shears": 10, "needle-holders": 8 },
  clinical_grade: { operating_room: 20, ward_clinic: 12 },
  reusable_or_single: { reusable: 30, single_use: 2 },
  specialty: { "General Surgery": 18, Plastic: 8 },
  family: { Adson: 5, Metzenbaum: 6 },
  profile: { Straight: 16, Curved: 12 },
  tip: { "1x2 Teeth": 8, Blunt: 10 },
  material: { "German Stainless Steel (AISI 420/440)": 24 },
  regulatory: { "CE Mark": 28, "ISO 13485": 30 },
  channel: { cod: 12, rfq: 20 },
};

const baseSearch: CatalogSearch = {
  sort: "relevance",
  view: "grid",
  page: 1,
  pageSize: 24,
};

describe("Facet Rail, Chips, and Mobile Drawer Suite (P5-02)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<FacetRail /> Component", () => {
    it("renders sidebar header, categories, and count badges", () => {
      render(
        <FacetRail
          search={baseSearch}
          facetCounts={mockFacetCounts}
          totalCount={32}
        />,
      );

      expect(screen.getByRole("complementary", { name: /Product Catalog Filter Rail/i })).toBeInTheDocument();
      expect(screen.getByText(/Filters \(32\)/i)).toBeInTheDocument();
      expect(screen.getByText(/01 \/ Surgical Category/i)).toBeInTheDocument();
      expect(screen.getByText("Forceps")).toBeInTheDocument();
      expect(screen.getByText("14")).toBeInTheDocument();
    });

    it("toggles accordion sections on click", () => {
      render(
        <FacetRail
          search={baseSearch}
          facetCounts={mockFacetCounts}
          totalCount={32}
        />,
      );

      const gradeAccordionBtn = screen.getByRole("button", { name: /08 \/ Clinical Grade/i });
      expect(gradeAccordionBtn).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(gradeAccordionBtn);
      expect(gradeAccordionBtn).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByText(/Operating Room \(OR Grade\)/i)).toBeInTheDocument();
    });

    it("triggers navigation when selecting a category filter", () => {
      render(
        <FacetRail
          search={baseSearch}
          facetCounts={mockFacetCounts}
          totalCount={32}
        />,
      );

      const forcepsBtn = screen.getByRole("button", { name: /Forceps/i });
      fireEvent.click(forcepsBtn);

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it("handles length bracket selection", () => {
      render(
        <FacetRail
          search={baseSearch}
          facetCounts={mockFacetCounts}
          totalCount={32}
        />,
      );

      const lengthAccordionBtn = screen.getByRole("button", { name: /04 \/ Instrument Length/i });
      fireEvent.click(lengthAccordionBtn);

      const bracketBtn = screen.getByRole("button", { name: /< 130 mm/i });
      fireEvent.click(bracketBtn);

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it("resets all filters when clicking Reset in the sidebar header", () => {
      render(
        <FacetRail
          search={{ ...baseSearch, category: "forceps", channel: "cod" }}
          facetCounts={mockFacetCounts}
          totalCount={12}
        />,
      );

      const resetBtn = screen.getByRole("button", { name: /Reset/i });
      fireEvent.click(resetBtn);

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });
  });

  describe("<FilterChips /> Component", () => {
    it("renders nothing when no filters are active", () => {
      const { container } = render(<FilterChips search={baseSearch} totalCount={32} />);
      expect(container.firstChild).toBeNull();
    });

    it("renders chips for active search query, category, and procurement channel", () => {
      const activeSearch: CatalogSearch = {
        ...baseSearch,
        q: "Adson",
        category: "forceps",
        channel: "cod",
      };

      render(<FilterChips search={activeSearch} totalCount={12} />);

      expect(screen.getByText(/Active Filters \(3\):/i)).toBeInTheDocument();
      expect(screen.getByText('"Adson"')).toBeInTheDocument();
      expect(screen.getByText("Forceps")).toBeInTheDocument();
      expect(screen.getByText("COD Domestic (PKR)")).toBeInTheDocument();
    });

    it("removes a specific filter when clicking the chip dismiss button", () => {
      const activeSearch: CatalogSearch = {
        ...baseSearch,
        category: "forceps",
      };

      render(<FilterChips search={activeSearch} totalCount={14} />);

      const removeBtn = screen.getByRole("button", { name: /Remove Category filter Forceps/i });
      fireEvent.click(removeBtn);

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it("clears all active filters when clicking Clear All", () => {
      const activeSearch: CatalogSearch = {
        ...baseSearch,
        category: "forceps",
        grade: "operating_room",
      };

      render(<FilterChips search={activeSearch} totalCount={8} />);

      const clearAllBtn = screen.getByRole("button", { name: /Clear All/i });
      fireEvent.click(clearAllBtn);

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });
  });

  describe("<MobileFilterDrawer /> Component", () => {
    it("renders mobile trigger button with active count badge", () => {
      const activeSearch: CatalogSearch = {
        ...baseSearch,
        category: "forceps",
        channel: "cod",
      };

      render(
        <MobileFilterDrawer
          search={activeSearch}
          facetCounts={mockFacetCounts}
          totalCount={12}
        />,
      );

      const triggerBtn = screen.getByRole("button", { name: /Open filters drawer/i });
      expect(triggerBtn).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
    });

    it("opens accessible bottom sheet dialog when mobile trigger is tapped", () => {
      render(
        <MobileFilterDrawer
          search={baseSearch}
          facetCounts={mockFacetCounts}
          totalCount={32}
        />,
      );

      const triggerBtn = screen.getByRole("button", { name: /Open filters drawer/i });
      fireEvent.click(triggerBtn);

      const dialog = screen.getByRole("dialog", { name: /Filter Surgical Instruments/i });
      expect(dialog).toBeInTheDocument();
      expect(dialog).toHaveAttribute("aria-modal", "true");

      // Verify header and close button
      expect(screen.getByText(/Filter Catalog/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Show 32 Instruments/i })).toBeInTheDocument();

      // Dismiss dialog
      const closeBtn = screen.getByRole("button", { name: /Close filters/i });
      fireEvent.click(closeBtn);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
