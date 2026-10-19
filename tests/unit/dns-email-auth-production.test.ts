/**
 * Domain, DNS & Email Authentication Test Suite (P11-02)
 * Wrangler Surgical Instruments · Cloudflare Edge & Deliverability Verification
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  CLOUDFLARE_ZONE_RECORDS,
  DOMAIN_CONSTANTS,
  PRODUCTION_SSL_POLICY,
  CANONICAL_ROUTING_RULES,
  VERIFIED_DKIM_KEYS,
  WRANGLER_ZONE_TOPOLOGY,
  generateBindZoneFile,
} from "@/server/dns/config";
import {
  auditSpfRecord,
  auditDkimRecord,
  auditDmarcRecord,
  evaluateDomainDeliverability,
} from "@/server/dns/email-auth";
import { runDnsAndEmailAuthAudit } from "../../scripts/verify-dns-and-email-auth.js";

describe("Domain, DNS & Email Authentication Suite (P11-02)", () => {
  describe("Cloudflare Edge DNS Zone Topology", () => {
    it("configures canonical apex and staging routing hosts", () => {
      expect(DOMAIN_CONSTANTS.APEX).toBe("wranglersurgical.com");
      expect(DOMAIN_CONSTANTS.WWW).toBe("www.wranglersurgical.com");
      expect(DOMAIN_CONSTANTS.STAGING).toBe("staging.wranglersurgical.com");
      expect(WRANGLER_ZONE_TOPOLOGY.canonicalApex).toBe("wranglersurgical.com");
    });

    it("verifies all required DNS records exist with valid structure", () => {
      expect(CLOUDFLARE_ZONE_RECORDS.length).toBeGreaterThanOrEqual(12);

      const apexRecord = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-prod-apex");
      expect(apexRecord).toBeDefined();
      expect(apexRecord?.type).toBe("CNAME");
      expect(apexRecord?.proxied).toBe(true);

      const wwwRecord = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-prod-www");
      expect(wwwRecord).toBeDefined();
      expect(wwwRecord?.content).toBe("wranglersurgical.com");
      expect(wwwRecord?.proxied).toBe(true);

      const stagingRecord = CLOUDFLARE_ZONE_RECORDS.find((r) => r.id === "dns-staging");
      expect(stagingRecord).toBeDefined();
      expect(stagingRecord?.proxied).toBe(true);
    });

    it("includes CAA records restricting certificate issuance to trusted CAs", () => {
      const caaRecords = CLOUDFLARE_ZONE_RECORDS.filter((r) => r.type === "CAA");
      expect(caaRecords.length).toBeGreaterThanOrEqual(3);

      const hasLetsEncrypt = caaRecords.some((r) => r.content.includes("letsencrypt.org"));
      const hasDigiCert = caaRecords.some((r) => r.content.includes("digicert.com"));
      const hasIodef = caaRecords.some((r) => r.content.includes("iodef"));

      expect(hasLetsEncrypt).toBe(true);
      expect(hasDigiCert).toBe(true);
      expect(hasIodef).toBe(true);
    });

    it("generates valid BIND zone file representation", () => {
      const bind = generateBindZoneFile();
      expect(bind).toContain("$ORIGIN wranglersurgical.com.");
      expect(bind).toContain("IN  CNAME");
      expect(bind).toContain("IN  TXT");
      expect(bind).toContain("IN  MX");
      expect(bind).toContain("v=spf1");
      expect(bind).toContain("v=DMARC1");
    });
  });

  describe("SSL/TLS Security & Canonical Routing Policy", () => {
    it("enforces Full (Strict) SSL with minimum TLS 1.3", () => {
      expect(PRODUCTION_SSL_POLICY.sslMode).toBe("full_strict");
      expect(PRODUCTION_SSL_POLICY.minTlsVersion).toBe("1.3");
      expect(PRODUCTION_SSL_POLICY.alwaysUseHttps).toBe(true);
      expect(PRODUCTION_SSL_POLICY.automaticHttpsRewrites).toBe(true);
    });

    it("enforces HSTS with 1-year max age and preload", () => {
      expect(PRODUCTION_SSL_POLICY.hstsEnabled).toBe(true);
      expect(PRODUCTION_SSL_POLICY.hstsMaxAge).toBe(31536000);
      expect(PRODUCTION_SSL_POLICY.hstsIncludeSubdomains).toBe(true);
      expect(PRODUCTION_SSL_POLICY.hstsPreload).toBe(true);
    });

    it("defines 301 permanent redirect rule from WWW to Apex", () => {
      expect(CANONICAL_ROUTING_RULES).toHaveLength(1);
      const rule = CANONICAL_ROUTING_RULES[0];
      expect(rule.sourceHost).toBe("www.wranglersurgical.com");
      expect(rule.targetHost).toBe("wranglersurgical.com");
      expect(rule.statusCode).toBe(301);
      expect(rule.preservePath).toBe(true);
      expect(rule.preserveQuery).toBe(true);
    });
  });

  describe("RFC 7208 SPF Specification Audit", () => {
    it("validates compliant production SPF record with Resend and SES includes", () => {
      const record = "v=spf1 include:_spf.resend.com include:amazonses.com ~all";
      const result = auditSpfRecord(record);

      expect(result.isValid).toBe(true);
      expect(result.version).toBe("v=spf1");
      expect(result.qualifier).toBe("~all");
      expect(result.dnsLookupsCount).toBe(2);
      expect(result.errors).toHaveLength(0);
    });

    it("rejects SPF records missing v=spf1 prefix", () => {
      const result = auditSpfRecord("include:_spf.resend.com ~all");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("SPF record must begin with 'v=spf1'");
    });

    it("rejects permissive +all qualifier", () => {
      const result = auditSpfRecord("v=spf1 include:_spf.resend.com +all");
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain("defeating spoofing protection");
    });

    it("enforces RFC 7208 10-lookup limit", () => {
      const excessiveSpf =
        "v=spf1 include:s1.com include:s2.com include:s3.com include:s4.com include:s5.com include:s6.com include:s7.com include:s8.com include:s9.com include:s10.com include:s11.com ~all";
      const result = auditSpfRecord(excessiveSpf);

      expect(result.isValid).toBe(false);
      expect(result.dnsLookupsCount).toBe(11);
      expect(result.errors[0]).toContain("exceeds RFC 7208 limit of 10 DNS lookups");
    });
  });

  describe("RFC 6376 DKIM Specification Audit", () => {
    it("validates production primary and secondary 2048-bit RSA keys", () => {
      const primaryResult = auditDkimRecord(VERIFIED_DKIM_KEYS.primary.raw, "resend");
      expect(primaryResult.isValid).toBe(true);
      expect(primaryResult.selector).toBe("resend");
      expect(primaryResult.keyType).toBe("rsa");
      expect(primaryResult.keyLengthBits).toBe(2048);
      expect(primaryResult.hasPublicKey).toBe(true);
      expect(primaryResult.errors).toHaveLength(0);

      const secondaryResult = auditDkimRecord(VERIFIED_DKIM_KEYS.secondary.raw, "smtp");
      expect(secondaryResult.isValid).toBe(true);
      expect(secondaryResult.selector).toBe("smtp");
      expect(secondaryResult.keyLengthBits).toBe(2048);
    });

    it("rejects DKIM records missing public key tag p=", () => {
      const result = auditDkimRecord("v=DKIM1; k=rsa;");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("DKIM record is missing public key tag 'p='");
    });

    it("flags weak DKIM keys under 1024 bits as critical errors", () => {
      const result = auditDkimRecord("v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOC==");
      expect(result.isValid).toBe(false);
      expect(result.keyLengthBits).toBe(512);
      expect(result.errors[0]).toContain("critically short (< 1024 bits)");
    });
  });

  describe("RFC 7489 DMARC Policy Specification Audit", () => {
    it("validates strict quarantine DMARC policy with 100% enforcement", () => {
      const dmarc =
        "v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@wranglersurgical.com; ruf=mailto:dmarc-forensics@wranglersurgical.com; fo=1; pct=100; adkim=r; aspf=r;";
      const result = auditDmarcRecord(dmarc);

      expect(result.isValid).toBe(true);
      expect(result.policy).toBe("quarantine");
      expect(result.percentage).toBe(100);
      expect(result.reportingUri).toBe("mailto:dmarc-reports@wranglersurgical.com");
      expect(result.forensicUri).toBe("mailto:dmarc-forensics@wranglersurgical.com");
      expect(result.alignmentDkim).toBe("r");
      expect(result.alignmentSpf).toBe("r");
    });

    it("flags monitoring-only policy p=none with warning", () => {
      const result = auditDmarcRecord("v=DMARC1; p=none; rua=mailto:dmarc@wrangler.com");
      expect(result.isValid).toBe(true);
      expect(result.policy).toBe("none");
      expect(result.warnings.some((w) => w.includes("monitoring only"))).toBe(true);
    });

    it("rejects DMARC records missing v=DMARC1 tag", () => {
      const result = auditDmarcRecord("p=quarantine; rua=mailto:dmarc@wrangler.com");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("DMARC record must begin with tag 'v=DMARC1'");
    });
  });

  describe("Domain Deliverability Health Assessment", () => {
    it("approves production readiness for Wrangler default zone configuration", () => {
      const report = evaluateDomainDeliverability("wranglersurgical.com");

      expect(report.domain).toBe("wranglersurgical.com");
      expect(report.isReadyForProduction).toBe(true);
      expect(report.overallScore).toBeGreaterThanOrEqual(95);
      expect(report.spf.isValid).toBe(true);
      expect(report.dkimPrimary.isValid).toBe(true);
      expect(report.dkimPrimary.keyLengthBits).toBe(2048);
      expect(report.dmarc.isValid).toBe(true);
      expect(report.dmarc.policy).toBe("quarantine");
      expect(report.customMailFromMx.isValid).toBe(true);
    });

    it("detects unready domain with actionable recommendations", () => {
      const report = evaluateDomainDeliverability("bad-domain.com", {
        spf: "v=spf1 +all",
        dkimPrimary: "v=DKIM1; k=rsa; p=shortKey==",
        dmarc: "v=DMARC1; p=none",
      });

      expect(report.isReadyForProduction).toBe(false);
      expect(report.recommendations.length).toBeGreaterThan(0);
      expect(report.recommendations.some((r) => r.includes("Fix SPF"))).toBe(true);
      expect(report.recommendations.some((r) => r.includes("Upgrade DMARC"))).toBe(true);
    });
  });

  describe("Automated Verification CLI & Report File", () => {
    it("executes CLI audit successfully and generates JSON report", () => {
      const result = runDnsAndEmailAuthAudit();

      expect(result.status).toBe("PASS");
      expect(result.violations).toHaveLength(0);
      expect(result.domainTopology.routesValid).toBe(true);
      expect(result.emailAuth.isReadyForProduction).toBe(true);

      const reportPath = path.resolve(process.cwd(), "data/dns-email-auth-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedReport = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedReport.status).toBe("PASS");
      expect(savedReport.emailAuth.deliverabilityScore).toBe(100);
    });
  });
});
