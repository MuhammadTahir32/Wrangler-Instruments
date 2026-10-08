/**
 * Email DNS Authentication & Deliverability Test Suite (P5-10)
 * Wrangler Surgical Instruments — SPF, DKIM, and DMARC Verification
 */

import { describe, it, expect } from "vitest";
import {
  verifySpfRecord,
  verifyDkimRecord,
  verifyDmarcRecord,
  evaluateDomainDeliverabilityHealth,
  RECOMMENDED_DNS_RECORDS,
} from "@/server/email";

describe("Email DNS Authentication Suite (P5-10)", () => {
  describe("SPF Record Verification (RFC 7208)", () => {
    it("validates valid production SPF record for Resend provider", () => {
      const spf = "v=spf1 include:_spf.resend.com ~all";
      const result = verifySpfRecord(spf);

      expect(result.isValid).toBe(true);
      expect(result.version).toBe("v=spf1");
      expect(result.qualifier).toBe("~all");
      expect(result.dnsLookupsCount).toBe(1);
      expect(result.errors).toHaveLength(0);
    });

    it("rejects SPF records that do not begin with v=spf1", () => {
      const result = verifySpfRecord("include:_spf.google.com ~all");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("SPF record must begin with 'v=spf1'");
    });

    it("flags insecure +all qualifier that permits spoofing", () => {
      const result = verifySpfRecord("v=spf1 include:_spf.resend.com +all");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Terminal '+all' allows all senders, defeating spoofing protection");
    });

    it("enforces RFC 7208 10-lookup limit and rejects > 10 DNS queries", () => {
      const excessiveLookupsSpf =
        "v=spf1 include:spf1.com include:spf2.com include:spf3.com include:spf4.com include:spf5.com include:spf6.com include:spf7.com include:spf8.com include:spf9.com include:spf10.com include:spf11.com ~all";
      const result = verifySpfRecord(excessiveLookupsSpf);

      expect(result.isValid).toBe(false);
      expect(result.dnsLookupsCount).toBe(11);
      expect(result.errors[0]).toContain("exceeds RFC 7208 limit of 10 DNS lookups");
    });
  });

  describe("DKIM Record Verification (RFC 6376)", () => {
    it("validates valid DKIM public key record", () => {
      const dkim =
        "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxSurgicalPrecisionKeyForWranglerDeliverabilityVerification1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890==";
      const result = verifyDkimRecord(dkim, "resend");

      expect(result.isValid).toBe(true);
      expect(result.selector).toBe("resend");
      expect(result.keyType).toBe("rsa");
      expect(result.hasPublicKey).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("flags DKIM record missing the public key tag p=", () => {
      const invalidDkim = "v=DKIM1; k=rsa;";
      const result = verifyDkimRecord(invalidDkim);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("DKIM record is missing public key tag 'p='");
    });

    it("flags DKIM record without v=DKIM1 tag", () => {
      const invalidDkim = "k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB==";
      const result = verifyDkimRecord(invalidDkim);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("DKIM record must contain tag 'v=DKIM1'");
    });
  });

  describe("DMARC Policy Verification (RFC 7489)", () => {
    it("validates strict reject DMARC policy with reporting endpoint", () => {
      const dmarc = "v=DMARC1; p=reject; rua=mailto:dmarc-reports@wranglersurgical.com; pct=100";
      const result = verifyDmarcRecord(dmarc);

      expect(result.isValid).toBe(true);
      expect(result.policy).toBe("reject");
      expect(result.reportingUri).toBe("mailto:dmarc-reports@wranglersurgical.com");
      expect(result.percentage).toBe(100);
      expect(result.errors).toHaveLength(0);
    });

    it("validates quarantine DMARC policy with warning if pct < 100", () => {
      const dmarc = "v=DMARC1; p=quarantine; rua=mailto:dmarc@wrangler.com; pct=50";
      const result = verifyDmarcRecord(dmarc);

      expect(result.isValid).toBe(true);
      expect(result.policy).toBe("quarantine");
      expect(result.percentage).toBe(50);
      expect(result.warnings.some((w) => w.includes("50%"))).toBe(true);
    });

    it("flags monitoring-only policy p=none with guidance", () => {
      const dmarc = "v=DMARC1; p=none; rua=mailto:dmarc@wrangler.com";
      const result = verifyDmarcRecord(dmarc);

      expect(result.isValid).toBe(true);
      expect(result.policy).toBe("none");
      expect(result.warnings.some((w) => w.includes("monitoring only"))).toBe(true);
    });

    it("rejects DMARC record with invalid policy value", () => {
      const dmarc = "v=DMARC1; p=allow; rua=mailto:dmarc@wrangler.com";
      const result = verifyDmarcRecord(dmarc);

      expect(result.isValid).toBe(false);
      expect(result.policy).toBe("invalid");
      expect(result.errors[0]).toContain("Invalid or missing DMARC policy tag 'p='");
    });
  });

  describe("Domain Deliverability Health Assessment", () => {
    it("approves production readiness for Wrangler default recommended DNS setup", () => {
      const report = evaluateDomainDeliverabilityHealth("wranglersurgical.com");

      expect(report.domain).toBe("wranglersurgical.com");
      expect(report.isReadyForProduction).toBe(true);
      expect(report.spf.isValid).toBe(true);
      expect(report.dkim.isValid).toBe(true);
      expect(report.dmarc.isValid).toBe(true);
      expect(report.dmarc.policy).toBe("reject");
      expect(RECOMMENDED_DNS_RECORDS.domain).toBe("wranglersurgical.com");
      expect(RECOMMENDED_DNS_RECORDS.spf).toContain("include:_spf.resend.com");
    });

    it("identifies unready domain with missing or defective records and generates recommendations", () => {
      const report = evaluateDomainDeliverabilityHealth("staging.wranglersurgical.com", {
        spf: "v=spf1 +all", // invalid
        dkim: "invalid-dkim", // invalid
        dmarc: "v=DMARC1; p=none", // monitoring only
      });

      expect(report.isReadyForProduction).toBe(false);
      expect(report.recommendations.length).toBeGreaterThan(0);
      expect(report.recommendations.some((r) => r.includes("Fix SPF"))).toBe(true);
      expect(report.recommendations.some((r) => r.includes("Fix DKIM"))).toBe(true);
      expect(report.recommendations.some((r) => r.includes("Upgrade DMARC policy"))).toBe(true);
    });
  });
});
