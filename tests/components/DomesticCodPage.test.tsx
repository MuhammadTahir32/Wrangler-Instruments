import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { DomesticCodContent } from "@/features/domestic-cod/DomesticCodContent";
import { DomesticCodPage } from "@/routes/_site/domestic-cod";
import * as inquiriesServer from "@/server/inquiries";

vi.mock("@/server/inquiries", () => ({
  submitInquiry: vi.fn().mockResolvedValue({
    success: true,
    inquiryId: "mock-inquiry-id",
  }),
}));

describe("Pakistani Domestic COD Orders Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<DomesticCodContent /> Component", () => {
    it("renders the 4-step COD workflow and delivery threshold matrices", () => {
      render(<DomesticCodContent />);

      // 4 steps
      expect(screen.getByText("Select Instruments")).toBeInTheDocument();
      expect(screen.getByText("Phone / WhatsApp Verification")).toBeInTheDocument();
      expect(screen.getByText("24–48h Express Dispatch")).toBeInTheDocument();
      expect(screen.getByText("Pay on Delivery in PKR")).toBeInTheDocument();

      // Thresholds
      expect(screen.getByText("PKR 10,000+")).toBeInTheDocument();
      expect(screen.getByText("PKR 50,000 CAP")).toBeInTheDocument();
      expect(screen.getByText("24 – 48 HOURS")).toBeInTheDocument();

      // Courier partners
      expect(screen.getByText(/leopards & tcs official partners/i)).toBeInTheDocument();
    });

    it("renders direct WhatsApp and phone quick dispatch channels", () => {
      render(<DomesticCodContent />);

      expect(screen.getByText(/order via whatsapp chat/i)).toBeInTheDocument();
      expect(screen.getByText(/\+92 \(52\) 355-1234/i)).toBeInTheDocument();
    });

    it("accepts domestic order inquiry and submits successfully", async () => {
      render(<DomesticCodContent />);

      const nameInput = screen.getByLabelText(/doctor \/ hospital name/i);
      const phoneInput = screen.getByLabelText(/pakistani mobile \/ whatsapp/i);
      const instrumentsInput = screen.getByLabelText(/required instruments & quantities/i);

      fireEvent.change(nameInput, { target: { value: "Dr. Bilal Tariq" } });
      fireEvent.change(phoneInput, { target: { value: "0321 9876543" } });
      fireEvent.change(instrumentsInput, {
        target: { value: "5x Metzenbaum Scissors 145mm Curved" },
      });

      const submitBtn = screen.getByRole("button", {
        name: /submit domestic cod order inquiry/i,
      });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(inquiriesServer.submitInquiry).toHaveBeenCalled();
        expect(screen.getByText(/domestic cod request received/i)).toBeInTheDocument();
      });
    });
  });

  describe("<DomesticCodPage /> Route", () => {
    it("renders page header and domestic supply content cleanly", () => {
      render(<DomesticCodPage />);

      expect(
        screen.getByRole("heading", {
          name: /pakistani domestic cod orders & direct clinical supply/i,
          level: 1,
        })
      ).toBeInTheDocument();
      expect(screen.getByTestId("domestic-cod-content")).toBeInTheDocument();
    });
  });
});
