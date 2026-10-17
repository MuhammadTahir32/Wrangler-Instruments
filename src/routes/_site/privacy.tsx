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
import { Lock } from "lucide-react";

export const privacyRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/privacy",
  head: () =>
    buildSeoMeta({
      title: "Privacy & Clinical Data Protection Policy",
      description:
        "Privacy and clinical data protection policies of Wrangler Surgical Instruments: minimal PII collection, Cloudflare Turnstile bot defense, zero data monetization, and GDPR/PECA adherence.",
      canonical: "https://wranglersurgical.com/privacy",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ]),
      ]),
    }),
  component: PrivacyPage,
});

const PRIVACY_SECTIONS: LegalSectionItem[] = [
  {
    id: "data-minimization",
    number: "01",
    title: "Introduction & Principle of Data Minimization",
    content: (
      <>
        <p>
          At <strong>Wrangler Surgical Instruments</strong>, we recognize that our clients are healthcare providers, surgical department heads, procurement directors, and clinical distributors. The integrity and privacy of your commercial operations and personal contact information are paramount.
        </p>
        <p>
          We adhere strictly to the principle of <strong>data minimization</strong>: we collect only the minimal data required to respond to your technical quotations, fulfill surgical instrument shipments, generate verified customs export declarations, and maintain legal audit logs. We never sell, lease, or monetize customer records.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border-l-2 border-[var(--color-petrol-600)] text-xs text-[var(--text-muted)] space-y-1">
          <span className="font-mono font-semibold text-[var(--color-petrol-700)] uppercase block">
            CORE PRIVACY PLEDGE
          </span>
          <p>
            No patient health data (PHI) is ever processed or requested on this platform. Our transactions relate solely to institutional B2B procurement and domestic professional surgical equipment supply.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "information-collected",
    number: "02",
    title: "Information We Collect",
    content: (
      <>
        <p>
          We collect personal and organization data in the following distinct scenarios:
        </p>
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              RFQ & Institutional Quote Dossiers:
            </span>{" "}
            Procurement officer name, institutional email address, hospital/distributor organization name, country of operation, phone/WhatsApp number, delivery port of interest, and optional technical drawings or instrument specifications uploaded via our portal.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              Domestic Pakistani Cash on Delivery Orders:
            </span>{" "}
            Clinician/purchaser name, mobile phone number (validated with domestic +92 format for courier dispatch), delivery address, province, city, and clinic/hospital designation.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              Technical Telemetry:
            </span>{" "}
            Server-side event metrics, truncated IP addresses for geo-routing, browser user-agent, and error logging required to keep our global API endpoints performant and secure.
          </div>
        </div>
      </>
    ),
  },
  {
    id: "processing-purpose",
    number: "03",
    title: "Legal Basis & Purpose of Processing",
    content: (
      <>
        <p>
          We process personal data solely on legitimate commercial and legal grounds:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Performance of Contract:</strong> To generate binding proforma invoices, compute freight weights and Incoterms costs, dispatch consignments, and deliver orders.
          </li>
          <li>
            <strong>Statutory & Regulatory Obligations:</strong> Sialkot Chamber of Commerce export certification, Pakistan Customs declarations, State Bank of Pakistan foreign exchange reporting, and ISO 13485:2016 traceability logs.
          </li>
          <li>
            <strong>Legitimate Commercial Interests:</strong> Preventing unauthorized digital scraping of surgical CAD drawings, defending our servers against brute-force attacks, and verifying domestic COD phone orders.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "turnstile-security",
    number: "04",
    title: "Cloudflare Turnstile & Bot Defense (No Tracking Cookies)",
    content: (
      <>
        <p>
          To protect our inquiry endpoints, RFQ builder, and domestic checkout systems against automated malicious bots without compromising user privacy, we deploy <strong>Cloudflare Turnstile</strong>.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--color-petrol-700)] font-mono font-semibold">
            <Lock className="w-4 h-4" />
            <span>PRIVACY-PRESERVING BOT DETECTION</span>
          </div>
          <p className="text-[var(--text-muted)]">
            Unlike legacy CAPTCHA systems, Turnstile never tracks your personal identity, browsing history across other websites, or Google profile data. It analyzes browser cryptographic device signals non-intrusively to verify human presence without showing intrusive puzzle images.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "third-party-storage",
    number: "05",
    title: "Third-Party Disclosures & Cloudflare / Supabase Storage",
    content: (
      <>
        <p>
          We work with verified technology and logistics partners who adhere to rigorous data security agreements:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2 text-xs">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono font-semibold text-[var(--color-petrol-700)]">
              DATABASE & CLOUD INFRASTRUCTURE
            </span>
            <p className="text-[var(--text-muted)]">
              Supabase (PostgreSQL with Row Level Security) and Cloudflare Workers (edge compute). All database secrets remain strictly server-isolated with default-deny policies.
            </p>
          </div>
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono font-semibold text-[var(--color-petrol-700)]">
              DOMESTIC COURIER INTEGRATION
            </span>
            <p className="text-[var(--text-muted)]">
              Leopards Courier and TCS Pakistan receive recipient name, verified contact number, and destination address solely for parcel delivery and cash collection.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "cross-border-transfers",
    number: "06",
    title: "Cross-Border Data Transfers (EU/UK GDPR & PECA Standards)",
    content: (
      <>
        <p>
          Given our international export footprint spanning the United Kingdom, European Union, Middle East, and North America, technical data may be processed through international edge nodes located within the European Economic Area (EEA) and the United States.
        </p>
        <p>
          All international data transfers comply with the European Commission Standard Contractual Clauses (SCCs) and the Prevention of Electronic Crimes Act (PECA 2016) of Pakistan.
        </p>
      </>
    ),
  },
  {
    id: "retention-schedules",
    number: "07",
    title: "Data Retention & Secure Deletion Schedules",
    content: (
      <>
        <p>
          We retain information according to regulatory requirements:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Commercial Orders & Invoices:</strong> Retained for a minimum of seven (7) years to comply with Pakistan Revenue Authority and international medical device sales audit statutes.
          </li>
          <li>
            <strong>Pending Quotations:</strong> RFQ inquiries that do not convert into active orders are securely archived after eighteen (18) months.
          </li>
          <li>
            <strong>Contact Form Inquiries:</strong> General inquiries are automatically purged from our outbox logs after ninety (90) days.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "statutory-rights",
    number: "08",
    title: "Your Statutory Rights & Contacting the Privacy Officer",
    content: (
      <>
        <p>
          Depending on your jurisdiction, you have the right to request access to your personal records, rectify inaccurate contact information, request erasure of non-mandatory historical records, or restrict processing.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-2 text-xs">
          <span className="font-mono font-semibold text-[var(--color-petrol-700)] block">
            PRIVACY & DATA PROTECTION CONTACT
          </span>
          <p className="text-[var(--text-muted)]">
            To exercise your rights or request a full data export, contact our compliance officer at:
          </p>
          <div className="font-mono text-xs text-[var(--text-primary)] space-y-0.5">
            <div>Email: <a href="mailto:privacy@wranglersurgical.com" className="text-[var(--primary)] underline">privacy@wranglersurgical.com</a></div>
            <div>Attn: Data Protection Officer, Wrangler Surgical Instruments</div>
            <div>M.M. Alam Road, Gulberg III, Lahore 54660, Pakistan</div>
          </div>
        </div>
      </>
    ),
  },
];

export function PrivacyPage(): React.JSX.Element {
  return (
    <LegalDocumentLayout
      documentId="WRG-LEG-PRV-2026"
      version="1.0.4"
      effectiveDate="October 07, 2026"
      jurisdiction="Global (GDPR, UK DPA 2018 & PECA 2016 Compliant)"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Legal" },
        { label: "Privacy Policy" },
      ]}
      eyebrow="CLINICAL DATA GOVERNANCE & PRIVACY"
      title="Privacy & Data Protection Policy"
      description="How Wrangler Surgical Instruments safeguards commercial RFQ dossiers, client contact details, domestic delivery addresses, and server telemetry."
      activePath="/privacy"
      sections={PRIVACY_SECTIONS}
    />
  );
}
