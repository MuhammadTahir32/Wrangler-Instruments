/**
 * PDF Blob Download & Preview Utilities
 * Wrangler Surgical Instruments · P6-16
 * Strict TypeScript: Zero `any` policy
 */

import { sanitizePdfText } from "./pdf-theme";

/**
 * Initiates an automatic client-side file download for a generated PDF Uint8Array.
 */
export function downloadPdfBlob(bytes: Uint8Array, filename: string): void {
  if (typeof window === "undefined" || !window.document) {
    return;
  }

  const safeFilename = sanitizePdfText(filename).replace(/[^a-zA-Z0-9._-]/g, "_") || "document.pdf";
  const finalFilename = safeFilename.endsWith(".pdf") ? safeFilename : `${safeFilename}.pdf`;

  // Explicit type copy for web Blob compatibility
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const objectUrl = window.URL.createObjectURL(blob);

  const anchor = window.document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = finalFilename;
  anchor.style.display = "none";
  window.document.body.appendChild(anchor);

  anchor.click();

  // Clean up resource
  window.setTimeout(() => {
    if (anchor.parentNode) {
      anchor.parentNode.removeChild(anchor);
    }
    window.URL.revokeObjectURL(objectUrl);
  }, 1000);
}

/**
 * Opens a generated PDF Uint8Array directly in a new browser tab for preview/inspection.
 */
export function openPdfBlobInNewTab(bytes: Uint8Array): Window | null {
  if (typeof window === "undefined") {
    return null;
  }

  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const objectUrl = window.URL.createObjectURL(blob);
  const win = window.open(objectUrl, "_blank");

  // Keep URL active for the window, revoke after reasonable timeout
  window.setTimeout(() => {
    window.URL.revokeObjectURL(objectUrl);
  }, 60000);

  return win;
}

/**
 * Format currency string for PDF rendering.
 */
export function formatPdfCurrency(amount: number, currency: string = "USD"): string {
  const code = sanitizePdfText(currency).toUpperCase() || "USD";
  const formattedNumber = Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  switch (code) {
    case "USD":
      return `$ ${formattedNumber}`;
    case "EUR":
      return `EUR ${formattedNumber}`;
    case "GBP":
      return `GBP ${formattedNumber}`;
    case "PKR":
      return `PKR ${Math.round(amount || 0).toLocaleString("en-PK")}`;
    default:
      return `${code} ${formattedNumber}`;
  }
}

/**
 * Format human-readable date for PDF headers.
 */
export function formatPdfDate(dateStr?: string): string {
  if (!dateStr) {
    return new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    return sanitizePdfText(dateStr);
  }

  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
