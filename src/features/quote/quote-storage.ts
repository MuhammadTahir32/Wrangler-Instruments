import type { QuoteDetailRecord, QuoteFormData, QuoteItem } from "./types";

export const QUOTE_DRAFT_KEY = "wrangler_quote_draft";
export const SUBMITTED_QUOTES_KEY = "wrangler_submitted_quotes";

export interface QuoteDraftData {
  items: QuoteItem[];
  formData: QuoteFormData;
  lastUpdated: string;
}

/**
 * Saves in-progress quote builder draft to sessionStorage
 */
export function saveQuoteDraft(items: QuoteItem[], formData: QuoteFormData): void {
  if (typeof window === "undefined") return;

  try {
    const draft: QuoteDraftData = {
      items,
      formData,
      lastUpdated: new Date().toISOString(),
    };
    window.sessionStorage.setItem(QUOTE_DRAFT_KEY, JSON.stringify(draft));
  } catch (err) {
    console.warn("Failed to autosave quote draft to sessionStorage:", err);
  }
}

/**
 * Loads quote builder draft from sessionStorage
 */
export function loadQuoteDraft(): QuoteDraftData | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(QUOTE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "items" in parsed &&
      Array.isArray((parsed as QuoteDraftData).items) &&
      "formData" in parsed
    ) {
      return parsed as QuoteDraftData;
    }
  } catch (err) {
    console.warn("Failed to parse quote draft from sessionStorage:", err);
  }

  return null;
}

/**
 * Clears quote draft from sessionStorage
 */
export function clearQuoteDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(QUOTE_DRAFT_KEY);
  } catch (err) {
    console.warn("Failed to clear quote draft from sessionStorage:", err);
  }
}

/**
 * Persists a submitted quote record in localStorage for offline/dev magic-link viewing
 */
export function saveSubmittedQuoteLocally(record: QuoteDetailRecord): void {
  if (typeof window === "undefined") return;

  try {
    const existingRaw = window.localStorage.getItem(SUBMITTED_QUOTES_KEY);
    const existing: Record<string, QuoteDetailRecord> = existingRaw
      ? JSON.parse(existingRaw)
      : {};

    existing[record.id] = record;
    if (record.quote_number) {
      existing[record.quote_number.toLowerCase()] = record;
    }

    window.localStorage.setItem(SUBMITTED_QUOTES_KEY, JSON.stringify(existing));
  } catch (err) {
    console.warn("Failed to store submitted quote locally:", err);
  }
}

/**
 * Retrieves a locally saved submitted quote by ID or quote number
 */
export function getSubmittedQuoteLocally(idOrNumber: string): QuoteDetailRecord | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(SUBMITTED_QUOTES_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, QuoteDetailRecord>;
    const clean = idOrNumber.trim().toLowerCase();
    return map[idOrNumber] || map[clean] || null;
  } catch (err) {
    console.warn("Failed to read submitted quote locally:", err);
  }

  return null;
}
