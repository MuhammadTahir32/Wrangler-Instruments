/**
 * Product Editor Dossier: Tab 5 (Compliance & Certificates)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 5
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import type { AdminProduct } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput, AdminSelect } from "../../forms/FormControls";
import { MultiBadgePicker } from "../../forms/MultiBadgePicker";
import { ShieldCheck, FileText } from "lucide-react";

export interface TabComplianceProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabCompliance({
  product,
  onChange,
}: TabComplianceProps): React.JSX.Element {
  const certificateSuggestions = [
    "ISO 13485:2016",
    "CE MDR 2017/745 Class Ir",
    "US FDA 510(k) Listed",
    "UKCA Medical Conformity",
    "EN ISO 14971 Risk Management",
    "ASTM F899 Stainless Steel",
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Regulatory Marks & Certifications */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
            Regulatory Standards & Verifiable Compliance Marks
          </h3>
        </div>

        <FormField
          label="Attached Regulatory Certifications"
          hint="Select or type certifications displayed on the instrument's public compliance badge strip."
        >
          <MultiBadgePicker
            values={product.certifications}
            onChange={(certs) => onChange({ certifications: certs })}
            suggestions={certificateSuggestions}
            placeholder="Type standard (e.g. ISO 13485) and press Enter..."
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <FormField label="EU MDR Classification" required htmlFor="mdr-class">
            <AdminSelect
              id="mdr-class"
              value={product.mdr_class}
              onChange={(e) => onChange({ mdr_class: e.target.value })}
              options={[
                { value: "Class Ir (Reusable Surgical)", label: "Class Ir (Reusable Surgical Device)" },
                { value: "Class Is (Sterile Single-Use)", label: "Class Is (Sterile Single-Use SUSI)" },
                { value: "Class I (Non-Sterile)", label: "Class I (Non-Sterile General Clinical)" },
                { value: "Class IIa (Active Device)", label: "Class IIa (Electrosurgery & Active)" },
              ]}
            />
          </FormField>

          <FormField label="IFU / Sterilization Instructions Document URL" htmlFor="ifu-url">
            <AdminInput
              id="ifu-url"
              leadingIcon={FileText}
              isMono
              value={product.ifu_document_url}
              onChange={(e) => onChange({ ifu_document_url: e.target.value })}
              placeholder="/docs/ifu/ifu-standard.pdf"
            />
          </FormField>
        </div>
      </div>

      {/* 2. Audit Trail Notice */}
      <div className="p-4 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-xs text-[var(--color-steel-600)] space-y-1">
        <span className="font-mono font-semibold text-[var(--color-ink-950)] block">
          EU MDR 2017/745 Technical Documentation Note
        </span>
        <p className="font-sans leading-relaxed">
          Modifying metallurgical alloy specifications or regulatory marks updates the technical product file. Any export dossier generated after this change will reference the updated compliance parameters.
        </p>
      </div>
    </div>
  );
}
