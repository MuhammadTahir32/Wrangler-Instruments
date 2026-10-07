import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QuoteBuilder } from "@/features/quote/QuoteBuilder";
import { QuotePage } from "@/routes/_site/quote";

// Mock router useSearch
vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useSearch: vi.fn().mockReturnValue({}),
  };
});

describe("<QuoteBuilder /> & RFQ Experience (Bug 3 Fix)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
  });

  it("renders 3-step RFQ dossier workflow with calibrated typography and controls", () => {
    render(<QuoteBuilder />);

    expect(screen.getByText(/OFFICIAL REQUEST FOR QUOTATION/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Institutional RFQ Dossier & Custom Forge Quotation/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText(/STEP 01 OF 03/i)).toBeInTheDocument();
    expect(screen.getByText(/STEP 02 OF 03/i)).toBeInTheDocument();
    expect(screen.getByText(/STEP 03 OF 03/i)).toBeInTheDocument();

    // Default line items
    expect(screen.getByTestId("quote-item-WR-101-120")).toBeInTheDocument();
    expect(screen.getByTestId("quote-item-WR-204-145")).toBeInTheDocument();
  });

  it("allows incrementing and decrementing instrument quantities", () => {
    render(<QuoteBuilder />);

    const incButtons = screen.getAllByLabelText(/Increase quantity/i);
    const firstIncBtn = incButtons[0];
    expect(firstIncBtn).toBeDefined();

    if (firstIncBtn) {
      fireEvent.click(firstIncBtn);
      // WR-101-120 starts at 50, now 60
      expect(screen.getByTestId("quantity-WR-101-120")).toHaveTextContent("60 units");
    }
  });

  it("allows removing a line item from the basket", () => {
    render(<QuoteBuilder />);

    expect(screen.getByTestId("quote-item-WR-101-120")).toBeInTheDocument();
    const removeBtn = screen.getByLabelText(/Remove Adson Tissue Forceps/i);
    fireEvent.click(removeBtn);

    expect(screen.queryByTestId("quote-item-WR-101-120")).not.toBeInTheDocument();
  });

  it("allows adding a custom forged specification line", () => {
    render(<QuoteBuilder />);

    const customBtn = screen.getByRole("button", { name: /\+ Custom Line/i });
    fireEvent.click(customBtn);

    expect(screen.getByText(/CUSTOM-SPEC/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Custom Forged Specialty Pattern/i)
    ).toBeInTheDocument();
  });

  it("successfully submits RFQ dossier and presents formal reference identifier", async () => {
    render(<QuoteBuilder initialEmail="procurement@hospital.org" />);

    // Fill required institutional fields
    const orgInput = screen.getByPlaceholderText(/St\. Thomas Hospital/i);
    fireEvent.change(orgInput, {
      target: { value: "Queen Elizabeth Hospital Trust" },
    });

    const contactInput = screen.getByPlaceholderText(/Dr\. Jonathan Davies/i);
    fireEvent.change(contactInput, {
      target: { value: "Dr. Alistair Finch" },
    });

    // Submit form
    const submitBtn = screen.getByRole("button", {
      name: /Submit Official RFQ Dossier/i,
    });
    fireEvent.click(submitBtn);

    // Wait for submission confirmation
    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", {
            name: /Request for Quotation Successfully Lodged/i,
          })
        ).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.getByText(/OFFICIAL RFQ REFERENCE IDENTIFIER/i)).toBeInTheDocument();
    expect(screen.getByText(/RFQ-2026-/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /Connect with Export Director on WhatsApp/i,
      })
    ).toBeInTheDocument();
  });

  it("renders QuotePage without errors", () => {
    render(<QuotePage />);
    expect(screen.getByText(/OFFICIAL REQUEST FOR QUOTATION/i)).toBeInTheDocument();
  });
});
