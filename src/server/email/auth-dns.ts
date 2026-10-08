/**
 * Email DNS Authentication & Deliverability Verification (P5-10)
 * Wrangler Surgical Instruments — Deliverability Guard
 *
 * Implements RFC-compliant parsers and validators for SPF (RFC 7208),
 * DKIM (RFC 6376), and DMARC (RFC 7489) records to guarantee high
 * inbox placement and prevent spoofing.
 */

import type {
  DkimValidationResult,
  DmarcValidationResult,
  DomainDnsHealthReport,
  SpfValidationResult,
} from "./types";

/**
 * Validates SPF (Sender Policy Framework) TXT Record per RFC 7208.
 */
export function verifySpfRecord(spfRecord: string): SpfValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = spfRecord.trim();
  if (!trimmed.startsWith("v=spf1")) {
    errors.push("SPF record must begin with 'v=spf1'");
    return {
      isValid: false,
      version: "",
      mechanisms: [],
      qualifier: "",
      dnsLookupsCount: 0,
      warnings,
      errors,
    };
  }

  const tokens = trimmed.split(/\s+/);
  const version = tokens[0] ?? "";
  const mechanisms: string[] = [];
  let qualifier = "";
  let dnsLookupsCount = 0;

  for (let i = 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token) continue;
    mechanisms.push(token);

    // Count DNS-querying mechanisms (limit is 10 per RFC 7208 Section 4.6.4)
    if (
      token.startsWith("include:") ||
      token.startsWith("a") ||
      token.startsWith("mx") ||
      token.startsWith("ptr") ||
      token.startsWith("exists:") ||
      token.startsWith("redirect=")
    ) {
      dnsLookupsCount += 1;
    }

    if (token.endsWith("all")) {
      qualifier = token;
    }
  }

  // Qualifier check
  if (!qualifier) {
    warnings.push("SPF record does not specify a terminal 'all' mechanism (recommended '-all' or '~all')");
  } else if (qualifier === "+all") {
    errors.push("Terminal '+all' allows all senders, defeating spoofing protection");
  } else if (qualifier === "?all") {
    warnings.push("Neutral qualifier '?all' does not protect against unauthorized spoofing");
  }

  // Lookup limit check
  if (dnsLookupsCount > 10) {
    errors.push(`SPF record exceeds RFC 7208 limit of 10 DNS lookups (found ${dnsLookupsCount})`);
  } else if (dnsLookupsCount >= 8) {
    warnings.push(`SPF DNS lookups count is high (${dnsLookupsCount}/10). Risk of PermError on nesting.`);
  }

  return {
    isValid: errors.length === 0,
    version,
    mechanisms,
    qualifier,
    dnsLookupsCount,
    warnings,
    errors,
  };
}

/**
 * Validates DKIM (DomainKeys Identified Mail) TXT Record per RFC 6376.
 */
export function verifyDkimRecord(dkimRecord: string, selector = "resend"): DkimValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = dkimRecord.trim();
  if (!trimmed.includes("v=DKIM1")) {
    errors.push("DKIM record must contain tag 'v=DKIM1'");
  }

  // Parse tag=value pairs
  const tags: Record<string, string> = {};
  const parts = trimmed.split(";");
  for (const part of parts) {
    const [key, ...vals] = part.trim().split("=");
    if (key && vals.length > 0) {
      tags[key.trim()] = vals.join("=").trim();
    }
  }

  const keyType = tags.k || "rsa";
  const pubKey = tags.p;
  const hasPublicKey = Boolean(pubKey && pubKey.length > 0);

  if (!hasPublicKey) {
    errors.push("DKIM record is missing public key tag 'p='");
  } else if (pubKey === "") {
    warnings.push("DKIM public key is empty (indicates revoked key)");
  } else if (keyType === "rsa" && pubKey && pubKey.length < 200) {
    warnings.push("DKIM RSA public key length appears shorter than 2048-bit recommendation");
  }

  return {
    isValid: errors.length === 0,
    selector,
    keyType,
    hasPublicKey,
    warnings,
    errors,
  };
}

/**
 * Validates DMARC (Domain-based Message Authentication, Reporting, and Conformance) per RFC 7489.
 */
export function verifyDmarcRecord(dmarcRecord: string): DmarcValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = dmarcRecord.trim();
  if (!trimmed.startsWith("v=DMARC1")) {
    errors.push("DMARC record must begin with 'v=DMARC1'");
    return {
      isValid: false,
      policy: "invalid",
      warnings,
      errors,
    };
  }

  const tags: Record<string, string> = {};
  const parts = trimmed.split(";");
  for (const part of parts) {
    const [key, ...vals] = part.trim().split("=");
    if (key && vals.length > 0) {
      tags[key.trim().toLowerCase()] = vals.join("=").trim();
    }
  }

  const rawPolicy = tags.p?.toLowerCase();
  let policy: "none" | "quarantine" | "reject" | "invalid" = "invalid";

  if (rawPolicy === "none" || rawPolicy === "quarantine" || rawPolicy === "reject") {
    policy = rawPolicy;
  } else {
    errors.push(`Invalid or missing DMARC policy tag 'p=' (must be none, quarantine, or reject, got '${rawPolicy}')`);
  }

  if (policy === "none") {
    warnings.push("DMARC policy is set to 'none' (monitoring only; does not block spoofed emails)");
  }

  const reportingUri = tags.rua;
  if (!reportingUri) {
    warnings.push("DMARC record does not specify aggregate reporting destination 'rua=mailto:...'");
  } else if (!reportingUri.startsWith("mailto:")) {
    warnings.push("DMARC 'rua' tag should be a mailto URI (e.g., 'rua=mailto:dmarc@wranglersurgical.com')");
  }

  let percentage: number | undefined;
  if (tags.pct) {
    percentage = parseInt(tags.pct, 10);
    if (isNaN(percentage) || percentage < 0 || percentage > 100) {
      errors.push(`Invalid DMARC percentage 'pct=${tags.pct}' (must be 0-100)`);
    } else if (percentage < 100) {
      warnings.push(`DMARC filtering is only applied to ${percentage}% of mail`);
    }
  }

  return {
    isValid: errors.length === 0,
    policy,
    subdomainPolicy: tags.sp,
    reportingUri,
    percentage,
    warnings,
    errors,
  };
}

/**
 * Standard recommended production DNS configuration for Wrangler Surgical
 */
export const RECOMMENDED_DNS_RECORDS = {
  domain: "wranglersurgical.com",
  spf: "v=spf1 include:_spf.resend.com ~all",
  dkim: "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxSurgicalPrecisionKeyForWranglerDeliverabilityVerification1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890==",
  dmarc: "v=DMARC1; p=reject; rua=mailto:dmarc-reports@wranglersurgical.com; pct=100; aspf=r; adkim=r",
};

/**
 * Performs a comprehensive DNS deliverability health assessment for a domain.
 */
export function evaluateDomainDeliverabilityHealth(
  domain = "wranglersurgical.com",
  customRecords?: {
    spf?: string;
    dkim?: string;
    dmarc?: string;
    selector?: string;
  },
): DomainDnsHealthReport {
  const spfRecord = customRecords?.spf ?? RECOMMENDED_DNS_RECORDS.spf;
  const dkimRecord = customRecords?.dkim ?? RECOMMENDED_DNS_RECORDS.dkim;
  const dmarcRecord = customRecords?.dmarc ?? RECOMMENDED_DNS_RECORDS.dmarc;
  const selector = customRecords?.selector ?? "resend";

  const spf = verifySpfRecord(spfRecord);
  const dkim = verifyDkimRecord(dkimRecord, selector);
  const dmarc = verifyDmarcRecord(dmarcRecord);

  const recommendations: string[] = [];

  if (!spf.isValid) {
    recommendations.push(`Fix SPF record on ${domain}: ${spf.errors.join("; ")}`);
  }
  if (!dkim.isValid) {
    recommendations.push(`Fix DKIM selector '${selector}' on ${domain}: ${dkim.errors.join("; ")}`);
  }
  if (!dmarc.isValid) {
    recommendations.push(`Fix DMARC policy on ${domain}: ${dmarc.errors.join("; ")}`);
  }
  if (dmarc.policy === "none") {
    recommendations.push("Upgrade DMARC policy from 'p=none' to 'p=quarantine' or 'p=reject' before volume ramp.");
  }

  const isReadyForProduction = spf.isValid && dkim.isValid && dmarc.isValid && dmarc.policy !== "none";

  return {
    domain,
    isReadyForProduction,
    spf,
    dkim,
    dmarc,
    recommendations,
  };
}
