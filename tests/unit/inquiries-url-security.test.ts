import { describe, it, expect } from "vitest";
import {
  isTrustedAttachmentUrl,
  attachmentUrlSchema,
  TRUSTED_ATTACHMENT_DOMAINS,
  inquiryInputSchema,
  isSafeRelativeRedirect,
  sanitizeRedirectUrl,
} from "../../src/lib/url-validation";
import {
  inquiryInputSchema as serverInquirySchema,
  submitInquiry,
} from "../../src/server/inquiries";
import { inquiryInputSchema as clientInquirySchema } from "../../src/lib/inquiries";

describe("SEC-10: Inquiry Attachment URL Scheme & SSRF / Phishing Defense (CWE-918)", () => {
  describe("isTrustedAttachmentUrl Utility", () => {
    it("allows valid HTTPS URLs from trusted *.supabase.co domain", () => {
      expect(
        isTrustedAttachmentUrl(
          "https://xyz-project.supabase.co/storage/v1/object/public/quote-attachments/spec.pdf",
        ),
      ).toBe(true);
      expect(isTrustedAttachmentUrl("https://supabase.co/docs/spec.pdf")).toBe(true);
      expect(
        isTrustedAttachmentUrl("https://storage.prod.supabase.co/spec.step"),
      ).toBe(true);
    });

    it("allows valid HTTPS URLs from trusted *.wranglersurgical.com domain", () => {
      expect(
        isTrustedAttachmentUrl("https://wranglersurgical.com/blueprints/boq-specs.pdf"),
      ).toBe(true);
      expect(
        isTrustedAttachmentUrl(
          "https://assets.wranglersurgical.com/documents/drawing.step",
        ),
      ).toBe(true);
      expect(
        isTrustedAttachmentUrl("https://cdn.wranglersurgical.com/specs.pdf"),
      ).toBe(true);
    });

    it("strictly rejects non-HTTPS protocols (CWE-319 / CWE-918)", () => {
      expect(
        isTrustedAttachmentUrl("http://xyz-project.supabase.co/spec.pdf"),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl("http://wranglersurgical.com/spec.pdf"),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl("ftp://wranglersurgical.com/spec.pdf"),
      ).toBe(false);
      expect(isTrustedAttachmentUrl("file:///etc/passwd")).toBe(false);
      expect(isTrustedAttachmentUrl("javascript:alert(document.cookie)")).toBe(
        false,
      );
      expect(
        isTrustedAttachmentUrl(
          "data:text/html,<script>window.location='https://attacker.com'</script>",
        ),
      ).toBe(false);
    });

    it("strictly rejects untrusted external domains (phishing link injection)", () => {
      expect(isTrustedAttachmentUrl("https://drive.google.com/file/d/123")).toBe(
        false,
      );
      expect(
        isTrustedAttachmentUrl("https://dropbox.com/s/drawing.step"),
      ).toBe(false);
      expect(isTrustedAttachmentUrl("https://attacker-phishing.com/login")).toBe(
        false,
      );
      expect(isTrustedAttachmentUrl("https://wetransfer.com/downloads/123")).toBe(
        false,
      );
    });

    it("strictly rejects domain spoofing and suffix hijacking attempts", () => {
      expect(
        isTrustedAttachmentUrl("https://evil-supabase.co/malicious.pdf"),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl("https://supabase.co.attacker.com/malicious.pdf"),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl("https://attackerwranglersurgical.com/malicious.pdf"),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl(
          "https://wranglersurgical.com.attacker.com/malicious.pdf",
        ),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl("https://not-wranglersurgical.com/spec.pdf"),
      ).toBe(false);
    });

    it("strictly rejects URLs with embedded credentials to prevent authority confusion", () => {
      expect(
        isTrustedAttachmentUrl(
          "https://admin:secret@wranglersurgical.com/spec.pdf",
        ),
      ).toBe(false);
      expect(
        isTrustedAttachmentUrl(
          "https://user:pass@project.supabase.co/spec.pdf",
        ),
      ).toBe(false);
    });

    it("strictly blocks SSRF internal network targets and IP addresses (CWE-918)", () => {
      expect(
        isTrustedAttachmentUrl("https://169.254.169.254/latest/meta-data"),
      ).toBe(false);
      expect(isTrustedAttachmentUrl("https://127.0.0.1:8000/internal")).toBe(
        false,
      );
      expect(isTrustedAttachmentUrl("https://10.0.0.1/admin")).toBe(false);
      expect(isTrustedAttachmentUrl("https://192.168.1.1/router")).toBe(false);
      expect(isTrustedAttachmentUrl("https://localhost:3000/api")).toBe(false);
    });

    it("rejects invalid, malformed, and empty values", () => {
      expect(isTrustedAttachmentUrl("")).toBe(false);
      expect(isTrustedAttachmentUrl("   ")).toBe(false);
      expect(isTrustedAttachmentUrl("not-a-url")).toBe(false);
      expect(isTrustedAttachmentUrl(null as unknown as string)).toBe(false);
      expect(isTrustedAttachmentUrl(undefined as unknown as string)).toBe(false);
    });

    it("exports trusted domain list matching security guidelines", () => {
      expect(TRUSTED_ATTACHMENT_DOMAINS).toContain("supabase.co");
      expect(TRUSTED_ATTACHMENT_DOMAINS).toContain("wranglersurgical.com");
    });
  });

  describe("attachmentUrlSchema Zod Validator", () => {
    it("accepts undefined, null, and empty string (transformed to null)", () => {
      expect(attachmentUrlSchema.safeParse(undefined)).toEqual({
        success: true,
        data: undefined,
      });
      expect(attachmentUrlSchema.safeParse(null)).toEqual({
        success: true,
        data: null,
      });
      expect(attachmentUrlSchema.safeParse("")).toEqual({
        success: true,
        data: null,
      });
      expect(attachmentUrlSchema.safeParse("   ")).toEqual({
        success: true,
        data: null,
      });
    });

    it("accepts valid trusted HTTPS URLs", () => {
      const validUrl =
        "https://xyz-project.supabase.co/storage/v1/object/public/quote-attachments/spec.pdf";
      const result = attachmentUrlSchema.safeParse(validUrl);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(validUrl);
      }
    });

    it("rejects non-HTTPS URLs with descriptive validation error", () => {
      const result = attachmentUrlSchema.safeParse(
        "http://wranglersurgical.com/spec.pdf",
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          "Attachment URL must use HTTPS and belong to a trusted domain",
        );
      }
    });

    it("rejects untrusted domains with descriptive validation error", () => {
      const result = attachmentUrlSchema.safeParse(
        "https://evil-phishing.com/spec.pdf",
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          "Attachment URL must use HTTPS and belong to a trusted domain",
        );
      }
    });
  });

  describe("Inquiry Schemas & submitInquiry Integration", () => {
    const baseValidInquiry = {
      name: "Dr. Arthur Henderson",
      email: "a.henderson@st-thomas.nhs.uk",
      company_name: "St Thomas' NHS Foundation Trust",
      country_code: "GB",
      inquiry_type: "hospital_tender" as const,
      message:
        "Requesting BOQ quotation for 500 sets of Metzenbaum scissors and surgical clamps.",
      turnstile_token: "mock-turnstile-token",
    };

    it("accepts compliant inquiry without attachment across client and server schemas", () => {
      const clientResult = clientInquirySchema.safeParse(baseValidInquiry);
      const serverResult = serverInquirySchema.safeParse(baseValidInquiry);

      expect(clientResult.success).toBe(true);
      expect(serverResult.success).toBe(true);
    });

    it("accepts compliant inquiry with trusted Supabase attachment URL", () => {
      const payload = {
        ...baseValidInquiry,
        attachment_url:
          "https://hospital-dossier.supabase.co/storage/v1/object/public/docs/nhs-boq.pdf",
      };

      const clientResult = clientInquirySchema.safeParse(payload);
      const serverResult = serverInquirySchema.safeParse(payload);

      expect(clientResult.success).toBe(true);
      expect(serverResult.success).toBe(true);
    });

    it("accepts compliant inquiry with trusted Wrangler Surgical attachment URL", () => {
      const payload = {
        ...baseValidInquiry,
        attachment_url:
          "https://wranglersurgical.com/uploads/nhs-trust-tender-spec.pdf",
      };

      const clientResult = clientInquirySchema.safeParse(payload);
      const serverResult = serverInquirySchema.safeParse(payload);

      expect(clientResult.success).toBe(true);
      expect(serverResult.success).toBe(true);
    });

    it("rejects inquiry with untrusted external URL across client and server schemas", () => {
      const payload = {
        ...baseValidInquiry,
        attachment_url: "https://drive.google.com/boq-specs.pdf",
      };

      const clientResult = clientInquirySchema.safeParse(payload);
      const serverResult = serverInquirySchema.safeParse(payload);

      expect(clientResult.success).toBe(false);
      expect(serverResult.success).toBe(false);

      if (!serverResult.success) {
        expect(serverResult.error.flatten().fieldErrors.attachment_url).toBeDefined();
        expect(
          serverResult.error.flatten().fieldErrors.attachment_url?.[0],
        ).toContain("Attachment URL must use HTTPS and belong to a trusted domain");
      }
    });

    it("rejects inquiry with plaintext HTTP URL (SSRF prevention)", () => {
      const payload = {
        ...baseValidInquiry,
        attachment_url: "http://wranglersurgical.com/spec.pdf",
      };

      const serverResult = serverInquirySchema.safeParse(payload);
      expect(serverResult.success).toBe(false);
      if (!serverResult.success) {
        expect(serverResult.error.flatten().fieldErrors.attachment_url).toBeDefined();
      }
    });

    it("rejects inquiry with cloud metadata IP address (SSRF prevention)", () => {
      const payload = {
        ...baseValidInquiry,
        attachment_url: "https://169.254.169.254/latest/meta-data",
      };

      const serverResult = serverInquirySchema.safeParse(payload);
      expect(serverResult.success).toBe(false);
      if (!serverResult.success) {
        expect(serverResult.error.flatten().fieldErrors.attachment_url).toBeDefined();
      }
    });

    it("submitInquiry server function successfully processes trusted attachment URL", async () => {
      const result = await submitInquiry({
        ...baseValidInquiry,
        attachment_url:
          "https://xyz-test.supabase.co/storage/v1/object/public/docs/tender.pdf",
      });

      expect(result.success).toBe(true);
      expect(result.inquiryId).toBeDefined();
    });

    it("submitInquiry server function returns validation error for untrusted URL", async () => {
      const result = await submitInquiry({
        ...baseValidInquiry,
        attachment_url: "https://attacker-domain.com/phishing-spec.pdf",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Validation failed");
      expect(result.fieldErrors?.attachment_url).toBeDefined();
      expect(result.fieldErrors?.attachment_url?.[0]).toContain(
        "Attachment URL must use HTTPS and belong to a trusted domain",
      );
    });
  });

  describe("SEC-AUDIT-04: Open Redirect Defense & sanitizeRedirectUrl (CWE-601)", () => {
    describe("isSafeRelativeRedirect", () => {
      it("accepts valid relative paths within the application", () => {
        expect(isSafeRelativeRedirect("/account")).toBe(true);
        expect(isSafeRelativeRedirect("/account/orders")).toBe(true);
        expect(isSafeRelativeRedirect("/products?category=forceps&sort=price")).toBe(true);
        expect(isSafeRelativeRedirect("/quote/status/12345")).toBe(true);
        expect(isSafeRelativeRedirect("/checkout#payment")).toBe(true);
      });

      it("strictly rejects external absolute URLs (http and https)", () => {
        expect(isSafeRelativeRedirect("https://evil-phishing.com")).toBe(false);
        expect(isSafeRelativeRedirect("http://evil-phishing.com")).toBe(false);
        expect(isSafeRelativeRedirect("https://wranglersurgical.com.attacker.com")).toBe(false);
      });

      it("strictly rejects protocol-relative URLs", () => {
        expect(isSafeRelativeRedirect("//evil.com")).toBe(false);
        expect(isSafeRelativeRedirect("//evil.com/phish")).toBe(false);
        expect(isSafeRelativeRedirect("///evil.com")).toBe(false);
      });

      it("strictly rejects backslash bypasses and path obfuscation", () => {
        expect(isSafeRelativeRedirect("/\\evil.com")).toBe(false);
        expect(isSafeRelativeRedirect("/\\/evil.com")).toBe(false);
        expect(isSafeRelativeRedirect("`\\evil.com")).toBe(false);
        expect(isSafeRelativeRedirect("\\evil.com")).toBe(false);
        expect(isSafeRelativeRedirect("/account\\evil")).toBe(false);
      });

      it("strictly rejects dangerous URI schemes (javascript, data, vbscript)", () => {
        expect(isSafeRelativeRedirect("javascript:alert(1)")).toBe(false);
        expect(isSafeRelativeRedirect("data:text/html,<script>alert(1)</script>")).toBe(false);
        expect(isSafeRelativeRedirect("vbscript:msgbox(1)")).toBe(false);
      });

      it("strictly rejects control characters (CRLF injection / response splitting)", () => {
        expect(isSafeRelativeRedirect("/account\r\nSet-Cookie: evil=1")).toBe(false);
        expect(isSafeRelativeRedirect("/account\u0000admin")).toBe(false);
      });

      it("returns false for null, undefined, empty strings, and non-string types", () => {
        expect(isSafeRelativeRedirect(null)).toBe(false);
        expect(isSafeRelativeRedirect(undefined)).toBe(false);
        expect(isSafeRelativeRedirect("")).toBe(false);
        expect(isSafeRelativeRedirect("   ")).toBe(false);
        expect(isSafeRelativeRedirect(123 as unknown as string)).toBe(false);
      });
    });

    describe("sanitizeRedirectUrl", () => {
      it("returns original safe relative path", () => {
        expect(sanitizeRedirectUrl("/account")).toBe("/account");
        expect(sanitizeRedirectUrl("/quote/status/456")).toBe("/quote/status/456");
        expect(sanitizeRedirectUrl("  /products  ")).toBe("/products");
      });

      it("returns default fallback (/account) when given malicious or invalid URLs", () => {
        expect(sanitizeRedirectUrl("https://evil-phishing.com")).toBe("/account");
        expect(sanitizeRedirectUrl("//evil.com")).toBe("/account");
        expect(sanitizeRedirectUrl("/\\evil.com")).toBe("/account");
        expect(sanitizeRedirectUrl("javascript:alert(1)")).toBe("/account");
        expect(sanitizeRedirectUrl(null)).toBe("/account");
        expect(sanitizeRedirectUrl(undefined)).toBe("/account");
        expect(sanitizeRedirectUrl("")).toBe("/account");
      });

      it("allows custom fallback path when malicious URL is intercepted", () => {
        expect(sanitizeRedirectUrl("https://evil-phishing.com", "/portal")).toBe("/portal");
        expect(sanitizeRedirectUrl("//evil.com", "/custom-fallback")).toBe("/custom-fallback");
      });
    });
  });

  describe("SEC-AUDIT-05: Consolidated Turnstile Edge Security Verification in submitInquiry", () => {
    const baseValidInquiry = {
      name: "Dr. Hamza Tariq",
      email: "procurement@punjabcardiology.gov.pk",
      phone: "+92 42 99203000",
      company_name: "Punjab Institute of Cardiology",
      country_code: "PK",
      inquiry_type: "hospital_tender" as const,
      message:
        "Requesting BOQ quotation for 500 sets of Metzenbaum scissors and surgical clamps.",
      turnstile_token: "mock-turnstile-token",
    };

    it("successfully validates inquiry with valid mock token in test runner", async () => {
      const result = await submitInquiry({
        ...baseValidInquiry,
        turnstile_token: "mock-test-token",
      });

      expect(result.success).toBe(true);
      expect(result.inquiryId).toBeDefined();
    });

    it("successfully validates inquiry with standard Cloudflare test bypass token (1x00000000000000000000AA)", async () => {
      const result = await submitInquiry({
        ...baseValidInquiry,
        turnstile_token: "1x00000000000000000000AA",
      });

      expect(result.success).toBe(true);
      expect(result.inquiryId).toBeDefined();
    });

    it("rejects inquiry when turnstile_token is missing, null, or undefined", async () => {
      const withoutToken = {
        ...baseValidInquiry,
        turnstile_token: undefined,
      };

      const result = await submitInquiry(withoutToken);

      expect(result.success).toBe(false);
      expect(result.error).toContain("Security verification failed");
    });

    it("rejects inquiry when turnstile_token is empty or whitespace", async () => {
      const emptyToken = {
        ...baseValidInquiry,
        turnstile_token: "   ",
      };

      const result = await submitInquiry(emptyToken);

      expect(result.success).toBe(false);
      expect(result.error).toContain("Security verification failed");
    });

    it("accepts optional remoteIp parameter and invokes canonical edge verifier cleanly", async () => {
      const result = await submitInquiry(
        {
          ...baseValidInquiry,
          turnstile_token: "mock-turnstile-test",
        },
        undefined,
        "192.0.2.1",
      );

      expect(result.success).toBe(true);
      expect(result.inquiryId).toBeDefined();
    });

    it("fails fast when database credentials are not configured in non-test runtime (AUDIT-12)", async () => {
      const result = await submitInquiry(
        {
          ...baseValidInquiry,
          turnstile_token: "mock-turnstile-test",
        },
        undefined, // no credentials
        "192.0.2.1",
        false, // isTestEnvironment = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Database service unavailable/i);
    });
  });
});
