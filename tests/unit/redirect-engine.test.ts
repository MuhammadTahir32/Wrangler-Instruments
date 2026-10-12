import { describe, it, expect } from "vitest";
import {
  resolveRedirect,
  handleLegacyRedirects,
  normalizePath,
  calculateRedirectStats,
  exportRedirectManifest,
  REDIRECT_RULES,
} from "../../src/features/admin/migration/redirect-engine";

describe("301 Redirect Engine & Edge Middleware (P7-06)", () => {
  describe("Exact Route Modernization", () => {
    it("redirects legacy corporate routes cleanly", () => {
      const about = resolveRedirect("/about-us");
      expect(about).not.toBeNull();
      expect(about?.status).toBe(301);
      expect(about?.redirectUrl).toBe("/company");

      const contact = resolveRedirect("/contact-us");
      expect(contact).not.toBeNull();
      expect(contact?.redirectUrl).toBe("/contact");
    });

    it("redirects quality & regulatory routes", () => {
      const qa = resolveRedirect("/quality-assurance");
      expect(qa?.redirectUrl).toBe("/quality");

      const certs = resolveRedirect("/certificates");
      expect(certs?.redirectUrl).toBe("/quality/certifications");

      const rd = resolveRedirect("/r-d");
      expect(rd?.redirectUrl).toBe("/quality/research-development");

      const mdr = resolveRedirect("/mdr");
      expect(mdr?.redirectUrl).toBe("/solutions/single-use");
    });

    it("promotes clinical education guides from /sustainability/ to /resources/ hub", () => {
      const electro = resolveRedirect("/sustainability/how-electrosurgery-works");
      expect(electro?.redirectUrl).toBe("/resources/how-electrosurgery-works");

      const types = resolveRedirect("/sustainability/types-of-surgical-instruments");
      expect(types?.redirectUrl).toBe("/resources/types-of-surgical-instruments");

      const care = resolveRedirect("/sustainability/care-sterilization-of-equipment");
      expect(care?.redirectUrl).toBe("/resources/care-sterilization-of-equipment");
    });

    it("reroutes deprecated retail trappings to B2B Quote Basket and Basket routes", () => {
      const wishlist = resolveRedirect("/wishlist");
      expect(wishlist?.redirectUrl).toBe("/quote");
      expect(wishlist?.reason).toContain("Retail pattern deprecated");

      const appt = resolveRedirect("/book-appointment");
      expect(appt?.redirectUrl).toBe("/quote");

      const cart = resolveRedirect("/cart");
      expect(cart?.redirectUrl).toBe("/basket");
    });
  });

  describe("Dynamic Pattern & Wildcard Redirection", () => {
    it("rewrites singular /product/:slug to plural /products/:slug", () => {
      const res = resolveRedirect("/product/mayo-hegar-180");
      expect(res).not.toBeNull();
      expect(res?.status).toBe(301);
      expect(res?.redirectUrl).toBe("/products/mayo-hegar-180");
    });

    it("rewrites /product-category/:slug to clean /categories/:slug", () => {
      const res = resolveRedirect("/product-category/forceps");
      expect(res).not.toBeNull();
      expect(res?.status).toBe(301);
      expect(res?.redirectUrl).toBe("/categories/forceps");
    });
  });

  describe("Path Normalization & Query String Preservation", () => {
    it("handles trailing slashes gracefully without duplicate redirect hops", () => {
      const res = resolveRedirect("/about-us/");
      expect(res?.redirectUrl).toBe("/company");
    });

    it("handles case insensitivity cleanly", () => {
      const res = resolveRedirect("/ABOUT-US");
      expect(res?.redirectUrl).toBe("/company");
    });

    it("handles full absolute URL input", () => {
      const res = resolveRedirect("https://wrangler.pk/about-us");
      expect(res?.redirectUrl).toBe("/company");
    });

    it("preserves query parameters and tracking tags", () => {
      const res = resolveRedirect("/product/metzenbaum-scissors?utm_source=email&v=1");
      expect(res?.redirectUrl).toBe("/products/metzenbaum-scissors?utm_source=email&v=1");
    });

    it("attaches immutable Edge caching headers", () => {
      const res = resolveRedirect("/mdr");
      expect(res?.headers["Cache-Control"]).toBe("public, max-age=31536000, immutable");
      expect(res?.headers["Location"]).toBe("/solutions/single-use");
    });

    it("returns null for modern, non-redirected paths", () => {
      const res = resolveRedirect("/products/mayo-hegar-180");
      expect(res).toBeNull();
    });
  });

  describe("Cloudflare Worker Edge Handler", () => {
    it("returns an edge Response with status 301 and Location header for matched legacy URLs", () => {
      const response = handleLegacyRedirects("https://wranglersurgical.com/wishlist");
      expect(response).not.toBeNull();
      expect(response?.status).toBe(301);
      expect(response?.headers.get("Location")).toBe("/quote");
      expect(response?.headers.get("Cache-Control")).toContain("max-age=31536000");
    });

    it("returns null for unmatched application routes allowing standard router pass-through", () => {
      const response = handleLegacyRedirects("https://wranglersurgical.com/contact");
      expect(response).toBeNull();
    });
  });

  describe("Manifest & Statistics", () => {
    it("calculates accurate redirect statistics across all categories", () => {
      const stats = calculateRedirectStats();
      expect(stats.totalRules).toBe(REDIRECT_RULES.length);
      expect(stats.exactRules).toBeGreaterThanOrEqual(15);
      expect(stats.patternRules).toBe(2);
      expect(stats.brokenDestinations).toBe(0);
      expect(stats.circularRedirects).toBe(0);
    });

    it("exports clean deployment manifest matching schema", () => {
      const manifest = exportRedirectManifest();
      expect(manifest.version).toBe("2.0");
      expect(manifest.redirects.length).toBe(REDIRECT_RULES.length);
      expect(manifest.redirects[0]).toHaveProperty("from");
      expect(manifest.redirects[0]).toHaveProperty("to");
      expect(manifest.redirects[0]).toHaveProperty("status");
    });
  });
});
