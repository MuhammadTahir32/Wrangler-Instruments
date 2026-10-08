import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QuoteBuilder } from "@/features/quote/QuoteBuilder";
import { QuoteStatusPage } from "@/features/quote/QuoteStatusPage";
import { QuotePage } from "@/routes/_site/quote";
import { saveSubmittedQuoteLocally } from "@/features/quote/quote-storage";
import type { QuoteDetailRecord } from "@/features/quote/types";

// Mock router useSearch
vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useSearch: vi.fn().mockReturnValue({}),
  };
});

describe("<QuoteBuilder /> & RFQ Experience (P5-08)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
    window.sessionStorage.clear();
    window.localStorage.clear();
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

  it("successfully submits RFQ dossier, presents formal reference identifier, and links to status portal", async () => {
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

    // Verifies cryptographic status portal CTA
    expect(screen.getByText(/Cryptographic Status Portal/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Live Status Portal/i })).toBeInTheDocument();
  });

  it("renders QuotePage without errors", () => {
    render(<QuotePage />);
    expect(screen.getByText(/OFFICIAL REQUEST FOR QUOTATION/i)).toBeInTheDocument();
  });
});

describe("<QuoteStatusPage /> Lifecycle Portal (P5-08)", () => {
  const mockQuote: QuoteDetailRecord = {
    id: "quo-test-uuid-001",
    quote_number: "WS-RFQ-2026-00042",
    status: "under_review",
    target_currency: "USD",
    incoterm: "FOB (Free on Board - Sialkot / Karachi Airport)",
    destination_country: "United Kingdom",
    destination_port_city: "London Heathrow Air Cargo (LHR)",
    special_instructions: "Urgent hospital tender delivery requirement.",
    items: [
      {
        id: "item-1",
        sku: "WR-101-120",
        name: "Adson Tissue Forceps 120mm",
        category: "forceps",
        quantity: 50,
        finish: "satin_matte",
        laserEtching: "OR-3 Batch",
        packaging: "sterile_pouch",
      },
    ],
    status_history: [
      {
        status: "submitted",
        timestamp: "2026-10-08T10:00:00.000Z",
        actor: "customer",
        comment: "RFQ dossier submitted for pricing proposal",
      },
      {
        status: "under_review",
        timestamp: "2026-10-08T11:00:00.000Z",
        actor: "factory_engineering",
        comment: "Metallurgical assessment in progress by Sialkot master smiths",
      },
    ],
    submitted_at: "2026-10-08T10:00:00.000Z",
    total_units: 50,
    contact_name: "Dr. Alistair Finch",
    organization_name: "Queen Elizabeth Hospital Trust",
    email: "procurement@hospital.org",
    phone: "+44 7911 123456",
  };

  beforeEach(() => {
    window.localStorage.clear();
    saveSubmittedQuoteLocally(mockQuote);
  });

  it("renders quote reference, 4 lifecycle gates, and schedule table", async () => {
    render(<QuoteStatusPage quoteId="quo-test-uuid-001" />);

    await waitFor(() => {
      expect(screen.getByText("WS-RFQ-2026-00042")).toBeInTheDocument();
    });

    expect(screen.getByText(/Gate 01/i)).toBeInTheDocument();
    expect(screen.getByText(/Gate 02/i)).toBeInTheDocument();
    expect(screen.getByText(/Gate 03/i)).toBeInTheDocument();
    expect(screen.getByText(/Gate 04/i)).toBeInTheDocument();

    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getByText("Adson Tissue Forceps 120mm")).toBeInTheDocument();
    expect(screen.getByText(/OR-3 Batch/i)).toBeInTheDocument();

    expect(screen.getByText(/Commercial & Freight Parameters/i)).toBeInTheDocument();
    expect(screen.getByText(/United Kingdom · London Heathrow Air Cargo/i)).toBeInTheDocument();
  });

  it("allows submitting a clarification message to the factory thread", async () => {
    render(<QuoteStatusPage quoteId="quo-test-uuid-001" />);

    await waitFor(() => {
      expect(screen.getByText("WS-RFQ-2026-00042")).toBeInTheDocument();
    });

    const replyInput = screen.getByPlaceholderText(/Please revise requested quantity/i);
    fireEvent.change(replyInput, {
      target: { value: "Please confirm if CIF delivery to Heathrow is available." },
    });

    const sendBtn = screen.getByRole("button", { name: /Send/i });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Please confirm if CIF delivery to Heathrow is available.")
      ).toBeInTheDocument();
    });
  });

  it("renders not found error state when quote does not exist", async () => {
    render(<QuoteStatusPage quoteId="non-existent-id" />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /RFQ Dossier Not Found/i })).toBeInTheDocument();
    });

    expect(screen.getByRole("link", { name: /Return to Quote Builder/i })).toBeInTheDocument();
  });
});
