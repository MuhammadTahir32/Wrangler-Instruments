/**
 * International RFQ & Quote SLA Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Clock, Globe, Landmark } from "lucide-react";
import type { QuoteSlaSettings } from "../admin-settings-store";

export interface QuoteSlaSettingsPanelProps {
  quoteSla: QuoteSlaSettings;
  onChange: (updates: Partial<QuoteSlaSettings>) => void;
}

export function QuoteSlaSettingsPanel({
  quoteSla,
  onChange,
}: QuoteSlaSettingsPanelProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            International RFQ Pipeline, SLA Timers & Export Terms
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Global hospital tender turnaround SLA countdown thresholds, price-lock durations, Incoterms, and proforma banking data.
          </p>
        </div>
      </div>

      {/* SLA Timers Card */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Clock className="w-4 h-4 text-petrol-700" />
          Turnaround SLA Commitments
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="sla-standard-hours"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Standard RFQ Response SLA (Hours) *
            </label>
            <div className="relative">
              <input
                id="sla-standard-hours"
                type="number"
                value={quoteSla.standardTargetSlaHours}
                onChange={(e) =>
                  onChange({
                    standardTargetSlaHours: Number(e.target.value) || 24,
                  })
                }
                className="w-full p-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-xs font-medium text-steel-500">
                Hours
              </span>
            </div>
            <p className="text-[10px] text-steel-500 mt-1">
              Guaranteed institutional quotation turnaround SLA displayed to overseas buyers.
            </p>
          </div>

          <div>
            <label
              htmlFor="sla-urgent-hours"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Urgent / Surgical Tender SLA (Hours) *
            </label>
            <div className="relative">
              <input
                id="sla-urgent-hours"
                type="number"
                value={quoteSla.urgentTargetSlaHours}
                onChange={(e) =>
                  onChange({
                    urgentTargetSlaHours: Number(e.target.value) || 12,
                  })
                }
                className="w-full p-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-xs font-medium text-steel-500">
                Hours
              </span>
            </div>
            <p className="text-[10px] text-steel-500 mt-1">
              Fast-track deadline for hospital tenders flagged as priority.
            </p>
          </div>
        </div>
      </div>

      {/* Commercial Terms & Export Currency */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Globe className="w-4 h-4 text-petrol-700" />
          Commercial Export Terms & Validity
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label
              htmlFor="sla-currency"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Default Export Currency *
            </label>
            <select
              id="sla-currency"
              value={quoteSla.defaultExportCurrency}
              onChange={(e) =>
                onChange({
                  defaultExportCurrency: e.target.value as "USD" | "EUR" | "GBP",
                })
              }
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none font-bold"
            >
              <option value="USD">USD ($) — US Dollars</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pounds</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sla-pricelock-days"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Default Price-Lock Duration *
            </label>
            <div className="relative">
              <input
                id="sla-pricelock-days"
                type="number"
                value={quoteSla.defaultPriceLockDays}
                onChange={(e) =>
                  onChange({
                    defaultPriceLockDays: Number(e.target.value) || 30,
                  })
                }
                className="w-full p-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-xs font-medium text-steel-500">
                Days
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="sla-incoterm"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Standard Incoterms 2020 *
            </label>
            <select
              id="sla-incoterm"
              value={quoteSla.defaultIncoterm}
              onChange={(e) =>
                onChange({
                  defaultIncoterm: e.target.value as "FOB" | "CIF" | "EXW" | "CFR",
                })
              }
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none font-bold"
            >
              <option value="FOB">FOB — Free on Board (Karachi / Sialkot Dry Port)</option>
              <option value="CIF">CIF — Cost, Insurance & Freight</option>
              <option value="EXW">EXW — Ex Works Factory</option>
              <option value="CFR">CFR — Cost & Freight</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="sla-payment-terms"
            className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
          >
            Default International Payment Terms *
          </label>
          <textarea
            id="sla-payment-terms"
            rows={2}
            value={quoteSla.defaultPaymentTerms}
            onChange={(e) => onChange({ defaultPaymentTerms: e.target.value })}
            className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none text-xs"
          />
        </div>
      </div>

      {/* Proforma Banking Wire Credentials */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Landmark className="w-4 h-4 text-petrol-700" />
          Proforma Invoice Bank Wire Instructions
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label
              htmlFor="bank-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Bank Name *
            </label>
            <input
              id="bank-name"
              type="text"
              value={quoteSla.bankName}
              onChange={(e) => onChange({ bankName: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bank-branch"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Bank Branch *
            </label>
            <input
              id="bank-branch"
              type="text"
              value={quoteSla.bankBranch}
              onChange={(e) => onChange({ bankBranch: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bank-swift"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              SWIFT / BIC Code *
            </label>
            <input
              id="bank-swift"
              type="text"
              value={quoteSla.bankSwiftBic}
              onChange={(e) => onChange({ bankSwiftBic: e.target.value })}
              className="w-full font-mono font-bold p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
