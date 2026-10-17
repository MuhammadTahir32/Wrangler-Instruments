/**
 * Image Optimization & LCP Performance Test Suite
 * Wrangler Surgical Instruments · P10-01
 * Strict TypeScript: Zero `any` policy
 *
 * Verifies Cloudflare image transformations, responsive srcset building,
 * zero-CLS intrinsic dimensions, hero LCP preloading, and <CalibratedImage /> rendering.
 */

import React from "react";
import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  buildCloudflareImageUrl,
  buildResponsiveSrcSet,
  getResponsiveImageAttributes,
} from "@/lib/images/cloudflare-images";
import { CalibratedImage } from "@/components/ui/CalibratedImage";

describe("Image Optimization & LCP Pipeline (P10-01)", () => {
  describe("Cloudflare Edge Image Transformation Builder", () => {
    it("generates correct Cloudflare resizing parameters for relative URLs", () => {
      const url = "/images/hero/hero-bg-1.jpg";
      const transformed = buildCloudflareImageUrl(url, {
        width: 1280,
        height: 720,
        quality: 85,
        format: "auto",
        fit: "cover",
      });

      expect(transformed).toContain("/cdn-cgi/image/");
      expect(transformed).toContain("width=1280");
      expect(transformed).toContain("height=720");
      expect(transformed).toContain("quality=85");
      expect(transformed).toContain("format=auto");
      expect(transformed).toContain("fit=cover");
      expect(transformed).toContain("images/hero/hero-bg-1.jpg");
    });

    it("applies default quality=80, format=auto, and fit=contain if unspecified", () => {
      const url = "/products/wr-101-120.jpg";
      const transformed = buildCloudflareImageUrl(url, { width: 400 });

      expect(transformed).toContain("width=400");
      expect(transformed).toContain("quality=80");
      expect(transformed).toContain("format=auto");
      expect(transformed).toContain("fit=contain");
      expect(transformed).toContain("metadata=none");
    });

    it("bypasses vector SVGs and data URIs without rewriting", () => {
      const svgUrl = "/brand/wrangler-logo.svg";
      const dataUri =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      expect(buildCloudflareImageUrl(svgUrl, { width: 500 })).toBe(svgUrl);
      expect(buildCloudflareImageUrl(dataUri, { width: 500 })).toBe(dataUri);
    });

    it("does not double-encode already transformed Cloudflare image URLs", () => {
      const existing = "/cdn-cgi/image/width=800,quality=80/products/sample.jpg";
      expect(buildCloudflareImageUrl(existing, { width: 1200 })).toBe(existing);
    });
  });

  describe("Responsive SrcSet Generator", () => {
    it("builds comma-separated srcset matching specified width descriptors", () => {
      const url = "/products/metzenbaum-scissors.jpg";
      const widths = [400, 800, 1200];
      const srcSet = buildResponsiveSrcSet(url, widths, { format: "webp", quality: 80 });

      expect(srcSet).toContain("400w");
      expect(srcSet).toContain("800w");
      expect(srcSet).toContain("1200w");
      expect(srcSet).toContain("format=webp");
    });

    it("returns empty string for SVG assets", () => {
      const svgUrl = "/brand/wrangler-symbol.svg";
      expect(buildResponsiveSrcSet(svgUrl, [400, 800])).toBe("");
    });
  });

  describe("Zero-CLS Responsive Image Attributes Engine", () => {
    it("calculates exact 4:5 DIN dimensions to prevent Cumulative Layout Shift", () => {
      const attrs = getResponsiveImageAttributes("/products/forceps.jpg", {
        defaultWidth: 800,
        aspectRatio: 4 / 5,
        priority: false,
      });

      expect(attrs.width).toBe(800);
      expect(attrs.height).toBe(1000); // 800 / 0.8 = 1000
      expect(attrs.loading).toBe("lazy");
      expect(attrs.fetchPriority).toBe("auto");
      expect(attrs.decoding).toBe("async");
    });

    it("applies eager loading and high fetchpriority for LCP above-the-fold assets", () => {
      const attrs = getResponsiveImageAttributes("/images/hero/hero-bg-1.jpg", {
        defaultWidth: 1920,
        defaultHeight: 1071,
        priority: true,
      });

      expect(attrs.loading).toBe("eager");
      expect(attrs.fetchPriority).toBe("high");
      expect(attrs.decoding).toBe("async");
    });
  });

  describe("<CalibratedImage /> Component", () => {
    it("renders picture tag with modern AVIF and WebP sources", () => {
      render(
        <CalibratedImage
          src="/products/specimen-adson.jpg"
          alt="Adson Tissue Forceps Calibrated Plate"
          width={400}
          height={500}
          sku="WR-101-120"
        />
      );

      const picture = screen.getByTestId("calibrated-image-wrapper").querySelector("picture");
      expect(picture).toBeInTheDocument();

      const sources = picture?.querySelectorAll("source");
      expect(sources?.length).toBe(2);
      expect(sources?.[0]).toHaveAttribute("type", "image/avif");
      expect(sources?.[1]).toHaveAttribute("type", "image/webp");

      const img = screen.getByAltText("Adson Tissue Forceps Calibrated Plate");
      expect(img).toHaveAttribute("width", "400");
      expect(img).toHaveAttribute("height", "500");
      expect(img).toHaveAttribute("loading", "lazy");
    });

    it("sets eager loading and high priority when priority=true (LCP candidate)", () => {
      render(
        <CalibratedImage
          src="/images/hero/hero-bg-1.jpg"
          alt="Hero Forge Background"
          width={1920}
          height={1071}
          priority={true}
        />
      );

      const img = screen.getByAltText("Hero Forge Background");
      expect(img).toHaveAttribute("loading", "eager");
      expect(img).toHaveAttribute("fetchpriority", "high");
    });

    it("shows layout placeholder shimmer prior to image load", () => {
      render(
        <CalibratedImage
          src="/products/specimen-knife.jpg"
          alt="Scalpel Blade Handle"
        />
      );

      expect(screen.getByTestId("calibrated-image-placeholder")).toBeInTheDocument();

      const img = screen.getByAltText("Scalpel Blade Handle");
      fireEvent.load(img);

      expect(screen.queryByTestId("calibrated-image-placeholder")).not.toBeInTheDocument();
      expect(img.className).toContain("opacity-100");
    });

    it("falls back to Calibrated Specimen Plate with DIN ISO badge on error", () => {
      render(
        <CalibratedImage
          src="/products/broken-image.jpg"
          alt="Nonexistent Retractor"
          sku="WR-RET-999"
        />
      );

      const img = screen.getByAltText("Nonexistent Retractor");
      fireEvent.error(img);

      expect(screen.getByTestId("calibrated-image-fallback")).toBeInTheDocument();
      expect(screen.getByText("[ Calibrated Specimen Plate ]")).toBeInTheDocument();
      expect(screen.getByText("SKU: WR-RET-999")).toBeInTheDocument();
      expect(screen.getByText(/DIN EN ISO 7153-1/)).toBeInTheDocument();
    });
  });

  describe("Hero Image Production Assets & HTML Preloads", () => {
    it("verifies optimized responsive variants exist and achieve >85% payload savings", () => {
      const heroDir = path.resolve(process.cwd(), "public/images/hero");
      const sizes = [1920, 1280, 768];

      for (let i = 1; i <= 4; i++) {
        sizes.forEach((w) => {
          const filePath = path.join(heroDir, `hero-bg-${i}-${w}.jpg`);
          expect(fs.existsSync(filePath)).toBe(true);

          const stat = fs.statSync(filePath);
          // 1920w file must be under 200 KB (original was ~2,500 KB)
          expect(stat.size).toBeLessThan(200 * 1024);
        });
      }
    });

    it("verifies index.html has critical preloads for hero LCP image and fonts", () => {
      const htmlPath = path.resolve(process.cwd(), "index.html");
      const htmlContent = fs.readFileSync(htmlPath, "utf-8");

      // Verify font preloads
      expect(htmlContent).toContain("inter-tight-latin-400-normal.woff2");
      expect(htmlContent).toContain("inter-tight-latin-600-normal.woff2");
      expect(htmlContent).toContain("jetbrains-mono-latin-500-normal.woff2");

      // Verify LCP hero image preload with high priority
      expect(htmlContent).toContain('rel="preload"');
      expect(htmlContent).toContain('as="image"');
      expect(htmlContent).toContain("hero-bg-1-1920.jpg");
      expect(htmlContent).toContain('fetchpriority="high"');
    });
  });
});
