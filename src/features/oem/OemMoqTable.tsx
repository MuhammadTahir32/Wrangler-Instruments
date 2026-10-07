import React from "react";
import { Eyebrow } from "@/components/patterns";
import { Info } from "lucide-react";

export interface MoqTier {
  name: string;
  scope: string;
  moq: string;
  leadTime: string;
  toolingFee: string;
  laserMarking: string;
  packaging: string;
  badge?: string;
}

export const MOQ_TIERS: MoqTier[] = [
  {
    name: "Standard Catalog Private Label",
    scope: "Existing 28-category catalog instruments branded with your company mark and SKU.",
    moq: "50 Units / SKU",
    leadTime: "2–3 Weeks",
    toolingFee: "$0 (Standard Dies)",
    laserMarking: "1 Vector Logo + Part # + Lot",
    packaging: "Branded Tyvek Pouch / Box",
    badge: "MOST POPULAR",
  },
  {
    name: "Branded Procedure Trays & Sets",
    scope: "Complete curated surgery sets (e.g. Minor Surgery, Orthopedic, ENT, Dental Implant trays).",
    moq: "25 Sets",
    leadTime: "3–4 Weeks",
    toolingFee: "$0 (Standard Dies)",
    laserMarking: "All Pieces + Container Lid",
    packaging: "Autoclave Cassette / Foam Insert",
  },
  {
    name: "Custom Die Forging & Modifications",
    scope: "Proprietary jaw curves, bespoke teeth patterns, or surgeon-specific handle dimensions.",
    moq: "100 Units / Pattern",
    leadTime: "4–6 Weeks (14-Day Prototype)",
    toolingFee: "Amortized on 1st Order",
    laserMarking: "Full Custom Specs + UDI DPM",
    packaging: "Custom Printed Tyvek® / Blister",
  },
  {
    name: "Institutional Tender / Container Runs",
    scope: "High-volume hospital supply, ministry tenders, and national distributor supply chains.",
    moq: "1,000+ Units",
    leadTime: "Scheduled Phased Dispatch",
    toolingFee: "Fully Waived",
    laserMarking: "GS1 DataMatrix + Custom Trace",
    packaging: "Palletized Export Sea/Air Freight",
    badge: "VOLUME TIER",
  },
];

export function OemMoqTable(): React.JSX.Element {
  return (
    <div data-testid="oem-moq-table" className="space-y-8">
      <div className="space-y-3">
        <Eyebrow variant="petrol">TRANSPARENT VOLUME TIERS & TIMELINES</Eyebrow>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          Minimum Order Quantities (MOQ) & Delivery Guidance.
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl font-light leading-relaxed">
          We maintain accessible MOQs to help distributor startups launch new product lines, alongside heavy forging capacity capable of delivering 50,000+ units monthly.
        </p>
      </div>

      <div className="overflow-x-auto border border-[var(--border-default)] bg-[var(--surface)]">
        <table className="w-full text-xs text-left">
          <thead className="bg-[var(--surface-sunken)] border-b border-[var(--border-default)] font-mono text-[11px] text-[var(--color-petrol-700)]">
            <tr>
              <th className="p-4">PROGRAM TIER</th>
              <th className="p-4">MINIMUM QUANTITY (MOQ)</th>
              <th className="p-4">PRODUCTION LEAD TIME</th>
              <th className="p-4">TOOLING / DIE FEE</th>
              <th className="p-4">LASER ETCHING INCLUDED</th>
              <th className="p-4">PACKAGING SPEC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
            {MOQ_TIERS.map((tier) => (
              <tr key={tier.name} className="hover:bg-[var(--color-petrol-50)]/40 transition-colors">
                <td className="p-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-heading text-sm text-[var(--text-primary)]">
                      {tier.name}
                    </span>
                    {tier.badge && (
                      <span className="px-1.5 py-0.5 rounded-xs text-[9px] font-mono font-bold uppercase bg-[var(--color-petrol-600)] text-white">
                        {tier.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] max-w-xs leading-relaxed">
                    {tier.scope}
                  </p>
                </td>
                <td className="p-4 font-mono font-bold text-[var(--color-petrol-700)] whitespace-nowrap">
                  {tier.moq}
                </td>
                <td className="p-4 font-mono whitespace-nowrap">{tier.leadTime}</td>
                <td className="p-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                  {tier.toolingFee}
                </td>
                <td className="p-4 text-[11px]">{tier.laserMarking}</td>
                <td className="p-4 text-[11px]">{tier.packaging}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Advisory Note */}
      <div className="p-4 bg-[var(--surface-sunken)] border-l-2 border-[var(--color-petrol-600)] text-xs text-[var(--text-muted)] flex items-start gap-3">
        <Info className="w-4 h-4 text-[var(--color-petrol-600)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-mono font-semibold text-[var(--text-primary)] uppercase block">
            PRE-PRODUCTION PROTOTYPE POLICY
          </span>
          <p>
            For custom tooling or custom laser marking patterns, we produce and courier 3 to 5 physical pre-production samples for surgeon sign-off prior to releasing the balance of the mass-forging batch.
          </p>
        </div>
      </div>
    </div>
  );
}
