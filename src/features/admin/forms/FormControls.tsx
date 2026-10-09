/**
 * Enterprise Admin Form Controls Kit
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { ChevronDown } from "lucide-react";

// ==========================================
// 1. AdminInput
// ==========================================
export interface AdminInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ComponentType<{ className?: string }>;
  suffix?: string;
  isMono?: boolean;
  hasError?: boolean;
}

export const AdminInput = React.forwardRef<HTMLInputElement, AdminInputProps>(
  (
    {
      leadingIcon: LeadingIcon,
      suffix,
      isMono = false,
      hasError = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative flex items-center w-full">
        {LeadingIcon && (
          <div className="absolute left-3 text-[var(--color-steel-400)] pointer-events-none">
            <LeadingIcon className="w-4 h-4" />
          </div>
        )}

        <input
          ref={ref}
          {...props}
          className={`w-full rounded-xs border text-xs text-[var(--color-ink-950)] placeholder-[var(--color-steel-400)] bg-white transition-all focus:outline-hidden ${
            LeadingIcon ? "pl-9" : "pl-3"
          } ${suffix ? "pr-12" : "pr-3"} py-2 ${
            isMono ? "font-mono" : "font-sans"
          } ${
            hasError
              ? "border-red-400 focus:border-red-600 focus:ring-1 focus:ring-red-500/20"
              : "border-[var(--color-steel-300,#D6DDDF)] focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]/20"
          } ${className}`}
        />

        {suffix && (
          <div className="absolute right-3 text-xs font-mono text-[var(--color-steel-500)] pointer-events-none select-none">
            {suffix}
          </div>
        )}
      </div>
    );
  },
);
AdminInput.displayName = "AdminInput";

// ==========================================
// 2. AdminSelect
// ==========================================
export interface AdminSelectOption {
  value: string;
  label: string;
}

export interface AdminSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: AdminSelectOption[];
  hasError?: boolean;
  isMono?: boolean;
}

export const AdminSelect = React.forwardRef<HTMLSelectElement, AdminSelectProps>(
  (
    {
      options,
      hasError = false,
      isMono = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          {...props}
          className={`w-full appearance-none rounded-xs border text-xs text-[var(--color-ink-950)] bg-white pl-3 pr-8 py-2 transition-all cursor-pointer focus:outline-hidden ${
            isMono ? "font-mono" : "font-sans"
          } ${
            hasError
              ? "border-red-400 focus:border-red-600"
              : "border-[var(--color-steel-300,#D6DDDF)] focus:border-[var(--color-petrol-600)]"
          } ${className}`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-[var(--color-steel-400)] absolute right-2.5 top-3 pointer-events-none" />
      </div>
    );
  },
);
AdminSelect.displayName = "AdminSelect";

// ==========================================
// 3. AdminTextarea
// ==========================================
export interface AdminTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
  isMono?: boolean;
}

export const AdminTextarea = React.forwardRef<
  HTMLTextAreaElement,
  AdminTextareaProps
>(({ hasError = false, isMono = false, className = "", ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      {...props}
      className={`w-full rounded-xs border text-xs text-[var(--color-ink-950)] placeholder-[var(--color-steel-400)] bg-white p-3 transition-all focus:outline-hidden ${
        isMono ? "font-mono" : "font-sans"
      } ${
        hasError
          ? "border-red-400 focus:border-red-600"
          : "border-[var(--color-steel-300,#D6DDDF)] focus:border-[var(--color-petrol-600)]"
      } ${className}`}
    />
  );
});
AdminTextarea.displayName = "AdminTextarea";

// ==========================================
// 4. AdminToggle
// ==========================================
export interface AdminToggleProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function AdminToggle({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: AdminToggleProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 select-none">
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={id}
              className="text-xs font-medium text-[var(--color-ink-950)] block cursor-pointer"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-[11px] text-[var(--color-steel-500)] leading-tight">
              {description}
            </p>
          )}
        </div>
      )}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden disabled:opacity-50 disabled:cursor-not-allowed ${
          checked ? "bg-[var(--color-petrol-600)]" : "bg-[var(--color-steel-300)]"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transform ring-0 transition duration-200 ease-in-out ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
