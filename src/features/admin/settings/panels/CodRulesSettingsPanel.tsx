/**
 * Domestic COD & Payment Rules Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Banknote, ShieldAlert, CheckCircle2, AlertCircle } from "lucide-react";
import type { CodRulesSettings } from "../admin-settings-store";

export interface CodRulesSettingsPanelProps {
  codRules: CodRulesSettings;
  onChange: (updates: Partial<CodRulesSettings>) => void;
}

export function CodRulesSettingsPanel({
  codRules,
  onChange,
}: CodRulesSettingsPanelProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Banknote className="w-5 h-5 text-emerald-700" />
            Domestic Cash-on-Delivery (COD) & Payment Policies
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Rules governing domestic Pakistan orders, threshold safety limits, OTP phone authentication, and sales tax.
          </p>
        </div>
      </div>

      {/* Primary Toggle & Safety Envelope */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-steel-100">
          <div>
            <div className="text-sm font-bold text-ink-950">
              Domestic COD Commerce Gateway
            </div>
            <p className="text-xs text-steel-500 mt-0.5">
              Allow Pakistani clinics and hospitals to check out via Cash-on-Delivery.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={codRules.isCodEnabled}
              onChange={(e) => onChange({ isCodEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-steel-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-steel-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        {/* Order Bounds Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="cod-min-order"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Minimum Domestic Order (PKR) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 font-mono font-bold text-steel-400">
                Rs.
              </span>
              <input
                id="cod-min-order"
                type="number"
                value={codRules.minOrderPkr}
                onChange={(e) =>
                  onChange({ minOrderPkr: Number(e.target.value) || 0 })
                }
                className="w-full pl-11 pr-3 py-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-steel-500 mt-1">
              Minimum checkout amount for domestic packaging eligibility.
            </p>
          </div>

          <div>
            <label
              htmlFor="cod-max-order"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Maximum COD Risk Ceiling (PKR) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 font-mono font-bold text-steel-400">
                Rs.
              </span>
              <input
                id="cod-max-order"
                type="number"
                value={codRules.maxOrderPkr}
                onChange={(e) =>
                  onChange({ maxOrderPkr: Number(e.target.value) || 0 })
                }
                className="w-full pl-11 pr-3 py-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-steel-500 mt-1">
              Domestic orders exceeding this ceiling require prepayment or RFQ.
            </p>
          </div>
        </div>

        {/* Verification & Tax Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="flex items-start gap-3 p-3 bg-steel-50 border border-steel-200 rounded">
            <input
              id="cod-phone-verify"
              type="checkbox"
              checked={codRules.requirePhoneVerification}
              onChange={(e) =>
                onChange({ requirePhoneVerification: e.target.checked })
              }
              className="mt-0.5 rounded border-steel-300 text-petrol-700 focus:ring-petrol-700"
            />
            <label
              htmlFor="cod-phone-verify"
              className="text-xs text-ink-950 cursor-pointer"
            >
              <div className="font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                Require Phone / WhatsApp Verification
              </div>
              <p className="text-steel-600 text-[11px] mt-0.5">
                Enforces validation of Pakistani mobile format (+92 3XX XXXXXXX) to reduce return-to-origin fraud.
              </p>
            </label>
          </div>

          <div className="flex items-start gap-3 p-3 bg-steel-50 border border-steel-200 rounded">
            <input
              id="cod-tax-included"
              type="checkbox"
              checked={codRules.pricesIncludeTax}
              onChange={(e) =>
                onChange({ pricesIncludeTax: e.target.checked })
              }
              className="mt-0.5 rounded border-steel-300 text-petrol-700 focus:ring-petrol-700"
            />
            <label
              htmlFor="cod-tax-included"
              className="text-xs text-ink-950 cursor-pointer"
            >
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-petrol-700" />
                Listed Prices Include Sales Tax
              </div>
              <p className="text-steel-600 text-[11px] mt-0.5">
                Calculate invoice with inclusive tax rather than adding {codRules.taxRatePercent}% at checkout.
              </p>
            </label>
          </div>
        </div>

        {/* Tax Rate & Default Courier */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
          <div>
            <label
              htmlFor="cod-tax-rate"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Domestic Sales Tax Rate (%)
            </label>
            <div className="relative">
              <input
                id="cod-tax-rate"
                type="number"
                value={codRules.taxRatePercent}
                onChange={(e) =>
                  onChange({ taxRatePercent: Number(e.target.value) || 0 })
                }
                className="w-full p-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <span className="absolute right-3 top-2 font-bold text-steel-500">
                %
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="cod-courier-base"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Default Standard Courier Fee (PKR)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 font-mono font-bold text-steel-400">
                Rs.
              </span>
              <input
                id="cod-courier-base"
                type="number"
                value={codRules.standardCourierFeePkr}
                onChange={(e) =>
                  onChange({
                    standardCourierFeePkr: Number(e.target.value) || 0,
                  })
                }
                className="w-full pl-11 pr-3 py-2 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Customer Handover Instructions */}
        <div>
          <label
            htmlFor="cod-instructions"
            className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
          >
            Customer Handover & Courier Inspection Notice
          </label>
          <textarea
            id="cod-instructions"
            rows={3}
            value={codRules.codInstructions}
            onChange={(e) => onChange({ codInstructions: e.target.value })}
            className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none text-xs"
          />
          <p className="text-[10px] text-steel-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-steel-400" />
            Displayed on order confirmation receipt and inside domestic shipping slips.
          </p>
        </div>
      </div>
    </div>
  );
}
