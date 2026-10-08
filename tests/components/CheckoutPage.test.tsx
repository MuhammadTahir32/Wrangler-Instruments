import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { BasketProvider } from "@/features/basket/BasketContext";
import { CheckoutPage } from "@/features/checkout/CheckoutPage";
import { OrderConfirmationPage } from "@/features/checkout/OrderConfirmationPage";
import type { BasketItem } from "@/features/basket/types";
import { saveOrderLocally } from "@/features/checkout/checkout-client";
import type { OrderDetailRecord } from "@/features/checkout/types";

const mockCodItem1: BasketItem = {
  id: "var-cod-01",
  sku: "WR-101-120",
  slug: "adson-forceps-120mm",
  name: "Adson Tissue Forceps 120mm",
  category_name: "Forceps",
  category_slug: "forceps",
  clinical_grade: "operating_room",
  length_mm: 120,
  quantity: 2,
  moq: 1,
  pack_size: 1,
  price_pkr: 1500,
  price_usd: 12,
  is_cod_eligible: true,
  is_quote_only: false,
  primary_image_url: null,
};

const mockCodItem2: BasketItem = {
  id: "var-cod-02",
  sku: "WR-204-145",
  slug: "metzenbaum-scissors-145mm",
  name: "Metzenbaum Dissecting Scissors",
  category_name: "Scissors & Shears",
  category_slug: "scissors-shears",
  clinical_grade: "operating_room",
  length_mm: 145,
  quantity: 1,
  moq: 1,
  pack_size: 1,
  price_pkr: 2500,
  price_usd: 18,
  is_cod_eligible: true,
  is_quote_only: false,
  primary_image_url: null,
};

describe("<CheckoutPage /> Domestic COD Checkout (P5-09)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = vi.fn();
  });

  it("renders empty basket notice when no instruments are in cart", () => {
    render(
      <BasketProvider initialItems={[]}>
        <CheckoutPage />
      </BasketProvider>
    );

    expect(screen.getByText(/Your Domestic Order Basket is Empty/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Master Catalog/i })).toBeInTheDocument();
  });

  it("renders 3-block guided checkout workflow with line items and financial ledger", () => {
    render(
      <BasketProvider initialItems={[mockCodItem1, mockCodItem2]}>
        <CheckoutPage />
      </BasketProvider>
    );

    // Title and breadcrumb
    expect(
      screen.getByRole("heading", { name: /Pakistani Domestic Clinical Checkout/i })
    ).toBeInTheDocument();

    // 3 Blocks
    expect(screen.getByText(/BLOCK 01 OF 03/i)).toBeInTheDocument();
    expect(screen.getByText(/BLOCK 02 OF 03/i)).toBeInTheDocument();
    expect(screen.getByText(/BLOCK 03 OF 03/i)).toBeInTheDocument();

    // Line items rendered (Subtotal = 2*1500 + 1*2500 = 5500 PKR)
    expect(screen.getByTestId("checkout-item-WR-101-120")).toBeInTheDocument();
    expect(screen.getByTestId("checkout-item-WR-204-145")).toBeInTheDocument();

    // Subtotal >= 5000 in Major Urban (Lahore default) -> Free shipping unlocked
    expect(screen.getByText(/Free Shipping Unlocked/i)).toBeInTheDocument();
  });

  it("updates courier shipping fees when switching between delivery cities", () => {
    // 2 items @ 1500 = 3000 PKR (below 5000 free threshold for Lahore)
    render(
      <BasketProvider initialItems={[mockCodItem1]}>
        <CheckoutPage />
      </BasketProvider>
    );

    // Subtotal 3,000 in Lahore (ZONE_MAJOR_URBAN, base fee PKR 350)
    expect(screen.getAllByText("PKR 350").length).toBeGreaterThan(0);

    // Change city to Quetta (ZONE_REMOTE, base fee PKR 650)
    const citySelect = screen.getByLabelText(/Destination City/i);
    fireEvent.change(citySelect, { target: { value: "Quetta" } });

    expect(screen.getAllByText("PKR 650").length).toBeGreaterThan(0);
  });

  it("warns when subtotal is below minimum order requirement of PKR 1,000", () => {
    const cheapItem: BasketItem = {
      ...mockCodItem1,
      quantity: 1,
      price_pkr: 500, // Below 1,000 min
    };

    render(
      <BasketProvider initialItems={[cheapItem]}>
        <CheckoutPage />
      </BasketProvider>
    );

    expect(screen.getByText(/Minimum Order Requirement/i)).toBeInTheDocument();
    expect(screen.getByText(/PKR 1,000/i)).toBeInTheDocument();
  });

  it("warns and provides RFQ quote link when subtotal exceeds PKR 50,000", () => {
    const bulkItem: BasketItem = {
      ...mockCodItem1,
      quantity: 40,
      price_pkr: 1500, // 40 * 1500 = 60,000 PKR (> 50,000)
    };

    render(
      <BasketProvider initialItems={[bulkItem]}>
        <CheckoutPage />
      </BasketProvider>
    );

    expect(screen.getByText(/COD Risk Ceiling Exceeded/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Transfer basket to Institutional RFQ Quote Builder/i })
    ).toBeInTheDocument();
  });

  it("submits valid order, clears basket, and displays confirmation view", async () => {
    render(
      <BasketProvider initialItems={[mockCodItem1]}>
        <CheckoutPage />
      </BasketProvider>
    );

    // Fill in required contact fields
    const nameInput = screen.getByPlaceholderText(/Dr\. Hamza Malik/i);
    fireEvent.change(nameInput, { target: { value: "Dr. Alistair Finlay" } });

    const phoneInput = screen.getByPlaceholderText(/0300-1234567/i);
    fireEvent.change(phoneInput, { target: { value: "0300-9876543" } });

    const addressInput = screen.getByPlaceholderText(/Suite 4B, 2nd Floor/i);
    fireEvent.change(addressInput, { target: { value: "Main Clinic Plaza, F-8 Markaz" } });

    // Submit order
    const submitBtn = screen.getByRole("button", { name: /Confirm COD Order/i });
    fireEvent.click(submitBtn);

    // Wait for confirmation view
    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: /Cash on Delivery Order Placed Successfully/i,
        })
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/OFFICIAL ORDER NUMBER/i)).toBeInTheDocument();
    expect(screen.getByText(/WR-2026-/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Connect with Lahore Dispatch on WhatsApp/i })
    ).toBeInTheDocument();
  });
});

describe("<OrderConfirmationPage /> (P5-09)", () => {
  const mockOrderRecord: OrderDetailRecord = {
    id: "ord-test-123",
    order_number: "WR-2026-000456",
    status: "pending_verification",
    currency: "PKR",
    subtotal_amount: 5500,
    shipping_fee_amount: 0,
    total_amount: 5500,
    payment_method: "cod",
    payment_status: "pending",
    shipping_address: {
      full_name: "Dr. Hamza Malik",
      phone: "0300-1234567",
      province: "Punjab",
      city: "Lahore",
      street_address: "Clinic 4, Shadman",
      postal_code: "54000",
    },
    guest_info: {
      full_name: "Dr. Hamza Malik",
      phone: "0300-1234567",
    },
    delivery_zone_code: "ZONE_MAJOR_URBAN",
    items: [mockCodItem1],
    status_history: [
      {
        status: "pending_verification",
        timestamp: new Date().toISOString(),
        actor: "customer",
        comment: "Order placed via Cash-on-Delivery checkout",
      },
    ],
    created_at: new Date().toISOString(),
    estimated_delivery: "2–3 Business Days",
  };

  beforeEach(() => {
    window.localStorage.clear();
    saveOrderLocally(mockOrderRecord);
  });

  it("renders order receipt, delivery destination, and 4-step fulfillment timeline", async () => {
    render(<OrderConfirmationPage orderNumber="WR-2026-000456" />);

    await waitFor(() => {
      expect(screen.getByText("WR-2026-000456")).toBeInTheDocument();
    });

    expect(screen.getAllByText(/PKR 5,500/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Dr. Hamza Malik/i)).toBeInTheDocument();
    expect(screen.getByText(/Clinic 4, Shadman/i)).toBeInTheDocument();
    expect(screen.getByText(/Order Lodged/i)).toBeInTheDocument();
    expect(screen.getByText(/Phone Verification/i)).toBeInTheDocument();
  });

  it("handles non-existent order number gracefully", async () => {
    render(<OrderConfirmationPage orderNumber="non-existent-order" />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Order Record Not Found/i })).toBeInTheDocument();
    });
  });
});
