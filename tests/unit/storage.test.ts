import { describe, it, expect } from "vitest";
import {
  STORAGE_BUCKETS,
  validateStorageFile,
  buildProductMediaPath,
  buildQuoteAttachmentPath,
  getPublicStorageUrl,
} from "@/lib/storage";

describe("Storage Buckets, MIME Restrictions & Path Builders", () => {
  it("validates allowed image uploads for product-media bucket", () => {
    const validWebp = { size: 2 * 1024 * 1024, type: "image/webp" };
    expect(validateStorageFile(STORAGE_BUCKETS.productMedia, validWebp).valid).toBe(true);

    const oversizedImage = { size: 12 * 1024 * 1024, type: "image/webp" };
    const overResult = validateStorageFile(STORAGE_BUCKETS.productMedia, oversizedImage);
    expect(overResult.valid).toBe(false);
    expect(overResult.error).toContain("exceeds the 10 MB limit");

    const invalidExecutable = { size: 100 * 1024, type: "application/x-msdownload" };
    const exeResult = validateStorageFile(STORAGE_BUCKETS.productMedia, invalidExecutable);
    expect(exeResult.valid).toBe(false);
    expect(exeResult.error).toContain("not permitted");
  });

  it("enforces strict PDF-only rules for regulatory documents bucket", () => {
    const validPdf = { size: 5 * 1024 * 1024, type: "application/pdf" };
    expect(validateStorageFile(STORAGE_BUCKETS.documents, validPdf).valid).toBe(true);

    const illegalDoc = { size: 2 * 1024 * 1024, type: "text/html" };
    expect(validateStorageFile(STORAGE_BUCKETS.documents, illegalDoc).valid).toBe(false);
  });

  it("permits broad technical documents and archives for quote attachments", () => {
    const validZip = { size: 15 * 1024 * 1024, type: "application/zip" };
    expect(validateStorageFile(STORAGE_BUCKETS.quoteAttachments, validZip).valid).toBe(true);

    const validWord = {
      size: 4 * 1024 * 1024,
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    expect(validateStorageFile(STORAGE_BUCKETS.quoteAttachments, validWord).valid).toBe(true);
  });

  it("sanitizes filenames and generates deterministic paths", () => {
    const mediaPath = buildProductMediaPath(
      "prod-123",
      "Mayo Scissors (14.5 cm) - Satin.WEBP"
    );
    expect(mediaPath).toBe("products/prod-123/mayo-scissors--14.5-cm----satin.webp");

    const quotePath = buildQuoteAttachmentPath("rfq-99", "Tender Specs [v1].PDF");
    expect(quotePath).toMatch(/^quotes\/rfq-99\/[a-z0-9]+-tender-specs--v1-.pdf$/);
  });

  it("constructs proper public storage endpoint URLs", () => {
    const url = getPublicStorageUrl(STORAGE_BUCKETS.productMedia, "products/123/scissor.webp");
    expect(url).toContain("/storage/v1/object/public/product-media/products/123/scissor.webp");
  });
});
