/**
 * Transactional Email Outbox Processor Test Suite (P5-10)
 * Wrangler Surgical Instruments — Queue Mechanics & Retry Logic
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  calculateBackoffDelaySeconds,
  isEligibleForProcessing,
  processOutboxItem,
  processEmailOutboxBatch,
  enqueueTransactionalEmail,
  MockEmailSender,
  createEmailSender,
  ResendEmailSender,
  type EmailOutboxItem,
} from "@/server/email";

describe("Email Outbox Queue & Retry Processor (P5-10)", () => {
  let mockSender: MockEmailSender;

  beforeEach(() => {
    mockSender = new MockEmailSender();
  });

  describe("Exponential Backoff Schedules", () => {
    it("calculates exponential backoff delay accurately", () => {
      // 0 attempts -> 0s
      expect(calculateBackoffDelaySeconds(0)).toBe(0);
      // Attempt 1 -> 60s (1 min)
      expect(calculateBackoffDelaySeconds(1)).toBe(60);
      // Attempt 2 -> 120s (2 min)
      expect(calculateBackoffDelaySeconds(2)).toBe(120);
      // Attempt 3 -> 240s (4 min)
      expect(calculateBackoffDelaySeconds(3)).toBe(240);
      // Attempt 4 -> 480s (8 min)
      expect(calculateBackoffDelaySeconds(4)).toBe(480);
      // Attempt 5 -> 960s (16 min)
      expect(calculateBackoffDelaySeconds(5)).toBe(960);
      // High attempts capped at 86,400s (24 hours)
      expect(calculateBackoffDelaySeconds(20)).toBe(86400);
    });
  });

  describe("Outbox Eligibility Rules", () => {
    const baseItem: EmailOutboxItem = {
      id: "email-test-01",
      recipient_email: "buyer@hospital.de",
      recipient_name: "Dr. Klaus",
      subject: "Test Subject",
      template_name: "quote_received",
      template_data: { quote_number: "Q-2026-0001" },
      status: "pending",
      attempts: 0,
      max_attempts: 5,
      last_error: null,
      sent_at: null,
      idempotency_key: "idem-01",
      created_at: new Date(Date.now() - 10000).toISOString(),
      updated_at: new Date(Date.now() - 10000).toISOString(),
    };

    it("identifies fresh pending item (0 attempts) as immediately eligible", () => {
      expect(isEligibleForProcessing(baseItem)).toBe(true);
    });

    it("disqualifies already sent or permanently failed items", () => {
      expect(isEligibleForProcessing({ ...baseItem, status: "sent" })).toBe(false);
      expect(isEligibleForProcessing({ ...baseItem, status: "failed" })).toBe(false);
    });

    it("disqualifies items that have reached or exceeded max_attempts", () => {
      expect(isEligibleForProcessing({ ...baseItem, attempts: 5, max_attempts: 5 })).toBe(false);
    });

    it("enforces backoff delay on retry attempts", () => {
      const now = new Date();
      // Item failed 10 seconds ago on attempt 1 (requires 60s backoff)
      const recentRetryItem: EmailOutboxItem = {
        ...baseItem,
        attempts: 1,
        updated_at: new Date(now.getTime() - 10 * 1000).toISOString(),
      };
      expect(isEligibleForProcessing(recentRetryItem, now)).toBe(false);

      // Item failed 70 seconds ago on attempt 1 (60s backoff has passed)
      const maturedRetryItem: EmailOutboxItem = {
        ...baseItem,
        attempts: 1,
        updated_at: new Date(now.getTime() - 70 * 1000).toISOString(),
      };
      expect(isEligibleForProcessing(maturedRetryItem, now)).toBe(true);
    });

    it("handles processing timeout lock recovery", () => {
      const now = new Date();
      // Marked processing 2 minutes ago (lock still active < 10 min)
      const activeLockItem: EmailOutboxItem = {
        ...baseItem,
        status: "processing",
        updated_at: new Date(now.getTime() - 2 * 60 * 1000).toISOString(),
      };
      expect(isEligibleForProcessing(activeLockItem, now, 10)).toBe(false);

      // Marked processing 15 minutes ago (lock expired > 10 min, recoverable)
      const hungLockItem: EmailOutboxItem = {
        ...baseItem,
        status: "processing",
        updated_at: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
      };
      expect(isEligibleForProcessing(hungLockItem, now, 10)).toBe(true);
    });
  });

  describe("Single Item Processing & State Transitions", () => {
    const testItem: EmailOutboxItem = {
      id: "email-001",
      recipient_email: "clinician@lahore.pk",
      recipient_name: "Dr. Hamza",
      subject: "Order Confirmation — WR-2026-000123",
      template_name: "order_confirmed",
      template_data: {
        order_number: "WR-2026-000123",
        total_amount: 4500,
        currency: "PKR",
        items_count: 1,
      },
      status: "pending",
      attempts: 0,
      max_attempts: 3,
      last_error: null,
      sent_at: null,
      idempotency_key: "idem-order-123",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    it("successfully delivers email and transitions status to sent", async () => {
      const now = new Date();
      const { delivered, updatedItem } = await processOutboxItem(testItem, mockSender, now);

      expect(delivered).toBe(true);
      expect(updatedItem.status).toBe("sent");
      expect(updatedItem.attempts).toBe(1);
      expect(updatedItem.sent_at).toBe(now.toISOString());
      expect(updatedItem.last_error).toBeNull();

      expect(mockSender.getSentEmails()).toHaveLength(1);
      const sent = mockSender.getLastEmail();
      expect(sent?.to).toBe("clinician@lahore.pk");
      expect(sent?.subject).toContain("WR-2026-000123");
    });

    it("captures failure, increments attempts, and stays pending if attempts < max_attempts", async () => {
      mockSender.shouldFail = true;
      mockSender.failureMessage = "Mail server temporary 429 rate limit";

      const { delivered, updatedItem, error } = await processOutboxItem(testItem, mockSender);

      expect(delivered).toBe(false);
      expect(error).toBe("Mail server temporary 429 rate limit");
      expect(updatedItem.status).toBe("pending"); // Retryable
      expect(updatedItem.attempts).toBe(1);
      expect(updatedItem.last_error).toBe("Mail server temporary 429 rate limit");
      expect(updatedItem.sent_at).toBeNull();
    });

    it("transitions to failed (dead-letter) when max_attempts is reached", async () => {
      mockSender.shouldFail = true;
      mockSender.failureMessage = "Permanent DNS host unreachable";

      // Item already had 2 attempts, max is 3
      const nearExhaustionItem: EmailOutboxItem = {
        ...testItem,
        attempts: 2,
        max_attempts: 3,
      };

      const { delivered, updatedItem } = await processOutboxItem(nearExhaustionItem, mockSender);

      expect(delivered).toBe(false);
      expect(updatedItem.status).toBe("failed"); // Exhausted -> Dead letter
      expect(updatedItem.attempts).toBe(3);
      expect(updatedItem.last_error).toBe("Permanent DNS host unreachable");
    });
  });

  describe("Batch Queue Processing", () => {
    it("processes a batch of items honoring capacity limits", async () => {
      const now = new Date();
      const items: EmailOutboxItem[] = [
        {
          id: "batch-1",
          recipient_email: "user1@wrangler.com",
          recipient_name: "User One",
          subject: "Test 1",
          template_name: "inquiry_received",
          template_data: { inquiry_id: "INQ-1", name: "User 1", inquiry_type: "general" },
          status: "pending",
          attempts: 0,
          max_attempts: 3,
          last_error: null,
          sent_at: null,
          idempotency_key: "idem-b1",
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        },
        {
          id: "batch-2",
          recipient_email: "user2@wrangler.com",
          recipient_name: "User Two",
          subject: "Test 2",
          template_name: "inquiry_received",
          template_data: { inquiry_id: "INQ-2", name: "User 2", inquiry_type: "general" },
          status: "pending",
          attempts: 0,
          max_attempts: 3,
          last_error: null,
          sent_at: null,
          idempotency_key: "idem-b2",
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        },
      ];

      const { result, updatedItems } = await processEmailOutboxBatch({
        customItems: items,
        sender: mockSender,
        processOptions: { batchSize: 10, now },
      });

      expect(result.totalProcessed).toBe(2);
      expect(result.sent).toBe(2);
      expect(result.failed).toBe(0);
      expect(result.retried).toBe(0);
      expect(updatedItems).toHaveLength(2);
      expect(mockSender.getSentEmails()).toHaveLength(2);
    });
  });

  describe("Transactional Enqueueing", () => {
    it("creates a well-formed pending email item", async () => {
      const enqueueRes = await enqueueTransactionalEmail({
        recipient_email: "doctor@shifa.pk",
        recipient_name: "Dr. Naveed",
        subject: "Order Confirmation",
        template_name: "order_confirmed",
        template_data: { order_number: "WR-2026-000555", total_amount: 2200 },
        idempotency_key: "idem-ord-555",
      });

      expect(enqueueRes.success).toBe(true);
      expect(enqueueRes.item).toBeDefined();
      expect(enqueueRes.item?.recipient_email).toBe("doctor@shifa.pk");
      expect(enqueueRes.item?.status).toBe("pending");
      expect(enqueueRes.item?.attempts).toBe(0);
      expect(enqueueRes.item?.idempotency_key).toBe("idem-ord-555");
    });
  });

  describe("Sender Factory", () => {
    it("instantiates ResendEmailSender when real API key is supplied", () => {
      const sender = createEmailSender("re_1234567890abcdef");
      expect(sender).toBeInstanceOf(ResendEmailSender);
    });

    it("instantiates MockEmailSender when key is empty or mock", () => {
      expect(createEmailSender("")).toBeInstanceOf(MockEmailSender);
      expect(createEmailSender(undefined)).toBeInstanceOf(MockEmailSender);
      expect(createEmailSender("mock-key")).toBeInstanceOf(MockEmailSender);
    });
  });
});
