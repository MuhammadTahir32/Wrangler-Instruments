/**
 * Regulatory Certificates & QA Matrix Reactive Store Unit Tests
 * Wrangler Surgical Instruments · P6-08
 * Matches HIFI-ADMIN-SPEC.md §4 & §8
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminCertificatesStore,
  createInitialAdminCertificates,
  calculateCertificateExpiry,
  ADMIN_CERTIFICATES_STORAGE_KEY,
} from "@/features/admin/certificates/admin-certificates-store";

describe("Admin Certificates Store & Expiry Engine Suite (P6-08)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Expiry & Surveillance Audit Calculation", () => {
    it("identifies active certificates valid beyond 90 days", () => {
      const farFuture = new Date(Date.now() + 200 * 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 10);
      const calc = calculateCertificateExpiry(farFuture);

      expect(calc.status).toBe("active");
      expect(calc.isOverdue).toBe(false);
      expect(calc.daysRemaining).toBeGreaterThanOrEqual(190);
      expect(calc.statusText).toContain("Valid");
    });

    it("identifies expiring soon certificates requiring 90-day surveillance audit", () => {
      const fortyDaysAhead = new Date(Date.now() + 40 * 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 10);
      const calc = calculateCertificateExpiry(fortyDaysAhead);

      expect(calc.status).toBe("expiring_soon");
      expect(calc.isOverdue).toBe(false);
      expect(calc.daysRemaining).toBeLessThanOrEqual(90);
      expect(calc.statusText).toContain("Audit in");
    });

    it("identifies expired certificates past validUntil date", () => {
      const pastDate = new Date(Date.now() - 15 * 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 10);
      const calc = calculateCertificateExpiry(pastDate);

      expect(calc.status).toBe("expired");
      expect(calc.isOverdue).toBe(true);
      expect(calc.daysRemaining).toBeLessThan(0);
      expect(calc.statusText).toContain("Expired");
    });

    it("seeds authentic accredited credentials", () => {
      const initial = createInitialAdminCertificates();
      expect(initial.length).toBeGreaterThanOrEqual(6);

      const iso = initial.find((c) => c.slug === "iso-13485-2016");
      expect(iso).toBeDefined();
      expect(iso?.issuingBody).toContain("TÜV SÜD");
      expect(iso?.notifiedBodyNumber).toBe("0123");
      expect(iso?.associatedSkuCount).toBe(140);

      const ce = initial.find((c) => c.slug === "ce-mdr-class-ir");
      expect(ce).toBeDefined();
      expect(ce?.issuingBody).toContain("BSI Group");
      expect(ce?.notifiedBodyNumber).toBe("2797");
    });
  });

  describe("useAdminCertificatesStore React Hook", () => {
    it("loads initial certificates from localStorage or default seed", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());
      expect(result.current.certificates.length).toBe(6);
    });

    it("finds certificate by id, slug, or certificateNumber case-insensitively", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      const byId = result.current.getCertificateById("cert-iso-13485");
      expect(byId).toBeDefined();
      expect(byId?.name).toContain("ISO 13485");

      const bySlug = result.current.getCertificateById("ce-mdr-class-ir");
      expect(bySlug).toBeDefined();
      expect(bySlug?.id).toBe("cert-ce-mdr");

      const byNumber = result.current.getCertificateById("MDR 742189 R000");
      expect(byNumber).toBeDefined();
      expect(byNumber?.id).toBe("cert-ce-mdr");

      const notFound = result.current.getCertificateById("invalid-id-xyz");
      expect(notFound).toBeUndefined();
    });

    it("creates a new regulatory certificate dossier", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      act(() => {
        result.current.createCertificate({
          slug: "who-gmp-clearance",
          name: "WHO Good Manufacturing Practice (GMP) Medical Clearance",
          issuingBody: "World Health Organization Regulatory Unit",
          certificateNumber: "WHO-GMP-2026-9041",
          validFrom: "2026-01-01",
          validUntil: "2029-12-31",
          scopeDescription: "Cleanroom packaging and ultrasonic cleaning.",
          region: "GLOBAL",
          deviceClasses: ["Class I"],
          documentUrl: "/certificates/who-gmp.pdf",
          fileSizeBytes: 1200000,
          associatedSkuCount: 140,
        });
      });

      expect(result.current.certificates.length).toBe(7);
      const created = result.current.getCertificateById("WHO-GMP-2026-9041");
      expect(created).toBeDefined();
      expect(created?.name).toContain("WHO Good Manufacturing Practice");
    });

    it("updates an existing certificate record", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      act(() => {
        result.current.updateCertificate("cert-iso-13485", {
          nextSurveillanceAudit: "2027-02-15",
          leadAuditorNotes: "TÜV SÜD audit date confirmed with lead auditor Dr. Richter.",
        });
      });

      const updated = result.current.getCertificateById("cert-iso-13485");
      expect(updated?.nextSurveillanceAudit).toBe("2027-02-15");
      expect(updated?.leadAuditorNotes).toContain("Dr. Richter");
    });

    it("deletes a certificate from registry", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      act(() => {
        result.current.deleteCertificate("cert-scci");
      });

      expect(result.current.certificates.length).toBe(5);
      expect(result.current.getCertificateById("cert-scci")).toBeUndefined();
    });

    it("resets certificates back to initial seed", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      act(() => {
        result.current.deleteCertificate("cert-fda");
      });
      expect(result.current.certificates.length).toBe(5);

      act(() => {
        result.current.resetCertificates();
      });
      expect(result.current.certificates.length).toBe(6);
      expect(result.current.getCertificateById("cert-fda")).toBeDefined();
    });

    it("computes expiry alert count dynamically", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      // In initial seed, cert-scci is expiring soon (Nov 2026 relative to Oct 2026)
      expect(result.current.expiryAlertCount).toBeGreaterThanOrEqual(1);
    });

    it("persists updates to localStorage", () => {
      const { result } = renderHook(() => useAdminCertificatesStore());

      act(() => {
        result.current.updateCertificate("cert-fda", {
          validUntil: "2028-12-31",
        });
      });

      const raw = localStorage.getItem(ADMIN_CERTIFICATES_STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(raw).toContain("2028-12-31");
    });
  });
});
