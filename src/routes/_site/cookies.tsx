import React from "react";
import { createRoute } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import type { LegalSectionItem } from "@/features/legal";
import { LegalDocumentLayout } from "@/features/legal";
import { Shield, Database } from "lucide-react";

export const cookiesRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/cookies",
  head: () =>
    buildSeoMeta({
      title: "Cookie & Web Analytics Policy",
      description:
        "Cookie usage policy of Wrangler Surgical Instruments: minimal functional cookies, Turnstile security verification, local storage basket persistence, and privacy-first analytics.",
      canonical: "https://wranglersurgical.com/cookies",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Cookie Policy", path: "/cookies" },
        ]),
      ]),
    }),
  component: CookiesPage,
});

const COOKIES_SECTIONS: LegalSectionItem[] = [
  {
    id: "minimalist-approach",
    number: "01",
    title: "What Are Cookies & Our Minimalist Approach",
    content: (
      <>
        <p>
          Cookies are compact text strings placed on your computer or mobile device by your web browser when visiting web applications. They allow websites to remember user state, session authentication tokens, and interface preferences.
        </p>
        <p>
          At <strong>Wrangler Surgical Instruments</strong>, we reject invasive tracking technology. We do not deploy third-party advertising cookies, cross-site behavioral retargeting scripts, or social media tracking pixels. Our digital storefront is engineered to function cleanly with the absolute minimum set of functional and security cookies.
        </p>
      </>
    ),
  },
  {
    id: "essential-cookies",
    number: "02",
    title: "Essential Functional Cookies (Supabase Auth & Sessions)",
    content: (
      <>
        <p>
          These cookies are strictly necessary for the technical operation of our platform. Without these cookies, authenticated customer portal sessions and secure staff administration cannot function:
        </p>
        <div className="overflow-x-auto my-3 border border-[var(--border-default)]">
          <table className="w-full text-xs text-left">
            <thead className="bg-[var(--surface-sunken)] border-b border-[var(--border-default)] font-mono text-[11px] text-[var(--color-petrol-700)]">
              <tr>
                <th className="p-3">Cookie Name</th>
                <th className="p-3">Purpose</th>
                <th className="p-3">Duration</th>
                <th className="p-3">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
              <tr>
                <td className="p-3 font-mono font-medium">sb-access-token</td>
                <td className="p-3">Encrypted JWT authenticating staff and customer portal sessions via Supabase SSR.</td>
                <td className="p-3 font-mono">1 Hour</td>
                <td className="p-3 text-[var(--color-success-solid)] font-semibold">Strictly Necessary</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-medium">sb-refresh-token</td>
                <td className="p-3">Cryptographically signs session rotation without requiring constant re-login.</td>
                <td className="p-3 font-mono">30 Days</td>
                <td className="p-3 text-[var(--color-success-solid)] font-semibold">Strictly Necessary</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-medium">wrg_theme</td>
                <td className="p-3">Stores user preference for high-contrast or standard display mode.</td>
                <td className="p-3 font-mono">1 Year</td>
                <td className="p-3 text-[var(--color-info-solid)] font-semibold">Functional Preference</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "security-turnstile",
    number: "03",
    title: "Security & Anti-Abuse Cookies (Cloudflare Turnstile)",
    content: (
      <>
        <p>
          To safeguard against automated DDoS attacks, malicious form submission bots, and quote spam, we utilize <strong>Cloudflare Turnstile</strong>.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--color-petrol-700)] font-mono font-semibold">
            <Shield className="w-4 h-4" />
            <span>CLOUDFLARE BOT VERIFICATION TOKENS</span>
          </div>
          <p className="text-[var(--text-muted)]">
            Cloudflare may set temporary tokens (such as <code>cf_clearance</code>) to authenticate that your browser has successfully passed an automated challenge. These tokens are strictly security-oriented, non-identifying, and contain no personal tracking telemetry.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "browser-storage",
    number: "04",
    title: "Browser Local Storage (Basket & RFQ Temporary Persistence)",
    content: (
      <>
        <p>
          In addition to HTTP cookies, our application utilizes browser <code>localStorage</code> to deliver an uninterrupted shopping and quotation experience:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2 text-xs">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <Database className="w-3.5 h-3.5" />
              <span>wrangler_basket</span>
            </div>
            <p className="text-[var(--text-muted)]">
              Stores instruments added to your Quote Basket or COD Cart so you don&rsquo;t lose your selected instrument quantities if you refresh or navigate across pages.
            </p>
          </div>
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <Database className="w-3.5 h-3.5" />
              <span>wrangler_recent_searches</span>
            </div>
            <p className="text-[var(--text-muted)]">
              Remembers your recent catalog search queries locally in your browser for convenient fast-filtering during instrument selection.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "privacy-analytics",
    number: "05",
    title: "Privacy-First Analytics (Zero Tracking Cookies)",
    content: (
      <>
        <p>
          To understand catalog performance and monitor server availability across Europe, North America, and Asia, we utilize <strong>Cloudflare Web Analytics</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Cookie-less:</strong> Cloudflare Web Analytics does not write any cookies to your hard drive or browser storage.
          </li>
          <li>
            <strong>No Fingerprinting:</strong> It does not track users across websites or construct behavioral profiles.
          </li>
          <li>
            <strong>Aggregated Metrics:</strong> Metrics collected include page view counts, geographical region (country-level), device type, and page load speed.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookie-management",
    number: "06",
    title: "Managing & Disabling Browser Cookies",
    content: (
      <>
        <p>
          You have full control over cookie storage through your browser settings. You can configure your browser to block all cookies, alert you before accepting a cookie, or delete existing cookies upon browser close:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-muted)]">
          <li><strong>Google Chrome:</strong> Settings &rarr; Privacy and security &rarr; Third-party cookies</li>
          <li><strong>Mozilla Firefox:</strong> Settings &rarr; Privacy &amp; Security &rarr; Enhanced Tracking Protection</li>
          <li><strong>Apple Safari:</strong> Settings &rarr; Privacy &rarr; Block all cookies</li>
          <li><strong>Microsoft Edge:</strong> Settings &rarr; Cookies and site permissions &rarr; Manage and delete cookies</li>
        </ul>
        <p className="text-xs text-[var(--text-muted)] pt-2">
          <em>Note:</em> Disabling strictly necessary session cookies will prevent authenticated access to the customer portal and staff administrative dashboards.
        </p>
      </>
    ),
  },
];

export function CookiesPage(): React.JSX.Element {
  return (
    <LegalDocumentLayout
      documentId="WRG-LEG-CKI-2026"
      version="1.0.4"
      effectiveDate="October 07, 2026"
      jurisdiction="Global (Privacy-First, Zero Third-Party Advertising Trackers)"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Legal" },
        { label: "Cookie Policy" },
      ]}
      eyebrow="COOKIE & DATA TRACKING TRANSPARENCY"
      title="Cookie & Web Analytics Policy"
      description="Detailed technical disclosures regarding session cookies, anti-bot security tokens, local storage persistence, and our cookie-free analytics methodology."
      activePath="/cookies"
      sections={COOKIES_SECTIONS}
    />
  );
}
