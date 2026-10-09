/**
 * Product Editor Dossier: Tab 2 (Technical & Metallurgy)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 2
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import type { AdminProduct } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput, AdminSelect } from "../../forms/FormControls";

export interface TabMetallurgyProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabMetallurgy({
  product,
  onChange,
}: TabMetallurgyProps): React.JSX.Element {
  const alloyOptions = [
    { value: "German AISI 420 Martensitic", label: "German AISI 420 Martensitic (Standard Surgical)" },
    { value: "AISI 440C High-Carbon", label: "AISI 440C High-Carbon Martensitic (Hardened Edge)" },
    { value: "AISI 316L Austenitic", label: "AISI 316L Austenitic (Non-Magnetic / Corrosion Resistant)" },
    { value: "Titanium Grade 5 (Ti-6Al-4V)", label: "Titanium Grade 5 Ti-6Al-4V (Micro / Neuro)" },
    { value: "Tungsten Carbide (TC Inlay)", label: "Tungsten Carbide TC Gold Inlay (HRC 68+)" },
  ];

  const jointOptions = [
    { value: "Box Joint Precision Milled", label: "Box Joint (Continuous Calibration)" },
    { value: "Screw Lock Accessible", label: "Screw Lock (Dismountable for Sharpening)" },
    { value: "Spring Action Double Leaf", label: "Spring Action (Double Leaf Forceps)" },
    { value: "Solid Forged Monobloc", label: "Solid Forged Monobloc (Scalpel / Probe)" },
  ];

  const handleLengthMmChange = (mm: number): void => {
    const inches = parseFloat((mm / 25.4).toFixed(1));
    onChange({ length_mm: mm, length_inch: inches });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Alloy Metallurgy & Rockwell Hardness */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Metallurgical Composition & Surface Hardness
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Raw Material Stainless Alloy" required htmlFor="mat-alloy">
            <AdminSelect
              id="mat-alloy"
              options={alloyOptions}
              value={product.material}
              onChange={(e) => onChange({ material: e.target.value })}
            />
          </FormField>

          <FormField label="Rockwell Hardness Rating" required htmlFor="hardness">
            <AdminSelect
              id="hardness"
              value={product.hardness_hrc}
              onChange={(e) => onChange({ hardness_hrc: e.target.value })}
              options={[
                { value: "HRC 48–52", label: "HRC 48–52 (Standard Clamping / Probing)" },
                { value: "HRC 50–54", label: "HRC 50–54 (Surgical Forceps & Retractors)" },
                { value: "HRC 54–58", label: "HRC 54–58 (Dissecting Scissors & Shears)" },
                { value: "HRC 68–72", label: "HRC 68–72 (Tungsten Carbide Jaws)" },
              ]}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Autoclave Longevity Rating" htmlFor="autoclave">
            <AdminSelect
              id="autoclave"
              value={product.autoclave_cycles}
              onChange={(e) => onChange({ autoclave_cycles: e.target.value })}
              options={[
                { value: "500+ Cycles at 134°C", label: "500+ Cycles at 134°C (Triple-Forged Reusable)" },
                { value: "200+ Cycles at 134°C", label: "200+ Cycles at 134°C (Standard Clinic Reusable)" },
                { value: "Single Use Non-Autoclavable", label: "Single-Use Sterile Disposable (SUSI)" },
              ]}
            />
          </FormField>

          <FormField label="Joint Assembly Construction" htmlFor="joint-type">
            <AdminSelect
              id="joint-type"
              options={jointOptions}
              value={product.joint_type}
              onChange={(e) => onChange({ joint_type: e.target.value })}
            />
          </FormField>
        </div>
      </div>

      {/* 2. Physical Dimensions & Calibrated Metrics */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Geometric Calibration & Anatomical Tips
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Total Length (Millimeters)" required htmlFor="length-mm">
            <AdminInput
              id="length-mm"
              type="number"
              isMono
              suffix="mm"
              value={product.length_mm}
              onChange={(e) => handleLengthMmChange(Number(e.target.value))}
            />
          </FormField>

          <FormField label="Length (Inches Equivalent)" htmlFor="length-inch">
            <AdminInput
              id="length-inch"
              type="number"
              isMono
              suffix="in"
              value={product.length_inch}
              onChange={(e) => onChange({ length_inch: Number(e.target.value) })}
            />
          </FormField>

          <FormField label="Jaw / Working End Length" htmlFor="jaw-mm">
            <AdminInput
              id="jaw-mm"
              type="number"
              isMono
              suffix="mm"
              value={product.jaw_length_mm}
              onChange={(e) => onChange({ jaw_length_mm: Number(e.target.value) })}
            />
          </FormField>
        </div>

        <FormField label="Working Tip Profile / Teeth Geometry" htmlFor="tip-profile">
          <AdminInput
            id="tip-profile"
            value={product.tip_profile}
            onChange={(e) => onChange({ tip_profile: e.target.value })}
            placeholder="e.g. 1x2 Micro Teeth, Cross-Serrated Tungsten, Plain Atraumatic"
          />
        </FormField>
      </div>
    </div>
  );
}
