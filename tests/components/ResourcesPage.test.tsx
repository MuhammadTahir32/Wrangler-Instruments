import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  ResourcesHub,
  ArticleLayout,
  getArticleBySlug,
} from "@/features/resources";
import { ResourcesPage } from "@/routes/_site/resources";
import { ResourceArticlePage } from "@/routes/_site/resources-article";

// Mock @tanstack/react-router with importOriginal
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    useParams: vi.fn(() => ({ slug: "care-sterilization-of-equipment" })),
  };
});

describe("Resources Hub & Clinical Articles Suite (P4-12)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<ResourcesHub /> Component", () => {
    it("renders category filters, search input, and article cards cleanly", () => {
      render(<ResourcesHub />);

      // Category filters exist
      expect(screen.getByRole("tab", { name: /all dossiers/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /clinical protocols & ifu/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /biomedical engineering/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /metallurgy & materials/i })).toBeInTheDocument();

      // Search input exists
      expect(
        screen.getByPlaceholderText(/search guides, astm standards, alloys/i)
      ).toBeInTheDocument();

      // Featured hero card exists
      expect(screen.getByText(/featured clinical protocol/i)).toBeInTheDocument();

      // Reference codes rendered
      expect(screen.getAllByText("REF-GUIDE-01").length).toBeGreaterThan(0);
      expect(screen.getByText("REF-GUIDE-02")).toBeInTheDocument();
      expect(screen.getByText("REF-GUIDE-03")).toBeInTheDocument();
    });

    it("filters articles dynamically when category tab is selected", () => {
      render(<ResourcesHub />);

      // Switch to Biomedical Engineering tab
      const bioTab = screen.getByRole("tab", { name: /biomedical engineering/i });
      fireEvent.click(bioTab);

      // Only biomedical engineering articles should show
      expect(screen.getByText(/how electrosurgery works/i)).toBeInTheDocument();
      expect(screen.queryByText(/classification of surgical instruments/i)).not.toBeInTheDocument();
    });

    it("filters articles by keyword query and handles empty state reset", () => {
      render(<ResourcesHub />);

      const searchInput = screen.getByPlaceholderText(/search guides, astm standards, alloys/i);

      // Search for Rockwell hardness
      fireEvent.change(searchInput, { target: { value: "Rockwell" } });
      expect(screen.getByText(/classification of surgical instruments/i)).toBeInTheDocument();
      expect(screen.queryByText(/how electrosurgery works/i)).not.toBeInTheDocument();

      // Search for non-existent keyword
      fireEvent.change(searchInput, { target: { value: "non-existent-alloy-xyz" } });
      expect(screen.getByText(/no technical dossiers match your query/i)).toBeInTheDocument();

      // Click Reset Filters
      const resetBtn = screen.getByRole("button", { name: /reset filters/i });
      fireEvent.click(resetBtn);

      // Restores all articles
      expect(screen.getAllByText(/care & sterilization protocol/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/how electrosurgery works/i)).toBeInTheDocument();
    });
  });

  describe("<ArticleLayout /> Component", () => {
    it("renders clinical guide with sticky TOC, callouts, tables, and related instruments", () => {
      const article = getArticleBySlug("care-sterilization-of-equipment")!;
      render(<ArticleLayout article={article} />);

      // Reading progress bar exists
      expect(screen.getByRole("progressbar", { name: /reading progress/i })).toBeInTheDocument();

      // Article header
      expect(
        screen.getByRole("heading", {
          name: /care & sterilization protocol for reusable surgical instruments/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getAllByText(/tariq mahmood/i).length).toBeGreaterThanOrEqual(1);

      // Sticky Table of Contents
      expect(screen.getByRole("navigation", { name: /table of contents/i })).toBeInTheDocument();
      expect(screen.getAllByText(/§01/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/point-of-use decontamination/i).length).toBeGreaterThanOrEqual(1);

      // Warning callout box
      expect(screen.getByText(/critical saline prohibition/i)).toBeInTheDocument();

      // Spec table
      expect(screen.getByText(/recommended reprocessing stage parameters/i)).toBeInTheDocument();
      expect(screen.getAllByText(/ultrasonic cavitation/i).length).toBeGreaterThanOrEqual(1);

      // Related instruments rail
      expect(screen.getByText(/metzenbaum dissecting scissors curved 145mm/i)).toBeInTheDocument();
      expect(screen.getByText(/schumacher biopsy forceps/i)).toBeInTheDocument();
      expect(screen.getByText(/mayo-hegar tungsten carbide needle holder/i)).toBeInTheDocument();
    });

    it("renders electrosurgical guide with Cantabra silver alloy callout and RF circuit table", () => {
      const article = getArticleBySlug("how-electrosurgery-works")!;
      render(<ArticleLayout article={article} />);

      expect(
        screen.getByRole("heading", {
          name: /how electrosurgery works: monopolar vs bipolar principles/i,
          level: 1,
        })
      ).toBeInTheDocument();

      // Comparison table
      expect(
        screen.getByText(/technical comparison: monopolar vs bipolar modalities/i)
      ).toBeInTheDocument();

      // Metallurgy callout
      expect(screen.getByText(/thermal dissipation ratio/i)).toBeInTheDocument();

      // Related electrosurgical products
      expect(screen.getByText(/jeweller bipolar forceps straight 110mm/i)).toBeInTheDocument();
    });

    it("renders classification guide with ASTM F899 alloy matrix and Rockwell hardness specs", () => {
      const article = getArticleBySlug("types-of-surgical-instruments")!;
      render(<ArticleLayout article={article} />);

      expect(
        screen.getByRole("heading", {
          name: /classification of surgical instruments: functional anatomy/i,
          level: 1,
        })
      ).toBeInTheDocument();

      // Alloy matrix table
      expect(screen.getByText(/astm f899 surgical steel alloy matrix/i)).toBeInTheDocument();
      expect(screen.getByText(/the gold ring standard/i)).toBeInTheDocument();
    });
  });

  describe("Page Routes (<ResourcesPage /> & <ResourceArticlePage />)", () => {
    it("renders <ResourcesPage /> with dark page header and resources hub", () => {
      render(<ResourcesPage />);

      expect(
        screen.getByRole("heading", {
          name: /surgical engineering whitepapers & ifu protocols/i,
        })
      ).toBeInTheDocument();
      expect(screen.getByText(/iso 13485:2016 compliant ifu/i)).toBeInTheDocument();
    });

    it("renders <ResourceArticlePage /> correctly and handles 404 for invalid slug", async () => {
      const { useParams } = await import("@tanstack/react-router");

      // Valid slug
      vi.mocked(useParams).mockReturnValue({ slug: "care-sterilization-of-equipment" });
      const { unmount } = render(<ResourceArticlePage />);
      expect(
        screen.getByRole("heading", {
          name: /care & sterilization protocol for reusable surgical instruments/i,
          level: 1,
        })
      ).toBeInTheDocument();
      unmount();

      // Invalid slug -> renders NotFoundComponent
      vi.mocked(useParams).mockReturnValue({ slug: "invalid-non-existent-article" });
      render(<ResourceArticlePage />);
      expect(screen.getByText(/this specimen does not exist/i)).toBeInTheDocument();
    });
  });
});
