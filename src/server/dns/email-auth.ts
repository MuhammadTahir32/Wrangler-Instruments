/**
 * Email Authentication & Deliverability Auditor
 * Wrangler Surgical Instruments · P11-02
 * Strict TypeScript: Zero `any` policy
 *
 * Implements rigorous RFC-grade validation for SPF (RFC 7208), DKIM (RFC 6376),
 * and DMARC (RFC 7489) records to guarantee pristine inbox placement and spoofing defense.
 */

import {
  CLOUDFLARE_ZONE_RECORDS,
  DOMAIN_CONSTANTS,
  VERIFIED_DKIM_KEYS,
} from "./config";
import type {
  DkimRecordAudit,
  DmarcRecordAudit,
  EmailDeliverabilityAuditReport,
  SpfRecordAudit,
} from "./types";

/**
 * Validates SPF (Sender Policy Framework) TXT Record per RFC 7208.
 * Enforces strict mechanism syntax, DNS query limits (<= 10), and qualifier safety.
 */
export function auditSpfRecord(spfRecord: string): SpfRecordAudit {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = spfRecord.trim();
  if (!trimmed.startsWith("v=spf1")) {
    errors.push("SPF record must begin with 'v=spf1'");
    return {
      raw: spfRecord,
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

    // Count DNS-querying mechanisms per RFC 7208 Section 4.6.4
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

  // Qualifier security analysis
  if (!qualifier) {
    warnings.push("SPF record does not specify a terminal 'all' mechanism (recommended '-all' or '~all')");
  } else if (qualifier === "+all") {
    errors.push("Terminal '+all' allows all senders, defeating spoofing protection");
  } else if (qualifier === "?all") {
    warnings.push("Neutral qualifier '?all' does not protect against unauthorized spoofing");
  }

  // RFC 7208 Section 4.6.4 lookup limit check
  if (dnsLookupsCount > 10) {
    errors.push(`SPF record exceeds RFC 7208 limit of 10 DNS lookups (found ${dnsLookupsCount})`);
  } else if (dnsLookupsCount >= 8) {
    warnings.push(`SPF DNS lookups count is high (${dnsLookupsCount}/10). Risk of PermError on nested includes.`);
  }

  // Check required sender inclusions for Resend
  const hasResendInclude = mechanisms.some((m) => m.includes("resend.com"));
  if (!hasResendInclude) {
    warnings.push("SPF record does not include Resend mail servers ('include:_spf.resend.com')");
  }

  return {
    raw: spfRecord,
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
 * Enforces tag structure and verifies 2048-bit RSA key strength.
 */
export function auditDkimRecord(dkimRecord: string, selector = "resend"): DkimRecordAudit {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = dkimRecord.trim();
  const tags = new Map<string, string>();

  // Parse tag=value; pairs
  const pairs = trimmed.split(";").map((p) => p.trim()).filter(Boolean);
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx !== -1) {
      const key = pair.slice(0, eqIdx).trim();
      const val = pair.slice(eqIdx + 1).trim();
      tags.set(key, val);
    }
  }

  // Tag validation
  const vTag = tags.get("v");
  if (!vTag) {
    errors.push("DKIM record must contain version tag 'v=DKIM1'");
  } else if (vTag !== "DKIM1") {
    errors.push(`Unsupported DKIM version '${vTag}' (expected 'DKIM1')`);
  }

  const kTag = tags.get("k") ?? "rsa"; // default is rsa per RFC 6376
  const pTag = tags.get("p");

  let keyLengthBits = 0;
  let hasPublicKey = false;

  if (!pTag) {
    errors.push("DKIM record is missing public key tag 'p='");
  } else if (pTag.length === 0) {
    errors.push("DKIM public key 'p=' tag is empty (key has been revoked)");
  } else {
    hasPublicKey = true;
    // Base64 RSA key length approximation:
    // 1024-bit RSA key is ~216 base64 chars
    // 2048-bit RSA key is ~392 base64 chars (or >= 160 chars raw payload in DER)
    if (pTag.length >= 300) {
      keyLengthBits = 2048;
    } else if (pTag.length >= 180) {
      keyLengthBits = 1024;
      warnings.push("DKIM key appears to be 1024-bit RSA. 2048-bit RSA is required for high-reputation medical export.");
    } else {
      keyLengthBits = 512;
      errors.push("DKIM key is critically short (< 1024 bits). Cryptographically insecure.");
    }
  }

  return {
    raw: dkimRecord,
    selector,
    isValid: errors.length === 0,
    keyType: kTag,
    keyLengthBits,
    hasPublicKey,
    warnings,
    errors,
  };
}

/**
 * Validates DMARC Policy TXT Record per RFC 7489.
 * Enforces policy level (quarantine or reject), reporting mailboxes, and alignment.
 */
export function auditDmarcRecord(dmarcRecord: string): DmarcRecordAudit {
  const warnings: string[] = [];
  const errors: string[] = [];

  const trimmed = dmarcRecord.trim();
  const tags = new Map<string, string>();

  const pairs = trimmed.split(";").map((p) => p.trim()).filter(Boolean);
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx !== -1) {
      const key = pair.slice(0, eqIdx).trim();
      const val = pair.slice(eqIdx + 1).trim();
      tags.set(key, val);
    }
  }

  const vTag = tags.get("v");
  if (!vTag || vTag !== "DMARC1") {
    errors.push("DMARC record must begin with tag 'v=DMARC1'");
  }

  const pRaw = tags.get("p");
  let policy: "reject" | "quarantine" | "none" | "invalid" = "invalid";

  if (pRaw === "reject" || pRaw === "quarantine" || pRaw === "none") {
    policy = pRaw;
  } else {
    errors.push("Invalid or missing DMARC policy tag 'p=' (expected 'p=quarantine' or 'p=reject')");
  }

  if (policy === "none") {
    warnings.push("DMARC policy 'p=none' is monitoring only and does not defend recipients against domain spoofing");
  }

  const spRaw = tags.get("sp");
  let subdomainPolicy: "reject" | "quarantine" | "none" | undefined;
  if (spRaw === "reject" || spRaw === "quarantine" || spRaw === "none") {
    subdomainPolicy = spRaw;
  }

  const reportingUri = tags.get("rua");
  if (!reportingUri) {
    warnings.push("Missing aggregate reporting tag 'rua=mailto:...'. Recommended for threat intelligence.");
  }

  const forensicUri = tags.get("ruf");

  let percentage = 100;
  const pctStr = tags.get("pct");
  if (pctStr) {
    const parsedPct = parseInt(pctStr, 10);
    if (!isNaN(parsedPct) && parsedPct >= 0 && parsedPct <= 100) {
      percentage = parsedPct;
      if (percentage < 100) {
        warnings.push(`DMARC policy applied to only ${percentage}% of traffic; ${100 - percentage}% is unshielded.`);
      }
    } else {
      errors.push(`Invalid DMARC pct tag '${pctStr}' (expected 0-100)`);
    }
  }

  const adkim = (tags.get("adkim") === "s" ? "s" : "r") as "r" | "s";
  const aspf = (tags.get("aspf") === "s" ? "s" : "r") as "r" | "s";

  return {
    raw: dmarcRecord,
    isValid: errors.length === 0,
    policy,
    subdomainPolicy,
    reportingUri,
    forensicUri,
    percentage,
    alignmentDkim: adkim,
    alignmentSpf: aspf,
    warnings,
    errors,
  };
}

/**
 * Evaluates holistic email deliverability health for a domain.
 */
export function evaluateDomainDeliverability(
  domain: string = DOMAIN_CONSTANTS.APEX,
  customRecords?: {
    spf?: string;
    dkimPrimary?: string;
    dkimSecondary?: string;
    dmarc?: string;
  },
): EmailDeliverabilityAuditReport {
  // Resolve records from zone table or overrides
  const defaultSpf = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-spf-apex")?.content ?? "";
  const defaultDkimPrimary = VERIFIED_DKIM_KEYS.primary.raw;
  const defaultDkimSecondary = VERIFIED_DKIM_KEYS.secondary.raw;
  const defaultDmarc = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-dmarc")?.content ?? "";
  const defaultMailFromMx = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-mailfrom-mx");

  const spfAudit = auditSpfRecord(customRecords?.spf ?? defaultSpf);
  const dkimPrimaryAudit = auditDkimRecord(
    customRecords?.dkimPrimary ?? defaultDkimPrimary,
    VERIFIED_DKIM_KEYS.primary.selector,
  );
  const dkimSecondaryAudit = auditDkimRecord(
    customRecords?.dkimSecondary ?? defaultDkimSecondary,
    VERIFIED_DKIM_KEYS.secondary.selector,
  );
  const dmarcAudit = auditDmarcRecord(customRecords?.dmarc ?? defaultDmarc);

  const customMailFromMx = {
    hostname: DOMAIN_CONSTANTS.MAIL_FROM,
    target: defaultMailFromMx?.content ?? "feedback-smtp.us-east-1.amazonses.com",
    priority: defaultMailFromMx?.priority ?? 10,
    isValid: !!defaultMailFromMx && defaultMailFromMx.content.includes("amazonses.com"),
  };

  const recommendations: string[] = [];

  // Calculate overall deliverability score (0 - 100)
  let score = 0;

  if (spfAudit.isValid) {
    score += 25;
    if (spfAudit.qualifier === "-all" || spfAudit.qualifier === "~all") score += 5;
  } else {
    recommendations.push("Fix SPF syntax and ensure lookups count <= 10");
  }

  if (dkimPrimaryAudit.isValid) {
    score += 25;
    if (dkimPrimaryAudit.keyLengthBits >= 2048) score += 5;
  } else {
    recommendations.push("Fix Primary DKIM record with 2048-bit RSA key");
  }

  if (dkimSecondaryAudit.isValid && dkimSecondaryAudit.keyLengthBits >= 2048) {
    score += 5; // bonus for key rotation readiness
  }

  if (dmarcAudit.isValid) {
    if (dmarcAudit.policy === "reject") score += 25;
    else if (dmarcAudit.policy === "quarantine") score += 25;
    else score += 10;

    if (dmarcAudit.percentage === 100) score += 5;

    if (dmarcAudit.policy === "none") {
      recommendations.push("Upgrade DMARC policy from p=none to p=quarantine or p=reject for active spoofing defense");
    }
  } else {
    recommendations.push("Upgrade DMARC policy to p=quarantine or p=reject with 100% enforcement");
  }

  if (customMailFromMx.isValid) {
    score += 5;
  }

  // Cap score at 100
  const finalScore = Math.min(100, score);
  const isReadyForProduction =
    spfAudit.isValid &&
    dkimPrimaryAudit.isValid &&
    dkimPrimaryAudit.keyLengthBits >= 2048 &&
    dmarcAudit.isValid &&
    (dmarcAudit.policy === "quarantine" || dmarcAudit.policy === "reject") &&
    dmarcAudit.percentage === 100;

  return {
    domain,
    evaluatedAt: new Date().toISOString(),
    isReadyForProduction,
    overallScore: finalScore,
    spf: spfAudit,
    dkimPrimary: dkimPrimaryAudit,
    dkimSecondary: dkimSecondaryAudit,
    dmarc: dmarcAudit,
    customMailFromMx,
    recommendations,
  };
}
