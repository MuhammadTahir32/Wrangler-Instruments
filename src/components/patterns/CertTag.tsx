import React from "react";
import { ArrowUpRight, FileCheck2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CertTagProps {
  name: string;
  authority: string;
  certificateNumber: string;
  validUntil?: string;
  status?: "active" | "renewal" | "expired";
  documentUrl?: string;
  state?: "default" | "loading" | "disabled";
  className?: string;
  onClick?: () => void;
}

/**
 * CertTag — Verifiable Regulatory Badge Card
 * Features official issuing authority credentials, certificate identifiers,
 * validity status pills, and direct verification links.
 */
export function CertTag({
  name,
  authority,
  certificateNumber,
  validUntil = "2027",
  status = "active",
  documentUrl,
  state = "default",
  className,
  onClick,
}: CertTagProps): React.JSX.Element {
  if (state === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading regulatory certificate"
        className={cn(
          "p-4 rounded-none bg-[var(--surface)] border border-[var(--border-subtle)] animate-pulse space-y-3",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 bg-[var(--color-steel-200)] rounded" />
          <div className="h-4 w-12 bg-[var(--color-steel-200)] rounded" />
        </div>
        <div className="h-3 w-32 bg-[var(--color-steel-200)] rounded" />
        <div className="h-3 w-20 bg-[var(--color-steel-200)] rounded" />
      </div>
    );
  }

  const isExpired = status === "expired";
  const isRenewal = status === "renewal" || state === "disabled" || isExpired;

  const statusIndicator = {
    active: {
      color: "bg-[var(--color-success-solid)]",
      textColor: "text-[var(--color-success-solid)]",
      label: `Active · Valid to ${validUntil}`,
    },
    renewal: {
      color: "bg-[var(--color-warning-solid)]",
      textColor: "text-[var(--color-warning-solid)]",
      label: "Audit Renewal in Progress",
    },
    expired: {
      color: "bg-[var(--color-error-solid)]",
      textColor: "text-[var(--color-error-solid)]",
      label: "Verification Required",
    },
  }[status];

  const content = (
    <>
      {/* Top Header: Authority & Security Icon */}
      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
        <span className="font-semibold uppercase tracking-wider text-[var(--text-primary)]">
          {authority}
        </span>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span className="text-[10px] uppercase">VERIFIED</span>
        </div>
      </div>

      {/* Main Standard Name */}
      <div>
        <h4 className="text-sm sm:text-base font-bold font-heading text-[var(--text-primary)] tracking-tight">
          {name}
        </h4>
        <div className="font-mono text-xs text-[var(--color-steel-600)] mt-0.5 flex items-center gap-1">
          <FileCheck2 className="w-3 h-3 text-[var(--color-petrol-500)] shrink-0" />
          <span>Reg: {certificateNumber}</span>
        </div>
      </div>

      {/* Status Pill & Action Hint */}
      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              statusIndicator.color,
              status === "active" && "animate-pulse"
            )}
          />
          <span className={statusIndicator.textColor}>
            {statusIndicator.label}
          </span>
        </div>

        {documentUrl && !isRenewal && (
          <span className="text-[var(--color-petrol-600)] group-hover:text-[var(--color-petrol-700)] flex items-center gap-0.5 font-medium">
            <span>PDF</span>
            <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        )}
      </div>
    </>
  );

  const containerClasses = cn(
    "group block p-4 bg-[var(--surface)] border border-[var(--border-default)] transition-all duration-150 select-none space-y-3",
    !isRenewal && "hover:border-[var(--color-petrol-500)] hover:shadow-sm",
    isRenewal && "opacity-60 cursor-not-allowed bg-[var(--surface-sunken)]",
    "focus-visible active:translate-y-[1px]",
    className
  );

  if (documentUrl && !isRenewal) {
    return (
      <a
        href={documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={containerClasses}
        aria-label={`View ${name} certificate document from ${authority}`}
      >
        {content}
      </a>
    );
  }

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick && !isRenewal ? 0 : undefined}
      onClick={!isRenewal ? onClick : undefined}
      className={containerClasses}
    >
      {content}
    </div>
  );
}
