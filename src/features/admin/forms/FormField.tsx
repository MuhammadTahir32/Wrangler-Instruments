/**
 * Standardized Admin Form Field Wrapper Component
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { AlertCircle } from "lucide-react";

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  badge,
  children,
  className = "",
}: FormFieldProps): React.JSX.Element {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Label and Eyebrow Cluster */}
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="block text-xs font-mono font-medium uppercase tracking-wider text-[var(--color-steel-700,#445356)] select-none"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>

        {badge && (
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-600)] border border-[var(--color-steel-200)]">
            {badge}
          </span>
        )}
      </div>

      {/* Input Child */}
      <div>{children}</div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-1.5 text-xs text-red-600 mt-1 font-sans"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Description / Hint */}
      {!error && hint && (
        <p className="text-[11px] text-[var(--color-steel-500)] font-sans leading-snug">
          {hint}
        </p>
      )}
    </div>
  );
}
