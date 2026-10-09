/**
 * Institutional & Factory Identity Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Building2, ShieldCheck, Mail, Phone, MapPin } from "lucide-react";
import type { CompanySettings } from "../admin-settings-store";

export interface CompanySettingsPanelProps {
  company: CompanySettings;
  onChange: (updates: Partial<CompanySettings>) => void;
}

export function CompanySettingsPanel({
  company,
  onChange,
}: CompanySettingsPanelProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Building2 className="w-5 h-5 text-petrol-700" />
            Institutional & Manufacturing Entity Identity
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Global brand identity, primary Sialkot manufacturing plant, and registered fiscal & regulatory credentials.
          </p>
        </div>
      </div>

      {/* Corporate Details */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          Corporate Credentials
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="comp-brand-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Public Trade Brand *
            </label>
            <input
              id="comp-brand-name"
              type="text"
              value={company.brandName}
              onChange={(e) => onChange({ brandName: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-legal-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Registered Legal Entity *
            </label>
            <input
              id="comp-legal-name"
              type="text"
              value={company.legalEntityName}
              onChange={(e) => onChange({ legalEntityName: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-established-year"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Established Year
            </label>
            <input
              id="comp-established-year"
              type="number"
              value={company.establishedYear}
              onChange={(e) =>
                onChange({ establishedYear: Number(e.target.value) || 2007 })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-origin-city"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Origin Manufacturing Hub
            </label>
            <input
              id="comp-origin-city"
              type="text"
              value={company.originCity}
              onChange={(e) => onChange({ originCity: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Physical Plant & Regional Office Addresses */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-petrol-700" />
          Manufacturing Facility & Commercial Hub
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="comp-sialkot-address"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Sialkot Production Plant & Passivation Works *
            </label>
            <textarea
              id="comp-sialkot-address"
              rows={3}
              value={company.sialkotFactoryAddress}
              onChange={(e) =>
                onChange({ sialkotFactoryAddress: e.target.value })
              }
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-lahore-address"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Lahore Commercial Sales & Logistics Hub
            </label>
            <textarea
              id="comp-lahore-address"
              rows={3}
              value={company.lahoreOfficeAddress}
              onChange={(e) =>
                onChange({ lahoreOfficeAddress: e.target.value })
              }
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Communications & Hotlines */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Mail className="w-4 h-4 text-petrol-700" />
          Institutional Communications & Hotlines
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="comp-export-email"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              International Export Inquiries Email *
            </label>
            <input
              id="comp-export-email"
              type="email"
              value={company.exportSalesEmail}
              onChange={(e) => onChange({ exportSalesEmail: e.target.value })}
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-general-email"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              General Corporate Inquiries Email
            </label>
            <input
              id="comp-general-email"
              type="email"
              value={company.generalInquiryEmail}
              onChange={(e) =>
                onChange({ generalInquiryEmail: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-telephone"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Telephone Switchboard
            </label>
            <input
              id="comp-telephone"
              type="text"
              value={company.telephoneNumber}
              onChange={(e) => onChange({ telephoneNumber: e.target.value })}
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-whatsapp"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              24/7 WhatsApp Concierge Hotline
            </label>
            <div className="relative">
              <input
                id="comp-whatsapp"
                type="text"
                value={company.whatsappConciergeNumber}
                onChange={(e) =>
                  onChange({ whatsappConciergeNumber: e.target.value })
                }
                className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <Phone className="w-4 h-4 text-emerald-600 absolute right-2.5 top-2.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Fiscal & Regulatory Registry IDs */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-petrol-700" />
          Fiscal, Chamber & Regulatory Registrations
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label
              htmlFor="comp-ntn"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              National Tax Number (NTN) *
            </label>
            <input
              id="comp-ntn"
              type="text"
              value={company.ntnNumber}
              onChange={(e) => onChange({ ntnNumber: e.target.value })}
              className="w-full font-mono font-bold p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-strn"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Sales Tax Reg # (STRN)
            </label>
            <input
              id="comp-strn"
              type="text"
              value={company.strnNumber}
              onChange={(e) => onChange({ strnNumber: e.target.value })}
              className="w-full font-mono font-bold p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-scci"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              SCCI Member Reg #
            </label>
            <input
              id="comp-scci"
              type="text"
              value={company.scciRegistrationNumber}
              onChange={(e) =>
                onChange({ scciRegistrationNumber: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-fda"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              US FDA Owner-Operator #
            </label>
            <input
              id="comp-fda"
              type="text"
              value={company.fdaOwnerOperatorNumber}
              onChange={(e) =>
                onChange({ fdaOwnerOperatorNumber: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="comp-duns"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              D-U-N-S Number
            </label>
            <input
              id="comp-duns"
              type="text"
              value={company.dunsNumber}
              onChange={(e) => onChange({ dunsNumber: e.target.value })}
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
