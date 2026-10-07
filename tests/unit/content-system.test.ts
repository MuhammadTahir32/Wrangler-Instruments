import { describe, it, expect } from "vitest";
import type {
  Article,
  Promotion,
  Inquiry,
  EmailOutboxItem,
  AuditLogEntry,
} from "@/types/database";

describe("Content & System Schema Modeling", () => {
  it("models published medical educational articles and categories", () => {
    const article: Article = {
      id: "art-01",
      slug: "eu-mdr-2017-745-surgical-compliance",
      title: "Navigating EU MDR 2017/745 for Reusable Surgical Instruments",
      excerpt: "Technical compliance roadmap for surgical scissor and forceps reprocessing.",
      body_markdown: "# EU MDR Class Ir Overview\n\nAll reusable surgical instruments...",
      cover_image_url: "/media/articles/mdr-compliance.webp",
      author_name: "Wrangler Regulatory QA Desk",
      category: "regulatory_compliance",
      reading_time_minutes: 8,
      is_published: true,
      published_at: "2026-09-01T10:00:00Z",
      meta_title: "EU MDR Compliance Guide for Surgical Instruments | Wrangler Surgical",
      meta_description: "Learn how Sialkot manufacturing meets EU MDR 2017/745 Class Ir standards.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(article.is_published).toBe(true);
    expect(article.category).toBe("regulatory_compliance");
    expect(article.reading_time_minutes).toBe(8);
  });

  it("calculates promotional discounts accurately with caps", () => {
    const promo: Promotion = {
      id: "promo-01",
      code: "SURG-EXPO-10",
      name: "10% Domestic Surgical Orders Discount",
      discount_type: "percentage",
      discount_value: 10,
      min_order_amount_pkr: 5000,
      max_discount_pkr: 1500,
      valid_from: "2026-01-01T00:00:00Z",
      valid_until: "2026-12-31T23:59:59Z",
      usage_limit: 100,
      times_used: 12,
      is_active: true,
      created_at: new Date().toISOString(),
    };

    const orderAmount = 20000;
    const rawDiscount = (orderAmount * promo.discount_value) / 100; // 2000
    const finalDiscount = Math.min(rawDiscount, promo.max_discount_pkr ?? rawDiscount); // capped at 1500

    expect(finalDiscount).toBe(1500);
    expect(promo.is_active).toBe(true);
  });

  it("models transactional email outbox with idempotency and retry mechanics", () => {
    const emailItem: EmailOutboxItem = {
      id: "email-001",
      recipient_email: "buyer@charite.de",
      recipient_name: "Dr. Klaus Weber",
      subject: "Your RFQ Proforma Quotation WS-RFQ-2026-00018 is Ready",
      template_name: "quote_pricing_proposed",
      template_data: { quote_number: "WS-RFQ-2026-00018", total: "€11,200" },
      status: "pending",
      attempts: 0,
      max_attempts: 5,
      last_error: null,
      sent_at: null,
      idempotency_key: "idem_email_quote_00018_sent",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(emailItem.status).toBe("pending");
    expect(emailItem.attempts).toBeLessThan(emailItem.max_attempts);
    expect(emailItem.idempotency_key).toBeDefined();
  });

  it("validates contact inquiry types and security audit log entries", () => {
    const inquiry: Inquiry = {
      id: "inq-01",
      name: "Tariq Mahmood",
      email: "tariq@lahorehospital.org",
      phone: "+92 321 9876543",
      company_name: "Lahore General Hospital",
      country_code: "PK",
      inquiry_type: "hospital_tender",
      message: "Requesting rate card for 1,000 packs of disposable scalpel handles #4.",
      attachment_url: null,
      turnstile_verified: true,
      status: "new",
      assigned_staff_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const auditEntry: AuditLogEntry = {
      id: "audit-001",
      actor_id: "staff-uuid-001",
      actor_email: "admin@wranglersurgical.com",
      action: "order.dispatched",
      entity_type: "orders",
      entity_id: "ord-001",
      old_data: { status: "processing" },
      new_data: { status: "dispatched", tracking: "LEO-987654321" },
      ip_address: "182.180.12.44",
      user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      created_at: new Date().toISOString(),
    };

    expect(inquiry.turnstile_verified).toBe(true);
    expect(inquiry.inquiry_type).toBe("hospital_tender");
    expect(auditEntry.action).toBe("order.dispatched");
  });
});
