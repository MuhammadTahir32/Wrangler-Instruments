/**
 * Cloudflare Image Resizing & Responsive URL Utility
 * Wrangler Surgical Instruments · P10-01
 * Strict TypeScript: Zero `any` policy
 *
 * Implements high-performance edge image transformation URL generation,
 * format negotiation (AVIF / WebP / auto), responsive srcset building,
 * and zero-CLS dimension calculations matching 01-PRD.md §15.4 and 02-BRAND-THEME.md.
 */

export interface CloudflareImageOptions {
  /** Target width in pixels */
  width?: number;
  /** Target height in pixels */
  height?: number;
  /** Compression quality (1-100, default 80; 85 for hero, 75 for thumbnails) */
  quality?: number;
  /** Output format negotiation */
  format?: "auto" | "avif" | "webp" | "json";
  /** Resizing fit strategy */
  fit?: "cover" | "contain" | "scale-down" | "crop" | "pad";
  /** Device pixel ratio multiplier (1, 2) */
  dpr?: number;
  /** Background color for padded images in hex format without # (e.g. "F5F7F7") */
  background?: string;
  /** Strip image metadata for maximum payload savings */
  metadata?: "keep" | "copyright" | "none";
}

export interface ResponsiveImageAttributes {
  src: string;
  srcSet: string;
  sizes: string;
  width: number;
  height: number;
  loading: "eager" | "lazy";
  fetchPriority: "high" | "low" | "auto";
  decoding: "async" | "sync" | "auto";
}

/**
 * Standard breakpoints for responsive instrument plates and hero containers
 */
export const STANDARD_IMAGE_WIDTHS = [360, 480, 720, 960, 1200, 1600, 1920] as const;

/**
 * Default sizes attribute for catalog specimen cards (4:5 DIN aspect ratio)
 */
export const DEFAULT_CATALOG_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw";

/**
 * Generates an edge-optimized Cloudflare Image Resizing URL.
 *
 * Example:
 *   buildCloudflareImageUrl('/images/hero/hero-bg-1.jpg', { width: 1280, format: 'auto', quality: 80 })
 *   => '/cdn-cgi/image/width=1280,quality=80,format=auto,fit=contain/images/hero/hero-bg-1.jpg'
 */
export function buildCloudflareImageUrl(
  url: string,
  options: CloudflareImageOptions = {}
): string {
  if (!url || typeof url !== "string") {
    return "";
  }

  const trimmed = url.trim();

  // Do not transform SVGs, data URIs, or empty strings
  if (
    trimmed.startsWith("data:") ||
    trimmed.endsWith(".svg") ||
    trimmed.includes(".svg?") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  // If already a Cloudflare Image URL, don't double wrap
  if (trimmed.includes("/cdn-cgi/image/")) {
    return trimmed;
  }

  const params: string[] = [];

  if (options.width && options.width > 0) {
    params.push(`width=${Math.round(options.width)}`);
  }
  if (options.height && options.height > 0) {
    params.push(`height=${Math.round(options.height)}`);
  }
  if (options.quality && options.quality > 0 && options.quality <= 100) {
    params.push(`quality=${Math.round(options.quality)}`);
  } else {
    params.push("quality=80");
  }

  const format = options.format || "auto";
  params.push(`format=${format}`);

  const fit = options.fit || "contain";
  params.push(`fit=${fit}`);

  if (options.dpr && options.dpr > 1) {
    params.push(`dpr=${options.dpr}`);
  }

  if (options.background) {
    const cleanBg = options.background.replace("#", "");
    params.push(`background=${cleanBg}`);
  }

  const metadata = options.metadata || "none";
  params.push(`metadata=${metadata}`);

  // Normalize path: ensure single leading slash for relative assets
  const cleanPath = trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : trimmed.startsWith("/")
    ? trimmed.substring(1)
    : trimmed;

  return `/cdn-cgi/image/${params.join(",")}/${cleanPath}`;
}

/**
 * Builds a responsive `srcSet` string for an image source across specified width increments.
 */
export function buildResponsiveSrcSet(
  url: string,
  widths: readonly number[] = STANDARD_IMAGE_WIDTHS,
  options: Omit<CloudflareImageOptions, "width"> = {}
): string {
  if (!url || typeof url !== "string") {
    return "";
  }

  const trimmed = url.trim();

  // SVGs are vector and do not require resolution srcset
  if (
    trimmed.startsWith("data:") ||
    trimmed.endsWith(".svg") ||
    trimmed.includes(".svg?") ||
    trimmed.startsWith("blob:")
  ) {
    return "";
  }

  return widths
    .map((w) => {
      const transformedUrl = buildCloudflareImageUrl(trimmed, {
        ...options,
        width: w,
      });
      return `${transformedUrl} ${w}w`;
    })
    .join(", ");
}

/**
 * Computes calibrated HTML attributes ensuring zero Cumulative Layout Shift (CLS)
 * and optimal priority hints for LCP assets.
 */
export function getResponsiveImageAttributes(
  url: string,
  config: {
    widths?: readonly number[];
    defaultWidth?: number;
    defaultHeight?: number;
    aspectRatio?: number; // e.g. 4/5 = 0.8
    sizes?: string;
    fit?: CloudflareImageOptions["fit"];
    quality?: number;
    format?: CloudflareImageOptions["format"];
    priority?: boolean;
  } = {}
): ResponsiveImageAttributes {
  const {
    widths = [400, 800, 1200, 1600],
    defaultWidth = 800,
    aspectRatio = 4 / 5, // Calibrated standard 4:5
    sizes = DEFAULT_CATALOG_SIZES,
    fit = "contain",
    quality = 80,
    format = "auto",
    priority = false,
  } = config;

  const defaultHeight =
    config.defaultHeight ?? Math.round(defaultWidth / aspectRatio);

  const src = buildCloudflareImageUrl(url, {
    width: defaultWidth,
    height: defaultHeight,
    fit,
    quality,
    format,
  });

  const srcSet = buildResponsiveSrcSet(url, widths, {
    height: Math.round(defaultWidth / aspectRatio),
    fit,
    quality,
    format,
  });

  return {
    src,
    srcSet,
    sizes,
    width: defaultWidth,
    height: defaultHeight,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : "auto",
    decoding: "async",
  };
}
