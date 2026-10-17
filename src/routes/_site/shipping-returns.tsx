import React from "react";
import { createRoute, redirect } from "@tanstack/react-router";
import { siteRoute } from "../_site";
import {
  buildSeoMeta,
  buildCombinedJsonLd,
  buildBreadcrumbsJsonLd,
} from "@/lib/seo";
import type { LegalSectionItem } from "@/features/legal";
import { LegalDocumentLayout } from "@/features/legal";
import { Truck, PackageCheck, AlertTriangle, ShieldCheck, MapPin } from "lucide-react";

export const shippingReturnsRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/shipping-returns",
  head: () =>
    buildSeoMeta({
      title: "Shipping Logistics & Returns Policy (Domestic COD & Export)",
      description:
        "Official shipping, COD terms, and medical returns policy: domestic Cash on Delivery via Leopards/TCS across Pakistan, free shipping above PKR 10,000, and international air/sea freight.",
      canonical: "https://wranglersurgical.com/shipping-returns",
      jsonLd: buildCombinedJsonLd([
        buildBreadcrumbsJsonLd([
          { name: "Home", path: "/" },
          { name: "Shipping & Returns", path: "/shipping-returns" },
        ]),
      ]),
    }),
  component: ShippingReturnsPage,
});

/**
 * Convenience redirect from /shipping to /shipping-returns
 */
export const shippingRedirectRoute = createRoute({
  getParentRoute: () => siteRoute,
  path: "/shipping",
  loader: () => redirect({ to: "/shipping-returns" }),
});

const SHIPPING_SECTIONS: LegalSectionItem[] = [
  {
    id: "supply-lanes",
    number: "01",
    title: "Dual Supply Lanes: Domestic Pakistan vs Global Institutional Export",
    content: (
      <>
        <p>
          Wrangler Surgical operates two distinct supply lanes calibrated to our diverse customer base:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2 text-xs">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <Truck className="w-4 h-4" />
              <span>DOMESTIC PAKISTAN SUPPLY LANE</span>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">
              Catering to clinics, hospitals, and private practitioners nationwide. Fulfilled via rapid Cash on Delivery (COD) and overland express courier dispatch from our Lahore logistics hub.
            </p>
          </div>
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[var(--color-petrol-700)]">
              <PackageCheck className="w-4 h-4" />
              <span>GLOBAL INSTITUTIONAL EXPORT LANE</span>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">
              Serving healthcare ministries, NHS procurement trusts, and medical device distributors worldwide. Fulfilled through formal RFQ dossiers, bulk air cargo (SKT), or ocean container freight (Karachi).
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "domestic-cod-logistics",
    number: "02",
    title: "Domestic Cash on Delivery (COD) Logistics (Leopards / TCS Network)",
    content: (
      <>
        <p>
          Domestic shipments within Pakistan are handled exclusively by established medical-grade logistics carriers: <strong>Leopards Courier Service</strong> and <strong>TCS Express</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Coverage:</strong> All major metropolitan zones across Punjab, Sindh, Khyber Pakhtunkhwa (KPK), Balochistan, and Islamabad Capital Territory.
          </li>
          <li>
            <strong>Delivery Timelines:</strong> 2 to 3 business days for major urban centers (Karachi, Lahore, Rawalpindi, Islamabad, Faisalabad, Multan, Peshawar, Quetta); 3 to 5 business days for regional districts.
          </li>
          <li>
            <strong>Tracking & Notification:</strong> An automated SMS tracking dispatch number is transmitted as soon as the consignment clears our warehouse manifest.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cod-eligibility",
    number: "03",
    title: "COD Eligibility, Order Value Cap (PKR 50,000) & Phone Verification",
    content: (
      <>
        <p>
          To maintain transactional integrity and prevent non-delivery fraud, domestic Cash on Delivery orders must satisfy the following conditions:
        </p>
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              Maximum Order Cap:
            </span>{" "}
            Single COD orders cannot exceed <strong>PKR 50,000</strong>. Orders exceeding this threshold require advance bank transfer (IBFT) or direct corporate credit arrangements.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              Mandatory Phone Verification:
            </span>{" "}
            Prior to warehouse dispatch, a verification call or SMS token validation is dispatched to the +92 contact number provided during checkout. Unverified orders will be placed on hold for 48 hours before automated cancellation.
          </div>
          <div className="p-3 border border-[var(--border-default)]">
            <span className="font-mono font-semibold text-[var(--color-petrol-600)]">
              Standard Catalog Only:
            </span>{" "}
            Custom laser-engraved sets, custom instrument modifications, or large bulk tenders are not eligible for COD and must proceed through the RFQ dossier lane.
          </div>
        </div>
      </>
    ),
  },
  {
    id: "freight-rates",
    number: "04",
    title: "Domestic Freight Rates & Free Shipping (Orders above PKR 10,000)",
    content: (
      <>
        <p>
          Our domestic shipping fee structure is transparent and automated:
        </p>
        <div className="p-4 bg-[var(--surface-sunken)] border-l-2 border-[var(--color-petrol-600)] text-xs text-[var(--text-primary)] space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--color-petrol-700)] font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>FREE DOMESTIC SHIPPING THRESHOLD</span>
          </div>
          <p>
            All domestic Pakistani orders with a net merchandise total of <strong>PKR 10,000 or greater</strong> qualify for <strong>100% Free Shipping</strong> nationwide.
          </p>
        </div>
        <p className="text-xs sm:text-sm pt-2">
          For orders below PKR 10,000, flat courier transit fees are applied at checkout based on geographical delivery zone:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-muted)]">
          <li><strong>Punjab & Federal Territory:</strong> PKR 350 flat rate</li>
          <li><strong>Sindh & Khyber Pakhtunkhwa:</strong> PKR 450 flat rate</li>
          <li><strong>Balochistan & Remote Regions:</strong> PKR 600 flat rate</li>
        </ul>
      </>
    ),
  },
  {
    id: "international-export",
    number: "05",
    title: "International Freight Dispatch (Air Freight SKT & Sea Freight Karachi)",
    content: (
      <>
        <p>
          Export shipments originate directly from Sialkot, the world-renowned surgical instrument manufacturing hub:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2 text-xs">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono font-semibold text-[var(--color-petrol-700)] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              AIR CARGO (SIALKOT INTL - SKT)
            </span>
            <p className="text-[var(--text-muted)]">
              Express air freight via Emirates SkyCargo, Qatar Airways Cargo, and Turkish Cargo for standard lead times of 4 to 7 business days to UK, EU, US, and Middle East gateways.
            </p>
          </div>
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-1">
            <span className="font-mono font-semibold text-[var(--color-petrol-700)] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              OCEAN CARGO (PORT QASIM / KARACHI)
            </span>
            <p className="text-[var(--text-muted)]">
              Full container load (FCL) and less-than-container load (LCL) consolidated freight for high-volume distributor supply and hospital tender contracts.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "lead-times-customs",
    number: "06",
    title: "Delivery Lead Times, Customs Clearance & Incoterms",
    content: (
      <>
        <p>
          Production and dispatch schedules depend on product availability and order classification:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>In-Stock Clinical Sets:</strong> Dispatched within 24 to 48 hours from our logistics warehouse.
          </li>
          <li>
            <strong>Contract Forging & OEM Production:</strong> 4 to 6 weeks standard manufacturing lead time, subject to batch size and custom die tooling requirements.
          </li>
          <li>
            <strong>Customs Documentation:</strong> Export shipments are accompanied by a complete regulatory dossier: Commercial Invoice, Packing List, Certificate of Origin (SCCI issued), Form-E (State Bank of Pakistan), and ASTM F899 Mill Test Certificates.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "medical-returns",
    number: "07",
    title: "Medical Return Policy: Sterile Barrier Protection & Batch Verification",
    content: (
      <>
        <p>
          Due to strict infection control regulations, hospital safety requirements, and EU MDR Class Is / ISO 13485 standards, our return policy for medical devices adheres to uncompromising hygienic protocols:
        </p>
        <div className="p-4 bg-[var(--color-error-tint)] border-l-2 border-[var(--color-error-solid)] text-xs text-[var(--text-primary)] space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--color-error-solid)]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>NON-RETURNABLE STERILE ITEMS</span>
          </div>
          <p>
            SUSI™ Single-Use Instruments with breached, opened, punctured, or compromised sterile Tyvek peel pouches cannot be returned under any circumstances. Once the sterile barrier is breached, the instrument is legally categorized as potentially contaminated.
          </p>
        </div>
        <p className="text-xs sm:text-sm pt-2">
          Reusable instruments may be returned within <strong>14 calendar days</strong> of receipt provided they remain unused, in their original protective tip tubing and individual packaging, with the tamper-evident seal intact.
        </p>
      </>
    ),
  },
  {
    id: "damaged-transit",
    number: "08",
    title: "Damaged In-Transit Claims & Inspection Window (14 Days)",
    content: (
      <>
        <p>
          In the rare event of transit damage, packaging rupture, or batch quantity discrepancy:
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
          <li>
            <strong>Notify Within 14 Days:</strong> Buyer must submit a formal inspection discrepancy report to <a href="mailto:support@wranglersurgical.com" className="text-[var(--primary)] underline font-mono">support@wranglersurgical.com</a> within fourteen (14) business days of parcel receipt.
          </li>
          <li>
            <strong>Evidentiary Requirements:</strong> Reports must include photographic evidence of the damaged shipping carton, courier tracking waybill, and high-resolution images of the defective instrument jaws, tips, or ratchets.
          </li>
          <li>
            <strong>Resolution:</strong> Upon verification by our QA department, replacement instruments will be dispatched immediately via priority courier at our expense, or a full credit memo issued to your account.
          </li>
        </ol>
      </>
    ),
  },
];

export function ShippingReturnsPage(): React.JSX.Element {
  return (
    <LegalDocumentLayout
      documentId="WRG-LEG-SHP-2026"
      version="1.0.4"
      effectiveDate="October 07, 2026"
      jurisdiction="Pakistan (Domestic COD) & Global Air/Sea Corridors"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Legal" },
        { label: "Shipping & COD Policy" },
      ]}
      eyebrow="FULFILLMENT, DISPATCH & MEDICAL RETURNS"
      title="Shipping Logistics & Returns Policy"
      description="Operational policies governing domestic Pakistani Cash on Delivery (COD) dispatches via Leopards/TCS, international air/sea freight, and sterile barrier return requirements."
      activePath="/shipping-returns"
      sections={SHIPPING_SECTIONS}
    />
  );
}
