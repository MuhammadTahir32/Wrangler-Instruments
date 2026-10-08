import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import React from "react";
import {
  SearchCommandModal,
  getRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
  RECENT_SEARCHES_KEY,
} from "@/components/layout/SearchCommandModal";
import { SearchPage } from "@/features/catalog/SearchPage";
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
      is_quote_only: false,
      is_cod_eligible: true,
      moq: 5,
      pack_size: 1,
      primary_length_mm: 120,
      tip_profile: "1x2 Teeth",
      jaw_profile: "Straight",
      corrosion_resistance_hrs: 50,
      passivation_standard: "ASTM A967",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
    {
      id: "prod-2",
      sku: "WR-204-145",
      slug: "metzenbaum-dissecting-scissors-145mm-curved",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      status: "active",
      description: "Curved delicate dissecting scissors with tungsten carbide edge option.",
      clinical_grade: "operating_room",
      reusable_or_single: "reusable",
      mdr_class: "class_ir",
      material_grade: "German AISI 420 Martensitic Steel",
      finish_type: "Satin Anti-Glare",
      category_id: "cat-scissors",
      category_name: "Scissors",
      category_slug: "scissors",
      specialty_name: "Cardiovascular & General Surgery",
      primary_image_url: "/products/wr-204-145.webp",
      active_variants_count: 1,
      min_price_pkr: 2200,
      min_price_usd: 12.0,
      is_quote_only: false,
      is_cod_eligible: true,
      moq: 5,
      pack_size: 1,
      primary_length_mm: 145,
      tip_profile: "Blunt/Blunt",
      jaw_profile: "Curved",
      corrosion_resistance_hrs: 50,
      passivation_standard: "ASTM A967",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  ],
  total_count: 2,
  page: 1,
  per_page: 24,
  total_pages: 1,
  facet_counts: {
    category: { forceps: 1, scissors: 1 },
    clinical_grade: { operating_room: 2 },
    reusable_or_single: { reusable: 2 },
    specialty: { "Plastic & General Surgery": 1, "Cardiovascular & General Surgery": 1 },
    family: { Adson: 1, Metzenbaum: 1 },
    profile: { Straight: 1, Curved: 1 },
    tip: { "1x2 Teeth": 1, "Blunt/Blunt": 1 },
    material: { "German AISI 420 Martensitic Steel": 2 },
    regulatory: { "CE Mark": 2, "ISO 13485": 2 },
    channel: { cod: 2, rfq: 2 },
  },
};

const baseSearch: CatalogSearch = {
  sort: "relevance",
  view: "grid",
  page: 1,
  pageSize: 24,
};

describe("Search & Command Palette Suite (P5-05)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  describe("Recent Searches localStorage Helpers", () => {
    it("saves and retrieves recent search terms up to limit", () => {
      saveRecentSearch("forceps");
      saveRecentSearch("scissors");
      saveRecentSearch("retractor");

      const recent = getRecentSearches();
      expect(recent).toEqual(["retractor", "scissors", "forceps"]);
    });

    it("deduplicates case-insensitively and floats newest to top", () => {
      saveRecentSearch("Forceps");
      saveRecentSearch("SCISSORS");
      saveRecentSearch("forceps");

      const recent = getRecentSearches();
      expect(recent).toEqual(["forceps", "SCISSORS"]);
    });

    it("clears all recent searches", () => {
      saveRecentSearch("titanium");
      expect(getRecentSearches().length).toBe(1);
      clearRecentSearches();
      expect(getRecentSearches().length).toBe(0);
    });
  });

  describe("<SearchCommandModal />", () => {
    it("renders nothing when isOpen is false", () => {
      const { container } = render(
        <SearchCommandModal isOpen={false} onClose={vi.fn()} />
      );
      expect(container.firstChild).toBeNull();
    });

    it("renders search input, popular tags, and quick corridors when open with empty query", () => {
      render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

      expect(
        screen.getByPlaceholderText(/Search 28 specialties, instruments, SKUs/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Popular Surgical Tags/i)).toBeInTheDocument();
      expect(screen.getByText(/#Titanium Forceps/i)).toBeInTheDocument();
      expect(screen.getByText(/Suggested Clinical Specialties/i)).toBeInTheDocument();
    });

    it("displays stored recent searches and clears them on click", () => {
      window.localStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(["Adson Forceps", "Micro Needle"])
      );

      render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

      expect(screen.getByText("Recent Searches")).toBeInTheDocument();
      expect(screen.getByText("Adson Forceps")).toBeInTheDocument();
      expect(screen.getByText("Micro Needle")).toBeInTheDocument();

      const clearBtn = screen.getByRole("button", { name: /Clear recent searches/i });
      fireEvent.click(clearBtn);

      expect(screen.queryByText("Adson Forceps")).not.toBeInTheDocument();
      expect(getRecentSearches()).toEqual([]);
    });

    it("applies popular tag into search input when clicked", async () => {
      render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

      const popularTag = screen.getByText(/#Titanium Forceps/i);
      fireEvent.click(popularTag);

      const input = screen.getByPlaceholderText<HTMLInputElement>(
        /Search 28 specialties, instruments, SKUs/i
      );
      expect(input.value).toBe("Titanium Forceps");
    });

    it("filters results with debounced query and displays catalog view-all action", async () => {
      render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

      const input = screen.getByPlaceholderText(
        /Search 28 specialties, instruments, SKUs/i
      );

      act(() => {
        fireEvent.change(input, { target: { value: "forceps" } });
      });

      // Wait for debounce (150ms)
      await waitFor(
        () => {
          expect(
            screen.getByText(/View all matching instruments for "forceps"/i)
          ).toBeInTheDocument();
        },
        { timeout: 500 }
      );
    });

    it("calls onClose when Escape key is pressed", () => {
      const handleClose = vi.fn();
      render(<SearchCommandModal isOpen={true} onClose={handleClose} />);

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("<SearchPage />", () => {
    it("renders search hero, query indicator, and item cards", () => {
      render(
        <SearchPage
          search={{ ...baseSearch, q: "Forceps" }}
          data={mockSearchResult}
        />
      );

      expect(screen.getByText(/Results for “Forceps”/i)).toBeInTheDocument();
      expect(screen.getByText(/Matched Instruments/i)).toBeInTheDocument();
      expect(screen.getByText(/2 SKUs/i)).toBeInTheDocument();
      expect(
        screen.getByText("Adson Tissue Forceps 120mm (1x2 Teeth)")
      ).toBeInTheDocument();
    });

    it("renders empty state with clinical specialties when no query and 0 items", () => {
      const emptyResult: CatalogSearchResult = {
        ...mockSearchResult,
        items: [],
        total_count: 0,
        total_pages: 0,
      };

      render(<SearchPage search={baseSearch} data={emptyResult} />);

      expect(
        screen.getByText(/Explore Surgical Specialties & Categories/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Surgical Forceps/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Needle Holders/i).length).toBeGreaterThan(0);
    });

    it("renders no-match state with quote button when query has no items", () => {
      const emptyResult: CatalogSearchResult = {
        ...mockSearchResult,
        items: [],
        total_count: 0,
        total_pages: 0,
      };

      render(
        <SearchPage
          search={{ ...baseSearch, q: "NonExistentItem999" }}
          data={emptyResult}
        />
      );

      expect(
        screen.getByText(/No Instruments Matched “NonExistentItem999”/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Request Custom Forged Quote for “NonExistentItem999”/i)
      ).toBeInTheDocument();
    });

    it("submits search form and updates query", () => {
      render(<SearchPage search={baseSearch} data={mockSearchResult} />);

      const searchInput = screen.getByLabelText(/Search surgical instruments/i);
      fireEvent.change(searchInput, { target: { value: "scissors" } });

      const searchBtn = screen.getByRole("button", { name: "Search" });
      fireEvent.click(searchBtn);

      expect(mockNavigate).toHaveBeenCalledWith({
        search: expect.any(Function),
      });
    });

    it("toggles to table mode when view switch is clicked", () => {
      render(<SearchPage search={baseSearch} data={mockSearchResult} />);

      const tableBtn = screen.getByLabelText("Table mode");
      fireEvent.click(tableBtn);

      expect(mockNavigate).toHaveBeenCalledWith({
        search: expect.any(Function),
      });
    });

    it("renders ProcurementTable when search.view is 'table'", () => {
      render(
        <SearchPage
          search={{ ...baseSearch, view: "table" }}
          data={mockSearchResult}
        />
      );

      expect(screen.getByText("Comfortable")).toBeInTheDocument();
      expect(screen.getByText("High Density")).toBeInTheDocument();
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    });

    it("renders error state when error is provided", () => {
      render(
        <SearchPage
          search={baseSearch}
          data={mockSearchResult}
          error="Failed to load search index"
        />
      );

      expect(
        screen.getByText(/Failed to load search index/i)
      ).toBeInTheDocument();
    });
  });
});
