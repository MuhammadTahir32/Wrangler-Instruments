/**
 * Content Sanitizer & Regulatory Claim Normalizer
 * Wrangler Surgical Instruments · P7-05
 * Matches 01-PRD.md §11.3, REGULATORY-CLAIMS.md, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import {
  InconsistencyRule,
  InconsistencyOccurrence,
  ContentMigrationOptions,
} from "./content-migration-types";

export const CANONICAL_BRAND_NAME = "Wrangler Surgical Instruments";
export const CANONICAL_SHORT_NAME = "Wrangler";
export const CANONICAL_LEGAL_ENTITY = "Wrangler Surgical Instruments (Pvt) Ltd.";
export const CANONICAL_FACTORY_ADDRESS =
  "Kashmir Road, Pacca Garha, Sialkot 51310, Punjab, Pakistan";

/**
 * Audit and normalization rules matrix
 */
export const SANITIZATION_RULES: InconsistencyRule[] = [
  // 1. Entity Naming Unification
  {
    id: "ENTITY_ROGUE_UK",
    category: "entity_naming",
    severity: "error",
    pattern: /\bWrangler\s+Instruments\s*(?:\(UK\)|\s+UK)\b/gi,
    replacement: CANONICAL_BRAND_NAME,
    explanation:
      "Legacy reference to unverified 'UK' trade name. Replaced with canonical brand 'Wrangler Surgical Instruments'.",
    regulatoryCitation: "01-PRD.md §2.2 & Q3 (One brand, legal entity in Sialkot, Pakistan)",
  },
  {
    id: "ENTITY_CASUAL_SURG",
    category: "entity_naming",
    severity: "warning",
    pattern: /\bWrangler[- ]Surg\b/gi,
    replacement: CANONICAL_BRAND_NAME,
    explanation:
      "Informal shorthand 'Wrangler-Surg' normalized to 'Wrangler Surgical Instruments'.",
    regulatoryCitation: "01-PRD.md §2.2 (Brand Consistency)",
  },
  {
    id: "ENTITY_CASUAL_CO",
    category: "entity_naming",
    severity: "warning",
    pattern: /\bWrangler\s+&\s+Co(?:mpany)?\b/gi,
    replacement: CANONICAL_BRAND_NAME,
    explanation:
      "Archaic entity name 'Wrangler & Co' unified to official brand title.",
    regulatoryCitation: "01-PRD.md §2.2",
  },
  {
    id: "ENTITY_LEGAL_CORP",
    category: "entity_naming",
    severity: "info",
    pattern: /\bWrangler\s+Surgical\s+Instruments\s+Limited\b/gi,
    replacement: CANONICAL_LEGAL_ENTITY,
    explanation:
      "Normalized corporate suffix to registered Pakistani private limited company.",
    regulatoryCitation: "Corporate Registration, SECP Sialkot",
  },

  // 2. Regulatory Claims Normalization (Risk R6 Mitigation)
  {
    id: "REGULATORY_FDA_APPROVED",
    category: "regulatory_claims",
    severity: "error",
    pattern: /\bFDA[- ]approved(?:\s+(?:instruments?|medical\s+devices?|products?|tools?))?\b/gi,
    replacement: "US FDA Registered Establishment & Listed Medical Devices",
    explanation:
      "Prohibited claim: Manual surgical instruments are Class I 510(k)-exempt; FDA does not 'approve' Class I tools. Replaced with compliant statutory registration wording.",
    regulatoryCitation: "US FDA 21 CFR 807.97 & REGULATORY-CLAIMS.md §1",
  },
  {
    id: "REGULATORY_FDA_CERTIFIED",
    category: "regulatory_claims",
    severity: "error",
    pattern: /\bFDA[- ]certified(?:\s+(?:manufacturer|factory))?\b/gi,
    replacement: "US FDA Registered Medical Device Establishment",
    explanation:
      "FDA does not issue manufacturer certificates. Replaced with compliant establishment listing language.",
    regulatoryCitation: "US FDA 21 CFR Part 807 & REGULATORY-CLAIMS.md §1",
  },
  {
    id: "REGULATORY_CE_VAGUE",
    category: "regulatory_claims",
    severity: "warning",
    pattern: /\bCE[- ]certified(?!\s+under|\s+in\s+full|\s+with)/gi,
    replacement: "CE Marked in Full Compliance with EU MDR (Regulation (EU) 2017/745)",
    explanation:
      "Vague 'CE Certified' badge replaced with specific EU MDR 2017/745 conformity declaration.",
    regulatoryCitation: "EU MDR 2017/745 & REGULATORY-CLAIMS.md §1",
  },
  {
    id: "REGULATORY_ISO_APPROVED",
    category: "regulatory_claims",
    severity: "error",
    pattern: /\bISO[- ]approved\b/gi,
    replacement: "ISO 13485:2016 Certified Quality Management System",
    explanation:
      "ISO does not approve products directly. Replaced with standard accredited QMS certification declaration.",
    regulatoryCitation: "ISO 13485:2016 / ISO Conformity Assessment & REGULATORY-CLAIMS.md §1",
  },
  {
    id: "REGULATORY_UK_APPROVED",
    category: "regulatory_claims",
    severity: "warning",
    pattern: /\b(?:UK|NHS)[- ]approved(?:\s+(?:supplier|manufacturer))?\b/gi,
    replacement: "UKCA Marked under UK Medical Device Regulations 2002 / MHRA Registered",
    explanation:
      "Unsubstantiated 'UK/NHS Approved' replaced with statutory UKCA and MHRA registration.",
    regulatoryCitation: "UK MDR 2002 / MHRA Guidance & REGULATORY-CLAIMS.md §1",
  },
  {
    id: "METALLURGY_SUPERLATIVE",
    category: "regulatory_claims",
    severity: "info",
    pattern: /\b(?:the\s+)?best\s+surgical\s+steel\b/gi,
    replacement: "Medical-Grade Stainless Steel conforming to ASTM F899 and ISO 7153-1 specifications",
    explanation:
      "Marketing superlative replaced with objective metallurgical DIN/ASTM material standards.",
    regulatoryCitation: "ASTM F899 / ISO 7153-1 Standards & REGULATORY-CLAIMS.md §1",
  },

  // 3. Typographical & Structural Cleanliness
  {
    id: "TYPOGRAPHY_EM_DASH",
    category: "typography",
    severity: "info",
    pattern: /\s+--\s+/g,
    replacement: " — ",
    explanation: "Converted double hyphen to typographic em-dash.",
  },
  {
    id: "TYPOGRAPHY_MULTI_SPACES",
    category: "typography",
    severity: "info",
    pattern: /[ \t]{2,}/g,
    replacement: " ",
    explanation: "Collapsed redundant inline whitespace.",
  },
];

export interface SanitizeTextResult {
  sanitizedText: string;
  occurrences: InconsistencyOccurrence[];
  isModified: boolean;
}

/**
 * Sanitizes a raw text string against all active rules
 */
export function sanitizeText(
  text: string,
  documentTitle: string,
  documentSlug: string,
  options: ContentMigrationOptions = {}
): SanitizeTextResult {
  const {
    enforceRegulatorySanitization = true,
    enforceEntityNamingUnification = true,
    enforceTypographyNormalization = true,
  } = options;

  let currentText = text;
  const occurrences: InconsistencyOccurrence[] = [];

  for (const rule of SANITIZATION_RULES) {
    // Filter by options
    if (rule.category === "regulatory_claims" && !enforceRegulatorySanitization) {
      continue;
    }
    if (rule.category === "entity_naming" && !enforceEntityNamingUnification) {
      continue;
    }
    if (rule.category === "typography" && !enforceTypographyNormalization) {
      continue;
    }

    // Reset regex state if global
    rule.pattern.lastIndex = 0;

    let match: RegExpExecArray | null;
    // Collect occurrences before replacement
    const matches: string[] = [];
    while ((match = rule.pattern.exec(currentText)) !== null) {
      matches.push(match[0]);
      if (!rule.pattern.global) break;
    }

    if (matches.length > 0) {
      for (const matchedStr of matches) {
        const replacementStr =
          typeof rule.replacement === "function"
            ? (rule.replacement as (s: string) => string)(matchedStr)
            : rule.replacement;

        occurrences.push({
          ruleId: rule.id,
          category: rule.category,
          severity: rule.severity,
          originalSnippet: matchedStr,
          replacedSnippet: replacementStr,
          explanation: rule.explanation,
          regulatoryCitation: rule.regulatoryCitation,
          documentTitle,
          documentSlug,
        });
      }

      // Execute replacement
      rule.pattern.lastIndex = 0;
      currentText = currentText.replace(rule.pattern, rule.replacement as string);
    }
  }

  return {
    sanitizedText: currentText,
    occurrences,
    isModified: currentText !== text,
  };
}
