/**
 * Image Pipeline Unit Tests
 * Wrangler Surgical Instruments · P7-02
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import {
  calculateBoundingBoxFromRgba,
  calculatePlateLayout,
  createResponsiveVariantsPlan,
  STANDARD_PLATE_SIZES,
  DEFAULT_PLATE_OPTIONS,
} from "@/features/admin/migration/image-pipeline";
import {
  generateClinicalAltText,
  generateStoragePath,
} from "@/features/admin/migration/alt-text-generator";
import { AltTextMetadata } from "@/features/admin/migration/image-pipeline-types";

describe("Image Normalization Pipeline (P7-02)", () => {
  describe("Bounding Box Calculator (calculateBoundingBoxFromRgba)", () => {
    it("detects tight bounds for a non-white object centered in frame", () => {
      const width = 10;
      const height = 10;
      // 10x10 white canvas
      const pixels = new Uint8ClampedArray(width * height * 4).fill(255);

      // Place a 4x4 dark steel object at (3,2) to (6,5)
      for (let y = 2; y <= 5; y++) {
        for (let x = 3; x <= 6; x++) {
          const idx = (y * width + x) * 4;
          pixels[idx] = 60; // Dark grey
          pixels[idx + 1] = 65;
          pixels[idx + 2] = 70;
          pixels[idx + 3] = 255;
        }
      }

      const bbox = calculateBoundingBoxFromRgba(pixels, width, height);

      expect(bbox.minX).toBe(3);
      expect(bbox.maxX).toBe(6);
      expect(bbox.minY).toBe(2);
      expect(bbox.maxY).toBe(5);
      expect(bbox.width).toBe(4);
      expect(bbox.height).toBe(4);
    });

    it("falls back to full canvas if image is completely white or empty", () => {
      const width = 8;
      const height = 8;
      const whitePixels = new Uint8ClampedArray(width * height * 4).fill(255);

      const bbox = calculateBoundingBoxFromRgba(whitePixels, width, height);
      expect(bbox.minX).toBe(0);
      expect(bbox.maxX).toBe(7);
      expect(bbox.minY).toBe(0);
      expect(bbox.maxY).toBe(7);
      expect(bbox.width).toBe(8);
      expect(bbox.height).toBe(8);
    });
  });

  describe("Plate Layout Math (calculatePlateLayout)", () => {
    it("preserves 4:5 aspect ratio and scales within 12% margins", () => {
      const sourceDim = { width: 1000, height: 1000 };
      // Bounding box of a wide instrument: 800w x 200h
      const bbox = {
        minX: 100,
        minY: 400,
        maxX: 899,
        maxY: 599,
        width: 800,
        height: 200,
      };

      const targetDim = STANDARD_PLATE_SIZES.display; // 800 x 1000
      const layout = calculatePlateLayout(sourceDim, bbox, targetDim, DEFAULT_PLATE_OPTIONS.marginPercent);

      expect(layout.canvasWidth).toBe(800);
      expect(layout.canvasHeight).toBe(1000);
      expect(layout.canvasWidth / layout.canvasHeight).toBe(0.8); // 4:5

      // 12% margin on 800w = 96px margin each side -> usable width = 800 - 192 = 608px
      const expectedAvailWidth = 800 * 0.76;
      // Scaled width should match available width exactly for a wide instrument
      const scaledBboxWidth = bbox.width * layout.scale;
      expect(Math.round(scaledBboxWidth)).toBe(Math.round(expectedAvailWidth));

      // Instrument must not overflow vertical available bounds
      const scaledBboxHeight = bbox.height * layout.scale;
      expect(scaledBboxHeight).toBeLessThan(1000 * 0.76);
    });

    it("centers an instrument vertically and horizontally inside target canvas", () => {
      const sourceDim = { width: 500, height: 500 };
      const bbox = {
        minX: 200,
        minY: 200,
        maxX: 299,
        maxY: 299,
        width: 100,
        height: 100,
      };

      const targetDim = { width: 400, height: 500 }; // 4:5
      const layout = calculatePlateLayout(sourceDim, bbox, targetDim, 0.1);

      // Center of bounding box in source is (250, 250)
      // When scaled and drawn at (sourceDrawX, sourceDrawY), point (250, 250) must end up at canvas center (200, 250)
      const transformedCenterX = layout.sourceDrawX + 250 * layout.scale;
      const transformedCenterY = layout.sourceDrawY + 250 * layout.scale;

      expect(Math.round(transformedCenterX)).toBe(200);
      expect(Math.round(transformedCenterY)).toBe(250);
    });
  });

  describe("Alt-Text Generation (generateClinicalAltText)", () => {
    it("generates full clinical hero alt-text with SKU, dimensions and certificates", () => {
      const meta: AltTextMetadata = {
        sku: "WR-SC-001",
        name: "Metzenbaum Dissecting Scissors 145mm Curved",
        lengthMm: 145,
        lengthInch: 5.7,
        material: "AISI 420 Stainless Steel",
        finish: "Satin Anti-Glare",
        certifications: ["ISO 13485:2016", "EU MDR 2017/745 Class Ir"],
        photoType: "hero",
      };

      const alt = generateClinicalAltText(meta);

      expect(alt).toContain("Calibrated catalog plate view of Metzenbaum Dissecting Scissors 145mm Curved (WR-SC-001)");
      expect(alt).toContain("Length: 145 mm / 5.7\" inch");
      expect(alt).toContain("AISI 420 Stainless Steel with Satin Anti-Glare");
      expect(alt).toContain("Conforms to ISO 13485:2016 & EU MDR 2017/745 Class Ir");
      expect(alt).toContain("Manufactured by Wrangler Surgical Instruments");
    });

    it("generates precision tip view alt-text for close-ups", () => {
      const meta: AltTextMetadata = {
        sku: "WR-NH-002",
        name: "Mayo-Hegar Needle Holder TC Gold",
        lengthMm: 180,
        lengthInch: 7.0,
        photoType: "tip",
      };

      const alt = generateClinicalAltText(meta);
      expect(alt).toContain("Precision working jaw and tip view of Mayo-Hegar Needle Holder TC Gold (WR-NH-002)");
    });
  });

  describe("Responsive Variant Planning (createResponsiveVariantsPlan & generateStoragePath)", () => {
    it("creates thumb, display, and zoom variants conforming to 4:5 aspect ratio", () => {
      const variants = createResponsiveVariantsPlan("WR-101-120", "webp");

      expect(variants).toHaveLength(3);
      expect(variants[0].label).toBe("thumb");
      expect(variants[0].width).toBe(400);
      expect(variants[0].height).toBe(500);

      expect(variants[1].label).toBe("display");
      expect(variants[1].width).toBe(800);
      expect(variants[1].height).toBe(1000);

      expect(variants[2].label).toBe("zoom");
      expect(variants[2].width).toBe(1600);
      expect(variants[2].height).toBe(2000);

      for (const v of variants) {
        expect(v.width / v.height).toBe(0.8); // 4:5
        expect(v.storagePath).toMatch(/^products\/WR-101-120\//);
      }
    });

    it("sanitizes SKU for clean cloud storage paths", () => {
      const path = generateStoragePath("wr 101/120#special", "display", { width: 800, height: 1000 }, "webp");
      expect(path).toBe("products/WR-101-120-SPECIAL/WR-101-120-SPECIAL-display-800x1000.webp");
    });
  });
});
