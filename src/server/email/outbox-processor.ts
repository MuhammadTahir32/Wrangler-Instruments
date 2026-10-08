/**
 * Transactional Email Outbox Processor (P5-10)
 * Wrangler Surgical Instruments — Outbox Queue Engine
 *
 * Implements guaranteed delivery with exponential backoff retries,
 * dead-letter queueing on failure, and idempotency protection.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  EmailOutboxItem,
  EmailSender,
  OutboxProcessOptions,
  OutboxProcessResult,
} from "./types";
import { renderEmailTemplate } from "./templates/registry";
import { MockEmailSender } from "./sender";

/**
 * Calculates exponential backoff in seconds for retrying failed deliveries.
 * Schedule: 60s -> 120s -> 240s -> 480s -> 960s (capped at 24 hours / 86400s)
 */
export function calculateBackoffDelaySeconds(attempts: number): number {
  if (attempts <= 0) return 0;
  return Math.min(60 * Math.pow(2, attempts - 1), 86400);
}

/**
 * Evaluates whether an outbox item is eligible to be processed right now.
 */
export function isEligibleForProcessing(
  item: EmailOutboxItem,
  now: Date = new Date(),
  lockTimeoutMinutes = 10,
): boolean {
  // Already delivered or moved to dead-letter failed state
  if (item.status === "sent" || item.status === "failed") {
    return false;
  }

  // Max attempts exceeded -> should be failed
  if (item.attempts >= item.max_attempts) {
    return false;
  }

  const updatedAtTime = new Date(item.updated_at).getTime();
  const nowTime = now.getTime();

  // If currently marked processing, only re-process if the lock timed out
  if (item.status === "processing") {
    const elapsedMinutes = (nowTime - updatedAtTime) / (1000 * 60);
    return elapsedMinutes >= lockTimeoutMinutes;
  }

  // First attempt (pending with 0 attempts) is immediately eligible
  if (item.attempts === 0) {
    return true;
  }

  // Subsequent attempts require exponential backoff delay to have elapsed
  const requiredDelaySeconds = calculateBackoffDelaySeconds(item.attempts);
  const elapsedSeconds = (nowTime - updatedAtTime) / 1000;
  return elapsedSeconds >= requiredDelaySeconds;
}

export interface ProcessItemResult {
  updatedItem: EmailOutboxItem;
  delivered: boolean;
  error?: string;
}

/**
 * Renders and sends a single outbox item, updating its lifecycle state.
 */
export async function processOutboxItem(
  item: EmailOutboxItem,
  sender: EmailSender,
  now: Date = new Date(),
): Promise<ProcessItemResult> {
  const currentAttempts = item.attempts + 1;
  const nowIso = now.toISOString();

  try {
    const rendered = renderEmailTemplate(item.template_name, item.template_data);

    const sendResult = await sender.send({
      to: item.recipient_email,
      toName: item.recipient_name,
      subject: item.subject || rendered.subject,
      html: rendered.html,
      text: rendered.text,
      headers: item.idempotency_key
        ? { "X-Idempotency-Key": item.idempotency_key }
        : undefined,
    });

    if (sendResult.success) {
      return {
        delivered: true,
        updatedItem: {
          ...item,
          status: "sent",
          attempts: currentAttempts,
          sent_at: nowIso,
          last_error: null,
          updated_at: nowIso,
        },
      };
    }

    const errorMsg = sendResult.error || "Email delivery failed";
    const isExhausted = currentAttempts >= item.max_attempts;

    return {
      delivered: false,
      error: errorMsg,
      updatedItem: {
        ...item,
        status: isExhausted ? "failed" : "pending",
        attempts: currentAttempts,
        last_error: errorMsg,
        updated_at: nowIso,
      },
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Unexpected rendering or dispatch error";
    const isExhausted = currentAttempts >= item.max_attempts;

    return {
      delivered: false,
      error: errorMsg,
      updatedItem: {
        ...item,
        status: isExhausted ? "failed" : "pending",
        attempts: currentAttempts,
        last_error: errorMsg,
        updated_at: nowIso,
      },
    };
  }
}

/**
 * Processes a batch of pending emails either from Supabase or an in-memory queue.
 */
export async function processEmailOutboxBatch(options: {
  supabase?: SupabaseClient;
  customItems?: EmailOutboxItem[];
  sender?: EmailSender;
  processOptions?: OutboxProcessOptions;
}): Promise<{
  result: OutboxProcessResult;
  updatedItems: EmailOutboxItem[];
}> {
  const sender = options.sender || new MockEmailSender();
  const batchSize = options.processOptions?.batchSize || 25;
  const now = options.processOptions?.now || new Date();
  const lockTimeoutMinutes = options.processOptions?.lockTimeoutMinutes || 10;

  const result: OutboxProcessResult = {
    totalProcessed: 0,
    sent: 0,
    failed: 0,
    retried: 0,
    errors: [],
  };

  const updatedItems: EmailOutboxItem[] = [];

  // Branch A: Process in-memory list (used for unit tests and local mock mode)
  if (options.customItems) {
    const eligibleItems = options.customItems
      .filter((item) => isEligibleForProcessing(item, now, lockTimeoutMinutes))
      .slice(0, batchSize);

    for (const item of eligibleItems) {
      result.totalProcessed += 1;
      const { delivered, updatedItem, error } = await processOutboxItem(item, sender, now);
      updatedItems.push(updatedItem);

      if (delivered) {
        result.sent += 1;
      } else if (updatedItem.status === "failed") {
        result.failed += 1;
        result.errors.push({ id: item.id, error: error || "Max attempts exceeded" });
      } else {
        result.retried += 1;
        result.errors.push({ id: item.id, error: error || "Delivery delayed for backoff retry" });
      }
    }

    return { result, updatedItems };
  }

  // Branch B: Process Supabase database table
  if (options.supabase) {
    const { data: rawItems, error: fetchError } = await options.supabase
      .from("email_outbox")
      .select("*")
      .in("status", ["pending", "processing"])
      .order("created_at", { ascending: true })
      .limit(batchSize * 2);

    if (fetchError || !rawItems) {
      result.errors.push({ id: "fetch_error", error: fetchError?.message || "Failed to query outbox" });
      return { result, updatedItems };
    }

    const eligibleItems = (rawItems as EmailOutboxItem[])
      .filter((item) => isEligibleForProcessing(item, now, lockTimeoutMinutes))
      .slice(0, batchSize);

    for (const item of eligibleItems) {
      result.totalProcessed += 1;

      // Lock row to prevent concurrent workers from double sending
      await options.supabase
        .from("email_outbox")
        .update({ status: "processing", updated_at: now.toISOString() })
        .eq("id", item.id);

      const { delivered, updatedItem, error } = await processOutboxItem(item, sender, now);
      updatedItems.push(updatedItem);

      await options.supabase
        .from("email_outbox")
        .update({
          status: updatedItem.status,
          attempts: updatedItem.attempts,
          sent_at: updatedItem.sent_at,
          last_error: updatedItem.last_error,
          updated_at: updatedItem.updated_at,
        })
        .eq("id", item.id);

      if (delivered) {
        result.sent += 1;
      } else if (updatedItem.status === "failed") {
        result.failed += 1;
        result.errors.push({ id: item.id, error: error || "Max attempts exceeded" });
      } else {
        result.retried += 1;
        result.errors.push({ id: item.id, error: error || "Delivery delayed for retry" });
      }
    }
  }

  return { result, updatedItems };
}

/**
 * Enqueues a new transactional email safely with duplicate idempotency protection.
 */
export async function enqueueTransactionalEmail(options: {
  supabase?: SupabaseClient;
  recipient_email: string;
  recipient_name?: string;
  subject: string;
  template_name: string;
  template_data: Record<string, unknown>;
  idempotency_key?: string;
  max_attempts?: number;
}): Promise<{ success: boolean; item?: EmailOutboxItem; error?: string }> {
  const now = new Date().toISOString();
  const newItem: EmailOutboxItem = {
    id: crypto.randomUUID(),
    recipient_email: options.recipient_email,
    recipient_name: options.recipient_name || null,
    subject: options.subject,
    template_name: options.template_name,
    template_data: options.template_data,
    status: "pending",
    attempts: 0,
    max_attempts: options.max_attempts || 5,
    last_error: null,
    sent_at: null,
    idempotency_key: options.idempotency_key || null,
    created_at: now,
    updated_at: now,
  };

  if (options.supabase) {
    const { data, error } = await options.supabase
      .from("email_outbox")
      .insert(newItem)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, item: data as EmailOutboxItem };
  }

  return { success: true, item: newItem };
}
