/**
 * Supabase Storage Utilities & Policy Enforcers
 * Parent PRD: 01-PRD.md (§8, §12) · Implementation Plan: 03-IMPLEMENTATION-PLAN.md (§7.4)
 */

export const STORAGE_BUCKETS = {
  productMedia: "product-media",
  documents: "documents",
  quoteAttachments: "quote-attachments",
  avatars: "avatars",
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export const STORAGE_LIMITS = {
  [STORAGE_BUCKETS.productMedia]: 10 * 1024 * 1024, // 10 MB
  [STORAGE_BUCKETS.documents]: 25 * 1024 * 1024, // 25 MB
  [STORAGE_BUCKETS.quoteAttachments]: 50 * 1024 * 1024, // 50 MB
  [STORAGE_BUCKETS.avatars]: 2 * 1024 * 1024, // 2 MB
} as const;

export const STORAGE_ALLOWED_MIME_TYPES: Record<StorageBucket, string[]> = {
  [STORAGE_BUCKETS.productMedia]: [
    "image/webp",
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/svg+xml",
  ],
  [STORAGE_BUCKETS.documents]: ["application/pdf"],
  [STORAGE_BUCKETS.quoteAttachments]: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/zip",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  [STORAGE_BUCKETS.avatars]: ["image/jpeg", "image/png", "image/webp"],
};

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates file size and MIME type against the target bucket policy
 */
export function validateStorageFile(
  bucket: StorageBucket,
  file: { size: number; type: string }
): FileValidationResult {
  const maxBytes = STORAGE_LIMITS[bucket];
  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `File size exceeds the ${maxMb} MB limit for ${bucket}.`,
    };
  }

  const allowedTypes = STORAGE_ALLOWED_MIME_TYPES[bucket];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type '${file.type}' is not permitted in ${bucket}.`,
    };
  }

  return { valid: true };
}

/**
 * Generates canonical, sanitized storage paths
 */
export function buildProductMediaPath(productId: string, filename: string): string {
  const sanitized = filename.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
  return `products/${productId}/${sanitized}`;
}

export function buildDocumentPath(productId: string, filename: string): string {
  const sanitized = filename.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
  return `products/${productId}/${sanitized}`;
}

export function buildQuoteAttachmentPath(quoteId: string, filename: string): string {
  const sanitized = filename.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
  const uniquePrefix = Date.now().toString(36);
  return `quotes/${quoteId}/${uniquePrefix}-${sanitized}`;
}

/**
 * Constructs the public asset URL for public buckets
 */
export function getPublicStorageUrl(bucket: StorageBucket, path: string): string {
  const baseUrl = (typeof process !== "undefined" ? process.env.VITE_SUPABASE_URL : "") || "";
  const cleanedPath = path.replace(/^\/+/, "");
  return `${baseUrl}/storage/v1/object/public/${bucket}/${cleanedPath}`;
}
