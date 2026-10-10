/**
 * Surgical Instrument Alt-Text & Storage Path Generator
 * Wrangler Surgical Instruments · P7-02
 * Matches 01-PRD.md §11.3 & §12.5 and WCAG 2.2 AA (1.1.1 Non-text Content)
 * Strict TypeScript: Zero `any` policy
 */

import { AltTextMetadata } from "./image-pipeline-types";

/**
 * Generates clinical, accessible, and SEO-rich alt text for surgical instrument images.
 * Adheres to medical device catalog standards (DIN / ISO 13485 / EU MDR).
 */
export function generateClinicalAltText(meta: AltTextMetadata): string {
  const parts: string[] = [];

  // 1. Perspective prefix
  const perspectiveMap: Record<NonNullable<AltTextMetadata["photoType"]>, string> = {
    hero: "Calibrated catalog plate view of",
    detail: "High-resolution close-up detail of",
    profile: "Lateral profile elevation view of",
    tip: "Precision working jaw and tip view of",
    scale: "Dimensional scale and metric ruler inspection view of",
  };

  const perspective = meta.photoType ? perspectiveMap[meta.photoType] : "Calibrated catalog plate view of";

  // 2. Instrument name with SKU
  const cleanName = meta.name.trim();
  const skuTag = meta.sku ? `(${meta.sku})` : "";
  parts.push(`${perspective} ${cleanName} ${skuTag}`.trim());

  // 3. Dimensional specs
  if (meta.lengthMm && meta.lengthMm > 0) {
    const inchStr = meta.lengthInch ? ` / ${meta.lengthInch.toFixed(1)}" inch` : "";
    parts.push(`Length: ${meta.lengthMm} mm${inchStr}`);
  }

  // 4. Material & metallurgy
  const materialGrade = meta.material || meta.grade || "Surgical Grade AISI 420 Stainless Steel";
  const finish = meta.finish || "Satin Anti-Glare Finish";
  parts.push(`${materialGrade} with ${finish}`);

  // 5. Regulatory compliance
  if (meta.certifications && meta.certifications.length > 0) {
    const certString = meta.certifications.slice(0, 2).join(" & ");
    parts.push(`Conforms to ${certString}`);
  } else {
    parts.push("Conforms to ISO 13485:2016 & CE Medical Device Directives");
  }

  // 6. Manufacturer branding attribution
  parts.push("Manufactured by Wrangler Surgical Instruments");

  return parts.join(" · ");
}

/**
 * Builds a standardized, normalized storage path for Supabase Storage (product-media bucket)
 * Format: products/{cleanSku}/{cleanSku}-{variant}-{dimensions}.{format}
 */
export function generateStoragePath(
  sku: string,
  variant: "thumb" | "display" | "zoom",
  dimensions: { width: number; height: number },
  format: "webp" | "avif" | "png" = "webp"
): string {
  const sanitizedSku = (sku || "UNKNOWN_SKU")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "-");

  const fileName = `${sanitizedSku}-${variant}-${dimensions.width}x${dimensions.height}.${format}`;
  return `products/${sanitizedSku}/${fileName}`;
}
