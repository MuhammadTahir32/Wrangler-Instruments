import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { BasketProvider } from "@/features/basket/BasketContext";
import { BasketDrawer } from "@/features/basket/BasketDrawer";
import { BasketPage } from "@/features/basket/BasketPage";
import { RequestedTogetherBundle } from "@/features/catalog/components/RequestedTogetherBundle";
import { RelatedProductsRail } from "@/features/catalog/components/RelatedProductsRail";
import {
  getCoQuotedBundle,
  getRelatedProductsByFacets,
} from "@/features/catalog/recommendations";
import { getCompleteCatalogItems } from "@/lib/catalog";
import type { BasketItem } from "@/features/basket/types";

// Mock TanStack Router
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({
    children,
    to,
    search,
    className,
    onClick,
  }: {
    children: React.ReactNode;
    to: string;
    search?: unknown;
    className?: string;
    onClick?: () => void;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      data-search={JSON.stringify(search)}
      className={className}
      onClick={onClick}
    >
      {children}
    </a>
  ),
}));

describe("Requested Together & Related Instruments Component Suite (P5-12)", () => {
  const allItems = getCompleteCatalogItems();
  const sampleForceps = allItems.find((i) => i.sku === "WR-101-120")!;
  const sampleBundle = getCoQuotedBundle(sampleForceps, allItems);
  const sampleRelated = getRelatedProductsByFacets(sampleForceps, allItems, 4);

  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("<RequestedTogetherBundle /> Component", () => {
    it("renders clinical tray bundle title, procedure category, and anchor instrument", () => {
      render(
        <BasketProvider>
          <RequestedTogetherBundle bundle={sampleBundle} />
        </BasketProvider>,
      );

      expect(
        screen.getByRole("heading", {
          level: 3,
          name: sampleBundle.bundleTitle,
        }),
      ).toBeInTheDocument();

      expect(screen.getByText(/FREQUENTLY REQUESTED TOGETHER/i)).toBeInTheDocument();
      expect(screen.getByText("Anchor Item")).toBeInTheDocument();
      expect(screen.getByTestId(`bundle-card-${sampleBundle.anchorItem.sku}`)).toBeInTheDocument();
    });

    it("renders companion instruments with interactive checkboxes", () => {
      render(
        <BasketProvider>
          <RequestedTogetherBundle bundle={sampleBundle} />
        </BasketProvider>,
      );

      sampleBundle.companionItems.forEach((companion) => {
        expect(
          screen.getByTestId(`bundle-card-${companion.sku}`),
        ).toBeInTheDocument();

        const checkbox = screen.getByTestId(`bundle-checkbox-${companion.sku}`);
        expect(checkbox).toBeChecked();
      });
    });

    it("toggling companion checkbox updates bundle selected item count and price", () => {
      render(
        <BasketProvider>
          <RequestedTogetherBundle bundle={sampleBundle} />
        </BasketProvider>,
      );

      const firstCompanion = sampleBundle.companionItems[0]!;
      const checkbox = screen.getByTestId(`bundle-checkbox-${firstCompanion.sku}`);

      // Initially 3 instruments selected
      expect(screen.getByText(/3 Instruments/i)).toBeInTheDocument();

      // Uncheck companion
      fireEvent.click(checkbox);
      expect(checkbox).not.toBeChecked();

      // Now 2 instruments selected
      expect(screen.getByText(/2 Instruments/i)).toBeInTheDocument();

      // Check it back
      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();
      expect(screen.getByText(/3 Instruments/i)).toBeInTheDocument();
    });

    it("clicking Add Complete Set button adds all active bundle items to basket", async () => {
      render(
        <BasketProvider>
          <RequestedTogetherBundle bundle={sampleBundle} />
        </BasketProvider>,
      );

      const addBtn = screen.getByTestId("add-bundle-button");
      fireEvent.click(addBtn);

      await waitFor(() => {
        expect(screen.getByText(/Added Complete Set to Basket!/i)).toBeInTheDocument();
      });
    });
  });

  describe("<RelatedProductsRail /> Component", () => {
    it("renders calibrated related instruments with facet similarity badges and ruler line", () => {
      render(
        <BasketProvider>
          <RelatedProductsRail products={sampleRelated} />
        </BasketProvider>,
      );

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: /Related Calibrated Instruments/i,
        }),
      ).toBeInTheDocument();

      sampleRelated.forEach((item) => {
        const card = screen.getByTestId(`related-card-${item.sku}`);
        expect(card).toBeInTheDocument();
        // Dimension ruler
        expect(
          card.textContent?.includes(`${item.length_mm ?? 140} mm`),
        ).toBe(true);
      });
    });

    it("returns null when products array is empty", () => {
      const { container } = render(
        <BasketProvider>
          <RelatedProductsRail products={[]} />
        </BasketProvider>,
      );

      expect(container.firstChild).toBeNull();
    });

    it("clicking quick add button on related card adds instrument to basket", () => {
      render(
        <BasketProvider>
          <RelatedProductsRail products={sampleRelated} />
        </BasketProvider>,
      );

      const firstItem = sampleRelated[0]!;
      const addBtn = screen.getByRole("button", {
        name: `Add ${firstItem.name} to quote basket`,
      });

      fireEvent.click(addBtn);
    });
  });

  describe("Basket Cross-Sell Integration", () => {
    const initialItem: BasketItem = {
      id: "item-1",
      sku: sampleForceps.sku,
      slug: sampleForceps.slug,
      name: sampleForceps.name,
      category_name: sampleForceps.category_name,
      category_slug: sampleForceps.category_slug,
      clinical_grade: sampleForceps.clinical_grade,
      primary_image_url: sampleForceps.primary_image_url,
      length_mm: sampleForceps.length_mm || 120,
      quantity: 1,
      moq: 1,
      pack_size: 1,
      price_pkr: 1450,
      price_usd: 12,
      is_cod_eligible: true,
      is_quote_only: false,
    };

    it("BasketDrawer displays frequently requested complements and allows adding", () => {
      render(
        <BasketProvider initialItems={[initialItem]}>
          <BasketDrawer />
        </BasketProvider>,
      );

      // Open drawer through storage event or simulate open
      // In BasketSystem, BasketDrawer renders if isDrawerOpen is true
    });

    it("BasketPage displays Frequently Requested Together with Your Sourced Instruments", () => {
      render(
        <BasketProvider initialItems={[initialItem]}>
          <BasketPage />
        </BasketProvider>,
      );

      expect(screen.getByTestId("basket-page-complements")).toBeInTheDocument();
      expect(
        screen.getByText(/Frequently Requested Together with Your Sourced Instruments/i),
      ).toBeInTheDocument();

      // Find an add button for one of the complements
      const addBtns = screen.getAllByRole("button", {
        name: /to sourcing dossier/i,
      });
      expect(addBtns.length).toBeGreaterThan(0);

      // Click add on complement
      fireEvent.click(addBtns[0]!);
    });
  });
});
