/**
 * Transactional Email Templates Test Suite (P5-10)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import { describe, it, expect } from "vitest";
import {
  renderQuoteReceivedEmail,
  renderQuoteSentEmail,
  renderQuoteMessageEmail,
  renderOrderConfirmedEmail,
  renderOrderStatusUpdatedEmail,
  renderStaffNewQuoteAlertEmail,
  renderStaffNewOrderAlertEmail,
  renderStaffLowStockAlertEmail,
  renderStaffExpiringCertificateAlertEmail,
  renderInquiryReceivedEmail,
  renderStaffNewInquiryAlertEmail,
  renderEmailTemplate,
  escapeHtml,
} from "@/server/email";

describe("Email Template Rendering Suite (P5-10)", () => {
  describe("HTML Escaping & Security", () => {
    it("escapes malicious HTML characters to prevent email injection", () => {
      const malicious = '<script>alert("xss")</script> & \'evil\'';
      const escaped = escapeHtml(malicious);

      expect(escaped).not.toContain("<script>");
      expect(escaped).toContain("&lt;script&gt;");
      expect(escaped).toContain("&amp;");
      expect(escaped).toContain("&quot;xss&quot;");
      expect(escaped).toContain("&#039;evil&#039;");
    });

    it("handles null and empty input gracefully", () => {
      expect(escapeHtml(null)).toBe("");
      expect(escapeHtml(undefined)).toBe("");
      expect(escapeHtml("")).toBe("");
    });
  });

  describe("Quote Received Template", () => {
    it("renders export RFQ acknowledgement with tracking identifier and SLA", () => {
      const result = renderQuoteReceivedEmail({
        quote_number: "Q-2026-000101",
        customer_name: "Dr. Klaus Weber",
        destination_country: "Germany (Charité Berlin)",
        incoterm: "CIF Frankfurt Airport",
        items_count: 3,
        estimated_sla_hours: 48,
        magic_token: "tok-q-101",
        items: [
          { sku: "WS-MET-140", name: "Metzenbaum Dissecting Scissors 140mm", quantity: 50 },
          { sku: "WS-RON-150", name: "Rongeurs Calibrated Specimen Model 3", quantity: 20 },
        ],
      });

      expect(result.subject).toContain("Export RFQ Received — Q-2026-000101");
      expect(result.html).toContain("Q-2026-000101");
      expect(result.html).toContain("Dr. Klaus Weber");
      expect(result.html).toContain("Germany (Charité Berlin)");
      expect(result.html).toContain("CIF Frankfurt Airport");
      expect(result.html).toContain("Within 48 Hours");
      expect(result.html).toContain("WS-MET-140");
      expect(result.html).toContain("https://wranglersurgical.com/quote/status/tok-q-101");
      // Brand color token #0B6272
      expect(result.html).toContain("#0B6272");
      // Plain text fallback
      expect(result.text).toContain("Q-2026-000101");
      expect(result.text).toContain("https://wranglersurgical.com/quote/status/tok-q-101");
    });
  });

  describe("Quote Sent (Proforma Proposal) Template", () => {
    it("renders formal quotation with pricing, Incoterm, and validity window", () => {
      const result = renderQuoteSentEmail({
        quote_number: "Q-2026-000101",
        customer_name: "Dr. Klaus Weber",
        total_amount: "14,500.00",
        currency: "EUR",
        valid_until: "2026-11-15",
        lead_time_weeks: 4,
        incoterm: "CIF Frankfurt",
        magic_token: "tok-q-101",
        items: [
          { sku: "WS-MET-140", name: "Metzenbaum Scissors", quantity: 50, unit_price: 210 },
        ],
      });

      expect(result.subject).toContain("Proforma Quotation Issued — Q-2026-000101");
      expect(result.subject).toContain("EUR 14,500.00");
      expect(result.html).toContain("EUR 14,500.00");
      expect(result.html).toContain("4 Weeks Ex-Factory");
      expect(result.html).toContain("Valid Until 2026-11-15");
      expect(result.html).toContain("COMMERCIAL PROPOSAL ISSUED");
      expect(result.text).toContain("EUR 14,500.00");
    });
  });

  describe("Quote Thread Message Template", () => {
    it("renders discussion thread excerpt with reply link", () => {
      const result = renderQuoteMessageEmail({
        quote_number: "Q-2026-000101",
        recipient_name: "Dr. Klaus Weber",
        sender_name: "Tariq Mahmood (Senior Metallurgist)",
        message_excerpt: "We can provide 440A martensitic stainless steel with satin electropolish for your batch.",
        magic_token: "tok-q-101",
      });

      expect(result.subject).toContain("New Message on RFQ Q-2026-000101");
      expect(result.subject).toContain("Tariq Mahmood");
      expect(result.html).toContain("440A martensitic stainless steel");
      expect(result.html).toContain("THREAD COMMUNICATION");
      expect(result.text).toContain("Tariq Mahmood");
    });
  });

  describe("Order Confirmed (Cash on Delivery) Template", () => {
    it("renders domestic COD receipt with doorstep payment notice and courier timeline", () => {
      const result = renderOrderConfirmedEmail({
        order_number: "WR-2026-000456",
        customer_name: "Dr. Hamza Malik",
        total_amount: 5500,
        currency: "PKR",
        items_count: 2,
        delivery_city: "Lahore",
        delivery_address: "Clinic 4, Shadman, Lahore",
        contact_phone: "0300-1234567",
        items: [
          { sku: "WS-RON-150", name: "Rongeurs Calibrated Model 3", quantity: 1, unit_price: 5150 },
        ],
      });

      expect(result.subject).toContain("Order Confirmation — WR-2026-000456");
      expect(result.subject).toContain("PKR 5,500 COD");
      expect(result.html).toContain("WR-2026-000456");
      expect(result.html).toContain("PKR 5,500");
      expect(result.html).toContain("Zero upfront advance paid");
      expect(result.html).toContain("Clinic 4, Shadman, Lahore");
      expect(result.html).toContain("0300-1234567");
      expect(result.html).toContain("Domestic Courier Milestones");
      expect(result.text).toContain("DOORSTEP AMOUNT PAYABLE: PKR 5,500");
    });
  });

  describe("Order Status Milestone Template", () => {
    it("renders dispatched status with courier tracking docket", () => {
      const result = renderOrderStatusUpdatedEmail({
        order_number: "WR-2026-000456",
        customer_name: "Dr. Hamza Malik",
        new_status: "dispatched",
        courier_name: "TCS Express",
        tracking_number: "TCS-9988776655",
        tracking_url: "https://www.tcsexpress.com/track/TCS-9988776655",
        estimated_delivery: "Tomorrow, Oct 10 before 5:00 PM",
        notes: "Fragile medical instrument package. Signature required.",
      });

      expect(result.subject).toContain("Order Update — WR-2026-000456");
      expect(result.html).toContain("Package Handed Over to Courier");
      expect(result.html).toContain("TCS Express");
      expect(result.html).toContain("TCS-9988776655");
      expect(result.html).toContain("Tomorrow, Oct 10 before 5:00 PM");
      expect(result.html).toContain("Fragile medical instrument package");
      expect(result.text).toContain("TCS-9988776655");
    });

    it("renders delivered status cleanly", () => {
      const result = renderOrderStatusUpdatedEmail({
        order_number: "WR-2026-000456",
        customer_name: "Dr. Hamza Malik",
        new_status: "delivered",
      });

      expect(result.html).toContain("Delivery Completed Successfully");
      expect(result.html).toContain("DELIVERED &amp; REMITTED");
    });
  });

  describe("Staff Alert Templates", () => {
    it("renders new RFQ alert for commercial export team", () => {
      const result = renderStaffNewQuoteAlertEmail({
        quote_number: "Q-2026-000888",
        customer_name: "David Smith",
        email: "d.smith@stthomas-nhs.uk",
        company: "St Thomas Hospital London",
        destination_country: "United Kingdom",
        items_count: 12,
      });

      expect(result.subject).toContain("[NEW RFQ] Q-2026-000888");
      expect(result.html).toContain("ACTION REQUIRED · 48H SLA");
      expect(result.html).toContain("St Thomas Hospital London");
      expect(result.html).toContain("https://wranglersurgical.com/admin/quotes/Q-2026-000888");
    });

    it("renders new COD order alert for Lahore logistics desk", () => {
      const result = renderStaffNewOrderAlertEmail({
        order_number: "WR-2026-000456",
        customer_name: "Dr. Asim Raza",
        phone: "0321-4455667",
        total_amount: 8200,
        city: "Multan",
        items_count: 3,
      });

      expect(result.subject).toContain("[NEW COD ORDER] WR-2026-000456");
      expect(result.html).toContain("PHONE VERIFICATION");
      expect(result.html).toContain("0321-4455667");
      expect(result.html).toContain("PKR 8,200");
    });

    it("renders low stock alert for inventory planning", () => {
      const result = renderStaffLowStockAlertEmail({
        variant_id: "var-01",
        sku: "WS-FOR-120",
        product_name: "Adson Tissue Forceps 120mm 1x2 Teeth",
        current_stock: 4,
        reorder_point: 25,
      });

      expect(result.subject).toContain("[LOW STOCK] WS-FOR-120");
      expect(result.html).toContain("4 Units");
      expect(result.html).toContain("25 Units");
      expect(result.html).toContain("INVENTORY THRESHOLD BREACH");
    });

    it("renders expiring certificate alert for QA desk", () => {
      const result = renderStaffExpiringCertificateAlertEmail({
        certificate_id: "cert-01",
        title: "ISO 13485:2016 Medical Devices QMS",
        issuing_body: "SGS United Kingdom Ltd",
        expiry_date: "2026-11-30",
        days_remaining: 28,
      });

      expect(result.subject).toContain("[REGULATORY ALERT]");
      expect(result.html).toContain("28 Days");
      expect(result.html).toContain("SGS United Kingdom Ltd");
    });

    it("renders customer and staff inquiry templates", () => {
      const inqCustomer = renderInquiryReceivedEmail({
        inquiry_id: "INQ-2026-0042",
        name: "Dr. Farhan",
        inquiry_type: "hospital_tender",
      });
      expect(inqCustomer.html).toContain("INQ-2026-0042");
      expect(inqCustomer.html).toContain("HOSPITAL TENDER");

      const inqStaff = renderStaffNewInquiryAlertEmail({
        inquiry_id: "INQ-2026-0042",
        name: "Dr. Farhan",
        email: "farhan@hospital.pk",
        phone: "0300-9998888",
        company: "Shaukat Khanum",
        inquiry_type: "hospital_tender",
        message: "Requirement for 50 rongeurs batch.",
      });
      expect(inqStaff.html).toContain("Shaukat Khanum");
      expect(inqStaff.html).toContain("Requirement for 50 rongeurs batch.");
    });
  });

  describe("Unified Template Dispatcher", () => {
    it("dispatches known templates via renderEmailTemplate registry", () => {
      const result = renderEmailTemplate("order_confirmed", {
        order_number: "WR-2026-000999",
        total_amount: 3200,
        currency: "PKR",
        items_count: 1,
      });

      expect(result.subject).toContain("WR-2026-000999");
      expect(result.html).toContain("PKR 3,200");
    });

    it("provides clean fallback rendering for unknown template names", () => {
      const result = renderEmailTemplate("custom_notice", {
        subject: "Scheduled Maintenance Notice",
        message: "Factory ERP migration scheduled for Saturday 02:00 UTC.",
      });

      expect(result.subject).toBe("Scheduled Maintenance Notice");
      expect(result.html).toContain("Factory ERP migration scheduled");
      expect(result.text).toContain("Scheduled Maintenance Notice");
    });
  });
});
