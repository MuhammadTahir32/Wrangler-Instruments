/**
 * PDF Theme, Color Tokens, and Layout Primitives
 * Wrangler Surgical Instruments · P6-16
 * Matches All docs/02-BRAND-THEME.md & HIFI-ADMIN-SPEC.md §7
 * Strict TypeScript: Zero `any` policy
 */

import { rgb, PDFFont } from "pdf-lib";

// ============================================================================
// BRAND COLOR TOKENS (Accurate RGB representation)
// ============================================================================
export const PDF_COLORS = {
  // Primary brand palette
  ink950: rgb(0.043, 0.082, 0.09), // #0B1517 - Deepest obsidian
  petrol900: rgb(0.016, 0.153, 0.18), // #04272E - Core brand deep teal
  petrol800: rgb(0.024, 0.224, 0.263), // #063943 - Table headers, primary badges
  petrol700: rgb(0.031, 0.294, 0.345), // #084B58 - Accent teal
  petrol600: rgb(0.047, 0.38, 0.443), // #0C6171
  petrol100: rgb(0.85, 0.93, 0.94), // Subtle teal highlight
  petrol50: rgb(0.92, 0.96, 0.97), // Soft teal card background

  // Secondary surgical tungsten gold
  gold500: rgb(0.824, 0.663, 0.227), // #D2A93A - Official surgical tungsten gold
  gold400: rgb(0.88, 0.74, 0.35),
  gold100: rgb(0.976, 0.949, 0.863), // #F9F2DC - Gold total badge fill
  gold50: rgb(0.99, 0.98, 0.94),

  // Steel grays
  steel50: rgb(0.961, 0.969, 0.969), // #F5F7F7 - Subtle row alternate
  steel100: rgb(0.902, 0.925, 0.933), // #E6ECEE - Card background & dividers
  steel200: rgb(0.816, 0.859, 0.867), // #D0DBDD - Standard borders
  steel300: rgb(0.706, 0.765, 0.776), // #B4C3C6
  steel400: rgb(0.561, 0.624, 0.639), // #8F9FA3 - Signature underline
  steel500: rgb(0.424, 0.49, 0.51), // #6C7D82 - Secondary labels / meta
  steel700: rgb(0.239, 0.286, 0.302), // #3D494D - Dark body text
  steel800: rgb(0.15, 0.19, 0.21),

  // Functional & neutral
  white: rgb(1, 1, 1),
  emerald700: rgb(0.06, 0.55, 0.35),
  red700: rgb(0.75, 0.15, 0.15),
} as const;

// ============================================================================
// A4 DIMENSIONS & GEOMETRY (Points: 72 points per inch)
// ============================================================================
export const A4_DIMENSIONS = {
  width: 595.28, // 210 mm
  height: 841.89, // 297 mm
  margin: 36, // 0.5 inch (36 pt) margin
  contentWidth: 595.28 - 2 * 36, // 523.28 pt printable area
  contentHeight: 841.89 - 2 * 36, // 769.89 pt printable area
} as const;

// ============================================================================
// TEXT SANITIZATION (StandardFonts WinAnsi Encodable Safeguard)
// ============================================================================
/**
 * Standard 14 PDF fonts (Helvetica, Times, Courier) only support WinAnsi (Latin-1) characters.
 * Any unicode character > 255 (e.g. smart quotes, em-dashes, Urdu glyphs, emojis)
 * will throw an uncaught exception in pdf-lib if drawn directly.
 * This function sanitizes all input strings safely.
 */
export function sanitizePdfText(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return "";
  const str = String(input);

  return str
    // Standardize unicode quotation marks
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    // Standardize dashes and hyphens
    .replace(/[\u2013\u2014\u2015]/g, "-")
    // Standardize bullets & ellipsis
    .replace(/\u2022/g, "-")
    .replace(/\u2026/g, "...")
    // Strip characters outside Latin-1 printable range [32-126] and [160-255]
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
}

// ============================================================================
// TEXT WRAPPING UTILITY
// ============================================================================
/**
 * Wraps text into an array of lines that fit within maxWidth points.
 */
export function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const sanitized = sanitizePdfText(text);
  if (!sanitized) return [];

  const words = sanitized.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(candidate, fontSize);

    if (width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // If a single word exceeds maxWidth, break it down
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = "";
        for (const char of word) {
          if (font.widthOfTextAtSize(chunk + char, fontSize) <= maxWidth) {
            chunk += char;
          } else {
            lines.push(chunk);
            chunk = char;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}
