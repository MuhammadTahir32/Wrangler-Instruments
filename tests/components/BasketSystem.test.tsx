import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { BasketProvider, useBasket } from "@/features/basket/BasketContext";
import { BasketDrawer } from "@/features/basket/BasketDrawer";
import { BasketPage } from "@/features/basket/BasketPage";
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

const mockItem1: BasketItem = {
  id: "item-1",
  sku: "WR-101-120",
  slug: "adson-tissue-forceps-120mm-1x2",
  name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
  category_name: "Forceps",
  category_slug: "forceps",
  clinical_grade: "operating_room",
  primary_image_url: "/products/wr-101-120.webp",
  length_mm: 120,
  quantity: 5,
  moq: 5,
  pack_size: 1,
  price_pkr: 1450,
  price_usd: 8.5,
  is_cod_eligible: true,
  is_quote_only: false,
};

const mockItem2: BasketItem = {
  id: "item-2",
  sku: "WR-204-145",
  slug: "metzenbaum-scissors-145mm-curved",
  name: "Metzenbaum Dissecting Scissors 145mm Curved",
  category_name: "Scissors",
  category_slug: "scissors",
  clinical_grade: "operating_room",
  primary_image_url: "/products/wr-204-145.webp",
  length_mm: 145,
  quantity: 10,
  moq: 10,
  pack_size: 5,
  price_pkr: null,
  price_usd: null,
  is_cod_eligible: false,
  is_quote_only: true,
};

function TestConsumer(): React.JSX.Element {
  const { summary, openDrawer, addItem, clearBasket } = useBasket();
  return (
    <div>
      <span data-testid="test-units">{summary.totalUnits}</span>
      <span data-testid="test-lane">{summary.laneEligibility}</span>
      <button type="button" onClick={openDrawer} data-testid="open-drawer-btn">
        Open
      </button>
      <button
        type="button"
        onClick={() => addItem(mockItem1, false)}
        data-testid="add-item-btn"
      >
        Add Item
      </button>
      <button type="button" onClick={clearBasket} data-testid="clear-basket-btn">
        Clear
      </button>
    </div>
  );
}

describe("Basket Component & Context Suite (P5-07)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("<BasketProvider /> and useBasket hook", () => {
    it("renders consumer and provides reactive basket summary", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
        </BasketProvider>,
      );

      expect(screen.getByTestId("test-units")).toHaveTextContent("5");
      expect(screen.getByTestId("test-lane")).toHaveTextContent("cod_eligible");
    });

    it("allows adding items dynamically and updating totals", () => {
      render(
        <BasketProvider initialItems={[]}>
          <TestConsumer />
        </BasketProvider>,
      );

      expect(screen.getByTestId("test-units")).toHaveTextContent("0");

      fireEvent.click(screen.getByTestId("add-item-btn"));
      expect(screen.getByTestId("test-units")).toHaveTextContent("5");
    });

    it("allows clearing all items dynamically", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
        </BasketProvider>,
      );

      expect(screen.getByTestId("test-units")).toHaveTextContent("5");

      fireEvent.click(screen.getByTestId("clear-basket-btn"));
      expect(screen.getByTestId("test-units")).toHaveTextContent("0");
    });
  });

  describe("<BasketDrawer /> Slide-Over Drawer", () => {
    it("renders nothing when closed", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <BasketDrawer />
        </BasketProvider>,
      );

      expect(screen.queryByLabelText("Procurement Basket Dossier")).not.toBeInTheDocument();
    });

    it("opens when openDrawer is triggered and displays items and stepper", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
          <BasketDrawer />
        </BasketProvider>,
      );

      // Open drawer
      fireEvent.click(screen.getByTestId("open-drawer-btn"));

      expect(screen.getByLabelText("Procurement Basket Dossier")).toBeInTheDocument();
      expect(screen.getByText("WR-101-120")).toBeInTheDocument();
      expect(screen.getByText("Adson Tissue Forceps 120mm (1x2 Teeth)")).toBeInTheDocument();
      expect(screen.getByTestId("quantity-WR-101-120")).toHaveTextContent("5");
    });

    it("increases and decreases item quantity via stepper", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
          <BasketDrawer />
        </BasketProvider>,
      );

      fireEvent.click(screen.getByTestId("open-drawer-btn"));

      const increaseBtn = screen.getByRole("button", { name: /Increase quantity/i });
      fireEvent.click(increaseBtn);

      expect(screen.getByTestId("quantity-WR-101-120")).toHaveTextContent("6");

      const decreaseBtn = screen.getByRole("button", { name: /Decrease quantity/i });
      fireEvent.click(decreaseBtn);

      expect(screen.getByTestId("quantity-WR-101-120")).toHaveTextContent("5");
    });

    it("removes item when delete icon is clicked", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
          <BasketDrawer />
        </BasketProvider>,
      );

      fireEvent.click(screen.getByTestId("open-drawer-btn"));
      expect(screen.getByTestId("basket-item-WR-101-120")).toBeInTheDocument();

      const deleteBtn = screen.getByRole("button", {
        name: /Remove Adson Tissue Forceps 120mm \(1x2 Teeth\) from basket/i,
      });
      fireEvent.click(deleteBtn);

      expect(screen.queryByTestId("basket-item-WR-101-120")).not.toBeInTheDocument();
      expect(screen.getByText("Your Dossier is Empty")).toBeInTheDocument();
    });

    it("closes drawer on Escape key press", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
          <BasketDrawer />
        </BasketProvider>,
      );

      fireEvent.click(screen.getByTestId("open-drawer-btn"));
      expect(screen.getByLabelText("Procurement Basket Dossier")).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByLabelText("Procurement Basket Dossier")).not.toBeInTheDocument();
    });

    it("closes drawer when backdrop is clicked", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <TestConsumer />
          <BasketDrawer />
        </BasketProvider>,
      );

      fireEvent.click(screen.getByTestId("open-drawer-btn"));
      const backdrop = screen.getByTestId("basket-drawer-backdrop");

      fireEvent.click(backdrop);
      expect(screen.queryByLabelText("Procurement Basket Dossier")).not.toBeInTheDocument();
    });
  });

  describe("<BasketPage /> Dedicated Review Page", () => {
    it("renders empty state with call to action when basket is empty", () => {
      render(
        <BasketProvider initialItems={[]}>
          <BasketPage />
        </BasketProvider>,
      );

      expect(screen.getByText("Your Procurement Basket is Empty")).toBeInTheDocument();
      expect(screen.getByText("Browse Full Instrument Index")).toBeInTheDocument();
    });

    it("renders full specification table and commercial summary for items", () => {
      render(
        <BasketProvider initialItems={[mockItem1, mockItem2]}>
          <BasketPage />
        </BasketProvider>,
      );

      expect(
        screen.getByText("Procurement Basket & Specification Dossier"),
      ).toBeInTheDocument();
      expect(screen.getByTestId("basket-table-row-WR-101-120")).toBeInTheDocument();
      expect(screen.getByTestId("basket-table-row-WR-204-145")).toBeInTheDocument();

      // Commercial Dossier Summary sidebar
      expect(screen.getByText("Commercial Dossier Summary")).toBeInTheDocument();
      expect(screen.getByText("15 pieces")).toBeInTheDocument();
      expect(screen.getAllByText("PKR 7,250")).toHaveLength(2);
      expect(screen.getByText("Submit Official RFQ Dossier")).toBeInTheDocument();
      expect(screen.getByText("Proceed to Cash on Delivery (COD)")).toBeInTheDocument();
    });

    it("allows resetting all items from the page header", () => {
      render(
        <BasketProvider initialItems={[mockItem1]}>
          <BasketPage />
        </BasketProvider>,
      );

      expect(screen.getByTestId("basket-table-row-WR-101-120")).toBeInTheDocument();

      const resetBtn = screen.getByRole("button", { name: /Reset All Items/i });
      fireEvent.click(resetBtn);

      expect(screen.getByText("Your Procurement Basket is Empty")).toBeInTheDocument();
    });
  });
});
