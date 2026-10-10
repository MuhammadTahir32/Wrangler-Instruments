/**
 * Surgical Instrument Name & Dimension Normalizer
 * Wrangler Surgical Instruments · P7-01
 * Strict TypeScript: Zero `any` policy
 */

/**
 * Result of surgical dimension analysis
 */
export interface DimensionExtraction {
  lengthMm?: number;
  lengthInch?: number;
  extractedPattern?: string;
}

/**
 * Surgical instrument families recognized by the clinical classifier
 */
export const SURGICAL_FAMILIES = [
  "Adson",
  "Metzenbaum",
  "Mayo-Hegar",
  "Mayo",
  "Halsted",
  "Kelly",
  "Crile",
  "Weitlaner",
  "Freer",
  "Alexander",
  "Babcock",
  "Allis",
  "DeBakey",
  "Cushing",
  "Castroviejo",
  "Lister",
  "Iris",
  "Stevens",
  "Potts-Smith",
  "Micro-Adson",
  "Foerster",
  "Backhaus",
  "Volkmann",
  "Langenbeck",
  "Senn-Mueller",
  "Kocher",
  "Doyen",
  "Rochester-Pean",
  "SUSI",
  "Cantabra",
] as const;

/**
 * Normalizes dirty WooCommerce HTML titles, entities, and excessive whitespace
 */
export function normalizeSurgicalName(rawName: string): string {
  if (!rawName) return "";

  let cleaned = rawName
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8212;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/\s+/g, " ")
    .trim();

  // Remove redundant trailing catalog tags like "- Wrangler Surgical" or "| Sialkot"
  cleaned = cleaned
    .replace(/\s*[-–|]\s*Wrangler\s*(Surgical)?.*$/i, "")
    .replace(/\s*[-–|]\s*Made in Pakistan.*$/i, "")
    .trim();

  return cleaned;
}

/**
 * Generates an SEO-safe canonical URL slug for surgical instruments
 */
export function generateProductSlug(name: string, sku?: string): string {
  const base = name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();

  if (sku) {
    const cleanSku = sku.toLowerCase().replace(/[^a-z0-9-]/g, "");
    // If slug doesn't already contain the SKU suffix, append for uniqueness
    if (!base.includes(cleanSku)) {
      return `${base}-${cleanSku}`.replace(/-+/g, "-");
    }
  }

  return base;
}

/**
 * Extracts length in both metric millimeters and imperial inches from instrument title/specs
 */
export function extractInstrumentDimensions(
  text: string
): DimensionExtraction {
  if (!text) return {};

  // 1. Check metric millimeters (e.g. "120mm", "145 mm", "200 MM")
  const mmMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:mm|millimeter|millimeters)\b/i);
  if (mmMatch && mmMatch[1]) {
    const mm = parseFloat(mmMatch[1]);
    if (mm > 0 && mm <= 1000) {
      const inches = Math.round((mm / 25.4) * 10) / 10;
      return {
        lengthMm: mm,
        lengthInch: inches,
        extractedPattern: mmMatch[0],
      };
    }
  }

  // 2. Check metric centimeters (e.g. "12cm", "14.5 cm")
  const cmMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:cm|centimeter|centimeters)\b/i);
  if (cmMatch && cmMatch[1]) {
    const cm = parseFloat(cmMatch[1]);
    if (cm > 0 && cm <= 100) {
      const mm = Math.round(cm * 10);
      const inches = Math.round((mm / 25.4) * 10) / 10;
      return {
        lengthMm: mm,
        lengthInch: inches,
        extractedPattern: cmMatch[0],
      };
    }
  }

  // 3. Check imperial fractional inches (e.g. '4 3/4"', '5 1/2 inch')
  const fracMatch = text.match(/(\d+)\s+(\d+)\/(\d+)\s*(?:"|''|\b(?:inch|inches|-inch)\b)/i);
  if (fracMatch && fracMatch[1] && fracMatch[2] && fracMatch[3]) {
    const whole = parseFloat(fracMatch[1]);
    const num = parseFloat(fracMatch[2]);
    const den = parseFloat(fracMatch[3]);
    if (den > 0) {
      const totalInches = whole + num / den;
      const mm = Math.round(totalInches * 25.4);
      return {
        lengthMm: mm,
        lengthInch: Math.round(totalInches * 10) / 10,
        extractedPattern: fracMatch[0],
      };
    }
  }

  // 4. Check imperial decimal inches (e.g. '4.75"', '7.0 inch', '5"')
  const inchMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:"|''|\b(?:inch|inches|-inch)\b)/i);
  if (inchMatch && inchMatch[1]) {
    const inches = parseFloat(inchMatch[1]);
    if (inches > 0 && inches <= 40) {
      const mm = Math.round(inches * 25.4);
      return {
        lengthMm: mm,
        lengthInch: Math.round(inches * 10) / 10,
        extractedPattern: inchMatch[0],
      };
    }
  }

  return {};
}

/**
 * Identifies the surgical family / eponym from the instrument title
 */
export function detectSurgicalFamily(name: string): string | undefined {
  for (const family of SURGICAL_FAMILIES) {
    const regex = new RegExp(`\\b${family}\\b`, "i");
    if (regex.test(name)) {
      return family;
    }
  }
  return undefined;
}
