import React, { useState } from "react";
import {
  buildCloudflareImageUrl,
  buildResponsiveSrcSet,
  CloudflareImageOptions,
} from "@/lib/images/cloudflare-images";

export interface CalibratedImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "srcSet" | "loading"> {
  /** Source URL of the image */
  src: string;
  /** Clinical and accessible descriptive alt text */
  alt: string;
  /** Explicit width to avoid Cumulative Layout Shift (CLS) */
  width?: number;
  /** Explicit height to avoid Cumulative Layout Shift (CLS) */
  height?: number;
  /**
   * Aspect ratio token or ratio number (default DIN 4:5 = 0.8)
   * Example: '4/5', '16/9', '1/1', 0.8
   */
  aspectRatio?: string | number;
  /** Whether this is a high-priority Above-The-Fold (LCP) element */
  priority?: boolean;
  /** Responsive sizes attribute string */
  sizes?: string;
  /** Image object-fit strategy */
  fit?: CloudflareImageOptions["fit"];
  /** Quality compression parameter (1-100) */
  quality?: number;
  /** Custom fallback element to render if image fails to load */
  fallback?: React.ReactNode;
  /** Optional SKU for clinical plate specimen branding */
  sku?: string;
  /** Extra container class */
  containerClassName?: string;
}

/**
 * CalibratedImage
 *
 * Production-grade responsive image component adhering to the "Calibrated" brand theme.
 * Guarantees zero Cumulative Layout Shift (CLS = 0) through explicit dimension reservation,
 * high-efficiency format negotiation (AVIF / WebP), and LCP preloading priority hints.
 */
export function CalibratedImage({
  src,
  alt,
  width = 800,
  height,
  aspectRatio = "4/5",
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw",
  fit = "contain",
  quality = 80,
  fallback,
  sku,
  className = "",
  containerClassName = "",
  onLoad,
  onError,
  ...rest
}: CalibratedImageProps): React.JSX.Element {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Compute numeric aspect ratio
  const numericAspect =
    typeof aspectRatio === "number"
      ? aspectRatio
      : aspectRatio === "4/5"
      ? 4 / 5
      : aspectRatio === "16/9"
      ? 16 / 9
      : aspectRatio === "1/1"
      ? 1
      : 4 / 5;

  const computedHeight = height ?? Math.round(width / numericAspect);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>): void => {
    setHasError(true);
    onError?.(e);
  };

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>): void => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  // If broken or empty source, render calibrated technical plate fallback
  if (hasError || !src) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div
        data-testid="calibrated-image-fallback"
        className={`relative flex flex-col items-center justify-center p-4 select-none bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-center ${containerClassName}`}
        style={{
          aspectRatio: typeof aspectRatio === "string" ? aspectRatio : `${numericAspect}`,
          width: width ? `${width}px` : "100%",
          maxWidth: "100%",
        }}
        role="img"
        aria-label={`Placeholder specimen for ${alt || "surgical instrument"}`}
      >
        <div className="w-12 h-12 rounded-full border border-dashed border-[var(--color-steel-300)] flex items-center justify-center text-[var(--color-steel-400)] mb-2">
          <span className="font-mono text-[10px] text-[var(--color-steel-500)]">
            {typeof aspectRatio === "string" ? aspectRatio : "4:5"}
          </span>
        </div>
        <span className="font-mono text-xs text-[var(--color-steel-600)] font-medium">
          [ Calibrated Specimen Plate ]
        </span>
        {sku && (
          <span className="font-mono text-[10px] text-[var(--color-steel-500)] mt-0.5 font-semibold">
            SKU: {sku}
          </span>
        )}
        <span className="font-mono text-[10px] text-[var(--color-steel-400)] mt-0.5">
          DIN EN ISO 7153-1 · Steel Neutral
        </span>
      </div>
    );
  }

  // Pre-generate Cloudflare-optimized responsive srcset for AVIF, WebP, and auto
  const avifSrcSet = buildResponsiveSrcSet(src, [360, 480, 720, 960, 1200, 1600], {
    format: "avif",
    fit,
    quality,
  });

  const webpSrcSet = buildResponsiveSrcSet(src, [360, 480, 720, 960, 1200, 1600], {
    format: "webp",
    fit,
    quality,
  });

  const fallbackSrc = buildCloudflareImageUrl(src, {
    width,
    height: computedHeight,
    fit,
    quality,
    format: "auto",
  });

  return (
    <div
      data-testid="calibrated-image-wrapper"
      className={`relative overflow-hidden ${containerClassName}`}
      style={{
        aspectRatio: typeof aspectRatio === "string" ? aspectRatio : `${numericAspect}`,
      }}
    >
      {/* Zero-CLS layout placeholder shimmer (fades out once image arrives) */}
      {!isLoaded && (
        <div
          data-testid="calibrated-image-placeholder"
          className="absolute inset-0 bg-[var(--color-steel-100)] animate-pulse pointer-events-none"
          aria-hidden="true"
        />
      )}

      <picture>
        {/* Next-gen AVIF stream */}
        {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}

        {/* High-efficiency WebP stream */}
        {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />}

        {/* Canonical fallback img */}
        <img
          src={fallbackSrc}
          alt={alt}
          width={width}
          height={computedHeight}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-${fit} transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${className}`}
          {...rest}
        />
      </picture>
    </div>
  );
}
