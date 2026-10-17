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
import { AlertCircle, CheckCircle2 } from "lucide-react";

export const termsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/terms",
  head: () =>
    buildSeoMeta({
      title: "Terms of Supply & Institutional Procurement",
      description:
        "Official terms of supply for Wrangler Surgical Instruments: institutional quotation validity, Incoterms 2020 definitions, domestic COD rules, ASTM F899 material standards, and limited liability.",
      canonical: "https://wranglersurgical.com/terms",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Supply", path: "/terms" },
        ]),
      ]),
    }),
  component: TermsPage,
});

const TERMS_SECTIONS: LegalSectionItem[] = [
  {
    id: "scope-acceptance",
    number: "01",
    title: "Scope, Clinical Intent & Acceptance of Terms",
    content: (
      <>
        <p>
          These Terms of Supply (&ldquo;Terms&rdquo;) govern all commercial quotations, purchase orders, digital Cash on Delivery (COD) transactions, and contract manufacturing engagements entered into with <strong>Wrangler Surgical Instruments</strong> (operating from Sambrial Road, Sialkot 51310, Punjab, Pakistan, and corporate logistics at M.M. Alam Road, Gulberg III, Lahore, Pakistan).
        </p>
        <p>
          By submitting a digital Request for Quotation (RFQ) dossier, accepting a proforma invoice, or placing an order via our digital storefront, the purchasing organization, healthcare authority, distributor, or individual customer (&ldquo;Buyer&rdquo;) unequivocally agrees to be bound by these Terms.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border-l-2 border-[var(--color-petrol-600)] text-xs text-[var(--text-muted)] space-y-1">
          <span className="font-mono font-semibold text-[var(--color-petrol-700)] uppercase block">
            CLINICAL SPECIFICATION NOTE
          </span>
          <p>
            All instruments supplied by Wrangler Surgical are intended exclusively for certified medical, surgical, dental, and veterinary procedures by licensed practitioners or healthcare institutions. Any off-label, modified, or unauthorized mechanical utilization voids all manufacturer warranties.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "quotations-pricing",
    number: "02",
    title: "Quotation Dossiers & Price Validity (30-Day Proforma)",
    content: (
      <>
        <p>
          Due to the fluctuating global market prices of certified German AISI 420 martensitic steel, titanium alloys, and international freight surcharges, commercial quotations generated through our RFQ builder remain valid for <strong>thirty (30) calendar days</strong> from the formal date of proforma issuance unless explicitly stated otherwise in writing.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Currency & Denomination:</strong> Export orders are invoiced in United States Dollars (USD), Euros (EUR), or British Pounds (GBP). Domestic Pakistani shipments are quoted and payable exclusively in Pakistani Rupees (PKR).
          </li>
          <li>
            <strong>Price Adjustments:</strong> Wrangler Surgical reserves the right to issue revised proforma estimates if the Buyer alters instrument technical specifications, dimensions, laser marking requests, or batch quantities after initial quotation issuance.
          </li>
          <li>
            <strong>Written Confirmation:</strong> An order is deemed accepted only upon formal issuance of an Order Confirmation Document signed by an authorized commercial officer of Wrangler Surgical.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "moq-tooling",
    number: "03",
    title: "Minimum Order Quantities (MOQ) & OEM Tooling",
    content: (
      <>
        <p>
          To maintain stringent calibration tolerances across our hot-drop forging dies and CNC milling centers, orders are subject to Minimum Order Quantities based on instrument category:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono text-xs font-semibold text-[var(--color-petrol-700)]">
              STANDARD REUSABLE CATALOG
            </span>
            <p className="text-xs text-[var(--text-muted)]">
              Stock catalog items require an MOQ of 10 to 25 units per SKU for export distribution, or single-unit purchases for domestic clinics via Cash on Delivery.
            </p>
          </div>
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono text-xs font-semibold text-[var(--color-petrol-700)]">
              CUSTOM OEM & PRIVATE LABEL
            </span>
            <p className="text-xs text-[var(--text-muted)]">
              Custom patterns, proprietary curvatures, or private-label laser-marked lines typically require a minimum forging run of 100 units per pattern, with tooling amortization billed on initial production.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "incoterms-export",
    number: "04",
    title: "Incoterms 2020 & International Shipping Terms",
    content: (
      <>
        <p>
          International export consignments are executed strictly in accordance with the International Chamber of Commerce (ICC) <strong>Incoterms® 2020</strong> rules. The applicable Incoterm is explicitly stated on each commercial invoice:
        </p>
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              FOB (Free on Board — Sialkot Airport / Karachi Port):
            </span>{" "}
            Wrangler Surgical delivers goods cleared for export on board the designated vessel/aircraft. Risk transfers to Buyer once loaded.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              CIF / CFR (Cost, Insurance and Freight):
            </span>{" "}
            Wrangler Surgical arranges and prepays ocean/air transport to the named destination port. Marine insurance is procured for CIF terms.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              EXW (Ex Works — Sambrial Factory, Sialkot):
            </span>{" "}
            Buyer assumes all freight, export clearance, and transit liabilities upon release at our factory dispatch dock.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              DDP (Delivered Duty Paid):
            </span>{" "}
            Available exclusively for institutional partners in pre-approved jurisdictions with local import clearance handling.
          </div>
        </div>
      </>
    ),
  },
  {
    id: "domestic-cod",
    number: "05",
    title: "Domestic Pakistani Supply & Cash on Delivery (COD) Rules",
    content: (
      <>
        <p>
          For licensed domestic surgeons, dental practitioners, and clinics operating within the Islamic Republic of Pakistan:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Cash on Delivery (COD) Eligibility:</strong> Orders containing non-customized stock instruments up to a maximum value of <strong>PKR 50,000</strong> are eligible for COD dispatch via certified domestic logistics partners (Leopards Courier / TCS).
          </li>
          <li>
            <strong>Payment Requirement:</strong> Exact payment in Pakistani Rupees (PKR) must be handed to the courier dispatch agent upon parcel delivery. Pre-delivery unsealing of sterile barrier packaging is prohibited prior to payment settlement.
          </li>
          <li>
            <strong>Verification:</strong> Wrangler Surgical logistics reserves the right to conduct SMS/phone verification with the recipient prior to dispatching high-value surgical sets.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "warranty-inspection",
    number: "06",
    title: "Quality Warranty, ASTM F899 Metallurgy & Batch Inspection",
    content: (
      <>
        <p>
          Wrangler Surgical warrants that all reusable surgical instruments conform rigorously to international standards:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-2 text-xs">
          <div className="p-3 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>ASTM F899</span>
            </div>
            <p className="text-[var(--text-muted)]">
              High-chromium German AISI 420 Martensitic and Austenitic stainless steels verified by optical emission spectrography.
            </p>
          </div>
          <div className="p-3 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>ASTM A967</span>
            </div>
            <p className="text-[var(--text-muted)]">
              Nitric acid chemical passivation generating a dense chromium-oxide barrier against autoclave pitting and corrosion.
            </p>
          </div>
          <div className="p-3 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>5-YEAR WARRANTY</span>
            </div>
            <p className="text-[var(--text-muted)]">
              Five-year replacement guarantee covering material defects, box-lock fractures, and premature tungsten-carbide jaw delamination.
            </p>
          </div>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Warranty exclusions include damage resulting from mechanical misuse, acid-based cleaning chemicals, improper ultrasonic baths, dropped tips, or modifications by unauthorized third parties.
        </p>
      </>
    ),
  },
  {
    id: "sterile-barrier",
    number: "07",
    title: "Sterile Barrier Packaging & SUSI Single-Use Guarantee",
    content: (
      <>
        <p>
          For our <strong>SUSI Single-Use Surgical Instruments</strong> series:
        </p>
        <p>
          Instruments are sealed in ISO 11607 compliant medical Tyvek/film sterile blisters and sterilized using validated Gamma Irradiation (ISO 11137) or Ethylene Oxide (ISO 11135). Each blister features an integrated chemical indicator verifying sterilization status.
        </p>
        <div className="p-4 bg-[var(--color-warning-tint)] border-l-2 border-[var(--color-warning-solid)] text-xs text-[var(--text-primary)] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--color-warning-solid)]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>SINGLE-USE WARNING (MDR 2017/745 COMPLIANCE)</span>
          </div>
          <p>
            SUSI instruments are strictly labeled with the international single-use symbol (do not re-use). Any hospital or clinic attempting re-sterilization or re-use assumes all civil and criminal liability for patient cross-contamination.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "liability-jurisdiction",
    number: "08",
    title: "Limitation of Liability, Force Majeure & Sialkot Jurisdiction",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, Wrangler Surgical&rsquo;s aggregate liability for any claim arising out of breach of contract, negligence, or product defect shall not exceed the total net purchase price actually received by Wrangler Surgical for the specific instrument batch giving rise to the claim.
        </p>
        <p>
          Neither party shall be liable for delivery delays or performance failures caused by events beyond reasonable control (&ldquo;Force Majeure&rdquo;), including civil unrest, export embargoes, airport cargo closures, severe raw material shortages, or port strikes.
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-1 text-xs">
          <span className="font-mono font-semibold text-[var(--color-petrol-700)] block">
            GOVERNING LAW & ARBITRATION
          </span>
          <p className="text-[var(--text-muted)]">
            These Terms are governed by and construed under the laws of the Islamic Republic of Pakistan. Any dispute arising out of or in connection with these Terms shall be subject to amicable negotiation, failing which it shall be referred to binding arbitration conducted in Sialkot, Pakistan, under the Arbitration Act, 1940, or international commercial arbitration rules mutually agreed upon.
          </p>
        </div>
      </>
    ),
  },
];

export function TermsPage(): React.JSX.Element {
  return (
    <LegalDocumentLayout
      documentId="WRG-LEG-TOS-2026"
      version="1.0.4"
      effectiveDate="October 07, 2026"
      jurisdiction="Sialkot, Pakistan / International Incoterms 2020"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Legal" },
        { label: "Terms of Supply" },
      ]}
      eyebrow="COMMERCIAL GOVERNANCE & PROCUREMENT"
      title="Terms of Supply & Institutional Procurement"
      description="Standard terms of engagement for international hospital procurement dossiers, tender agreements, Incoterms 2020 export logistics, and domestic Cash on Delivery supply."
      activePath="/terms"
      sections={TERMS_SECTIONS}
    />
  );
}
