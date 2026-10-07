import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ContactForm } from "@/features/contact/ContactForm";
import { RdCapabilities } from "@/features/rd/RdCapabilities";
import { ContactPage } from "@/routes/_site/contact";
import { RdPage } from "@/routes/_site/quality-rd";
import { submitInquiry } from "@/server/inquiries";

describe("R&D & Contact Suite (P4-08)", () => {
  describe("submitInquiry Server Function", () => {
    it("rejects invalid or missing required fields via Zod validation", async () => {
      const result = await submitInquiry({
        name: "A", // too short (< 2)
        email: "not-an-email",
        country_code: "TOOLONG",
        inquiry_type: "invalid_type",
        message: "short",
      });

      expect(result.success).toBe(false);
      expect(result.fieldErrors).toBeDefined();
      expect(result.fieldErrors?.name).toBeDefined();
      expect(result.fieldErrors?.email).toBeDefined();
    });

    it("successfully validates and processes compliant B2B inquiry", async () => {
      const result = await submitInquiry({
        name: "Dr. Arthur Henderson",
        email: "a.henderson@st-thomas.nhs.uk",
        company_name: "St Thomas' NHS Foundation Trust",
        country_code: "GB",
        inquiry_type: "hospital_tender",
        message: "Requesting BOQ pricing for 500 sets of Metzenbaum scissors and Crile forceps.",
        turnstile_token: "mock-test-token",
      });

      expect(result.success).toBe(true);
      expect(result.inquiryId).toBeDefined();
      expect(typeof result.inquiryId).toBe("string");
    });
  });

  describe("<ContactForm />", () => {
    it("renders form inputs, accepts data, and shows success view upon submission", async () => {
      const onSuccessSpy = vi.fn();
      render(<ContactForm initialInquiryType="hospital_tender" onSuccess={onSuccessSpy} />);

      expect(screen.getByTestId("contact-form")).toBeInTheDocument();
      expect(screen.getByText("Commercial & Technical Inquiry Dossier")).toBeInTheDocument();

      // Check input fields
      const nameInput = screen.getByLabelText(/Full Name \*/i);
      const emailInput = screen.getByLabelText(/Work \/ Hospital Email \*/i);
      const messageInput = screen.getByLabelText(/Technical Requirements & Quantities \*/i);

      fireEvent.change(nameInput, { target: { value: "Prof. Sarah Jenkins" } });
      fireEvent.change(emailInput, { target: { value: "s.jenkins@oxford-health.org" } });
      fireEvent.change(messageInput, {
        target: {
          value: "Need quotation for custom SUSI single-use procedure packs for day surgery clinic.",
        },
      });

      // Submit form
      const submitBtn = screen.getByRole("button", { name: /Transmit Inquiry to Works/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId("contact-form-success")).toBeInTheDocument();
      });

      expect(screen.getByText("Inquiry Successfully Transmitted")).toBeInTheDocument();
      expect(screen.getByText("s.jenkins@oxford-health.org")).toBeInTheDocument();
      expect(onSuccessSpy).toHaveBeenCalled();
    });
  });

  describe("<RdCapabilities />", () => {
    it("renders 4-phase prototyping pipeline and specialized engineering cards", () => {
      render(<RdCapabilities />);

      expect(screen.getByTestId("rd-capabilities-container")).toBeInTheDocument();
      expect(screen.getByText("CUSTOM TOOLING & PROTOTYPING")).toBeInTheDocument();

      // Check 4 phases
      expect(screen.getByText("PHASE 01 · CAD MODELING")).toBeInTheDocument();
      expect(screen.getByText("PHASE 02 · RAPID TOOLING")).toBeInTheDocument();
      expect(screen.getByText("PHASE 03 · TACTILE TUNING")).toBeInTheDocument();
      expect(screen.getByText("PHASE 04 · REGULATORY COMPLIANCE")).toBeInTheDocument();

      // Check specializations
      expect(screen.getByText("Discontinued Tool Reverse Engineering")).toBeInTheDocument();
      expect(screen.getByText("Custom Tungsten Carbide Inserts")).toBeInTheDocument();
      expect(screen.getByText("Minimally Invasive Laparoscopic Tooling")).toBeInTheDocument();
      expect(screen.getByText("Bespoke Non-Stick Electrosurgery")).toBeInTheDocument();
    });
  });

  describe("<ContactPage />", () => {
    it("renders contact works page with header, form, and dual facility landmarks", () => {
      render(<ContactPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Connect with Our Commercial Engineering Desk/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("Sambrial Works & Cleanrooms")).toBeInTheDocument();
      expect(screen.getByText("Gulberg Corporate Office & Dispatch")).toBeInTheDocument();
      expect(screen.getByText("+92 52 3550123")).toBeInTheDocument();
      expect(screen.getByText("+92 42 35780000")).toBeInTheDocument();
      expect(screen.getByTestId("contact-form")).toBeInTheDocument();
    });
  });

  describe("<RdPage />", () => {
    it("renders R&D route with header, capabilities, and embedded intake form", () => {
      render(<RdPage />);

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /Surgical Research, Prototyping & Custom Tooling/i,
        })
      ).toBeInTheDocument();

      expect(screen.getByText("RAPID 14-DAY FIRST-ARTICLE TOOLING")).toBeInTheDocument();
      expect(screen.getByTestId("rd-capabilities-container")).toBeInTheDocument();
      expect(screen.getByText("Initiate a Custom Instrument Tooling Request.")).toBeInTheDocument();
      expect(screen.getByTestId("contact-form")).toBeInTheDocument();
    });
  });
});
