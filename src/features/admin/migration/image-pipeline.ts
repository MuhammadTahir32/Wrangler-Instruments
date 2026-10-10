/**
 * Surgical Instrument Image Normalization Pipeline Engine
 * Wrangler Surgical Instruments · P7-02
 * Matches 01-PRD.md §11.3, PHOTOGRAPHY-AND-SHOOT-LIST.md §3, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import {
  BoundingBox,
  PlateDimension,
  PlateNormalizationOptions,
  CalculatedPlateLayout,
  ResponsiveImageVariant,
  ImagePipelineJob,
  AltTextMetadata,
} from "./image-pipeline-types";
import { generateClinicalAltText, generateStoragePath } from "./alt-text-generator";

/**
 * Standard plate sizes adhering strictly to 4:5 aspect ratio (0.8)
 */
export const STANDARD_PLATE_SIZES: Record<"thumb" | "display" | "zoom", PlateDimension> = {
  thumb: { width: 400, height: 500 },
  display: { width: 800, height: 1000 },
  zoom: { width: 1600, height: 2000 },
};

/**
 * Default calibrated normalization configuration
 */
export const DEFAULT_PLATE_OPTIONS: PlateNormalizationOptions = {
  targetAspectRatio: 4 / 5, // 0.8
  marginPercent: 0.12, // 12% breathing room
  backgroundColor: "#F5F7F7", // Official clinical steel plate neutral
  enableContactShadow: true,
  shadowBlur: 14,
  shadowOffsetY: 8,
  shadowOpacity: 0.16,
  outputFormats: ["image/webp", "image/avif", "image/png"],
};

/**
 * Scans an RGBA pixel array to find the bounding box of the surgical instrument.
 * Filters out transparent pixels and legacy near-white photo backdrops.
 */
export function calculateBoundingBoxFromRgba(
  pixels: Uint8ClampedArray | number[],
  width: number,
  height: number,
  alphaThreshold = 25,
  whiteThreshold = 246
): BoundingBox {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = pixels[idx] ?? 0;
      const g = pixels[idx + 1] ?? 0;
      const b = pixels[idx + 2] ?? 0;
      const a = pixels[idx + 3] ?? 0;

      // Check if pixel is NOT transparent and NOT pure white background
      const isVisible = a > alphaThreshold;
      const isNotWhite = !(r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold);

      if (isVisible && isNotWhite) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // If no content pixels were isolated, fall back to entire frame
  if (maxX < minX || maxY < minY) {
    return {
      minX: 0,
      minY: 0,
      maxX: width - 1,
      maxY: height - 1,
      width,
      height,
    };
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

/**
 * Calculates the exact scaling and centering math required to project an instrument
 * bounding box into a 4:5 plate canvas with the calibrated 12% margin.
 */
export function calculatePlateLayout(
  sourceDim: PlateDimension,
  bbox: BoundingBox,
  targetDim: PlateDimension = STANDARD_PLATE_SIZES.display,
  marginPercent = DEFAULT_PLATE_OPTIONS.marginPercent
): CalculatedPlateLayout {
  // Available usable width and height inside the 12% margins
  const availWidth = targetDim.width * (1 - 2 * marginPercent);
  const availHeight = targetDim.height * (1 - 2 * marginPercent);

  // Scale factor: Fit bounding box entirely within available area without distortion
  const scale = Math.min(availWidth / bbox.width, availHeight / bbox.height);

  // Center coordinates of the bounding box within the source image
  const bboxCenterX = bbox.minX + bbox.width / 2;
  const bboxCenterY = bbox.minY + bbox.height / 2;

  // Target center of the canvas
  const canvasCenterX = targetDim.width / 2;
  const canvasCenterY = targetDim.height / 2;

  // Source drawing offsets so that the bounding box center aligns with canvas center
  const sourceDrawX = canvasCenterX - bboxCenterX * scale;
  const sourceDrawY = canvasCenterY - bboxCenterY * scale;
  const sourceDrawWidth = sourceDim.width * scale;
  const sourceDrawHeight = sourceDim.height * scale;

  return {
    canvasWidth: targetDim.width,
    canvasHeight: targetDim.height,
    sourceDrawX,
    sourceDrawY,
    sourceDrawWidth,
    sourceDrawHeight,
    scale,
    contentBoundingBox: bbox,
    marginPixels: {
      horizontal: targetDim.width * marginPercent,
      vertical: targetDim.height * marginPercent,
    },
  };
}

/**
 * Creates the set of responsive format specs (thumb 400x500, display 800x1000, zoom 1600x2000)
 */
export function createResponsiveVariantsPlan(
  sku: string,
  preferredFormat: "webp" | "avif" | "png" = "webp"
): ResponsiveImageVariant[] {
  const variants: ResponsiveImageVariant[] = [
    {
      label: "thumb",
      format: preferredFormat,
      width: STANDARD_PLATE_SIZES.thumb.width,
      height: STANDARD_PLATE_SIZES.thumb.height,
      fileName: `${sku.toUpperCase()}-thumb-400x500.${preferredFormat}`,
      storagePath: generateStoragePath(sku, "thumb", STANDARD_PLATE_SIZES.thumb, preferredFormat),
    },
    {
      label: "display",
      format: preferredFormat,
      width: STANDARD_PLATE_SIZES.display.width,
      height: STANDARD_PLATE_SIZES.display.height,
      fileName: `${sku.toUpperCase()}-display-800x1000.${preferredFormat}`,
      storagePath: generateStoragePath(sku, "display", STANDARD_PLATE_SIZES.display, preferredFormat),
    },
    {
      label: "zoom",
      format: preferredFormat,
      width: STANDARD_PLATE_SIZES.zoom.width,
      height: STANDARD_PLATE_SIZES.zoom.height,
      fileName: `${sku.toUpperCase()}-zoom-1600x2000.${preferredFormat}`,
      storagePath: generateStoragePath(sku, "zoom", STANDARD_PLATE_SIZES.zoom, preferredFormat),
    },
  ];

  return variants;
}

/**
 * Creates an initialized pipeline job record ready for processing
 */
export function createPipelineJob(
  sku: string,
  originalUrl: string,
  meta: AltTextMetadata,
  productId?: string
): ImagePipelineJob {
  const altText = generateClinicalAltText(meta);
  const variants = createResponsiveVariantsPlan(sku, "webp");

  return {
    id: `job-${sku}-${Date.now()}`,
    productId,
    sku,
    originalUrl,
    status: "idle",
    progress: 0,
    variants,
    altText,
  };
}
