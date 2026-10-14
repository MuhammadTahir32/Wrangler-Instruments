import React, { useState, useCallback } from "react";
import { ArrowUpRight, Download, FileCheck2, RotateCw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMotion } from "@/components/motion/useMotion";

export interface CertTagProps {
  name: string;
  authority: string;
  certificateNumber: string;
  validUntil?: string;
  status?: "active" | "renewal" | "expired";
  documentUrl?: string;
  scope?: string;
  deviceClasses?: string[];
  region?: string;
  state?: "default" | "loading" | "disabled";
  className?: string;
  onClick?: () => void;
  flipEnabled?: boolean;
}

/**
 * CertTag — Verifiable Regulatory Badge Card (P8-03)
 *
 * Requirements:
 * - 3D Flip Card or expandable inspection docket on click/hover/keyboard.
 * - Front: Issuing body, certificate number, active status pill, and direct PDF link.
 * - Back: Audited manufacturing scope, device classes (Class I/Ir/Is), and official document download.
 * - Motion: Caliper elevation (-2px), Petrol-500 hairline glow, pulsing active beacon.
 * - Reduced-Motion: Non-3D instantaneous view swap without rotation lag.
 * - Accessible: Keyboard-operable with Enter/Space, aria-expanded, and clean focus-visible rings.
 */
export function CertTag({
  name,
  authority,
  certificateNumber,
  validUntil = "2027",
  status = "active",
  documentUrl,
  scope,
  deviceClasses = [],
  region,
  state = "default",
  className,
  onClick,
  flipEnabled = true,
}: CertTagProps): React.JSX.Element {
  const [isFlipped, setIsFlipped] = useState(false);
  const { prefersReducedMotion } = useMotion();

  const handleFlipToggle = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      if (!flipEnabled || state === "disabled" || status === "expired") return;
      e.stopPropagation();
      setIsFlipped((prev) => !prev);
      onClick?.();
    },
    [flipEnabled, state, status, onClick]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleFlipToggle(e);
      }
    },
    [handleFlipToggle]
  );

  if (state === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading regulatory certificate"
        className={cn(
          "p-5 rounded-none bg-[var(--surface)] border border-[var(--border-subtle)] animate-pulse space-y-3",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-[var(--color-steel-200)] rounded" />
          <div className="h-4 w-12 bg-[var(--color-steel-200)] rounded" />
        </div>
        <div className="h-4 w-40 bg-[var(--color-steel-200)] rounded" />
        <div className="h-3 w-24 bg-[var(--color-steel-200)] rounded" />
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

  // Base card surface classes
  const cardBorderClass = isRenewal
    ? "opacity-60 bg-[var(--surface-sunken)] cursor-not-allowed border-[var(--border-subtle)]"
    : isFlipped
    ? "border-[var(--color-petrol-600)] shadow-md"
    : "border-[var(--border-default)] hover:border-[var(--color-petrol-500)] hover:shadow-sm";

  // When reduced-motion is requested, skip 3D rotation and swap views directly
  if (prefersReducedMotion) {
    return (
      <article
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-expanded={isFlipped}
        aria-label={`${name} regulatory certificate card`}
        className={cn(
          "p-5 bg-[var(--surface)] border transition-colors select-none space-y-4 focus-visible:outline-2 focus-visible:outline-[var(--color-petrol-600)]",
          cardBorderClass,
          className
        )}
      >
        {!isFlipped ? (
          <>
            {/* Front Header */}
            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
              <span className="font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {authority}
              </span>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                <span className="text-[10px] uppercase font-bold text-[var(--color-petrol-700)]">
                  {region ? `${region} VERIFIED` : "VERIFIED"}
                </span>
              </div>
            </div>

            {/* Standard Name & Reg */}
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-bold font-heading text-[var(--text-primary)] tracking-tight">
                {name}
              </h4>
              <div className="font-mono text-xs text-[var(--color-steel-600)] flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5 text-[var(--color-petrol-500)] shrink-0" />
                <span>Reg: {certificateNumber}</span>
              </div>
            </div>

            {/* Status & Toggle Footer */}
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className={cn("w-2 h-2 rounded-full", statusIndicator.color)} />
                <span className={statusIndicator.textColor}>{statusIndicator.label}</span>
              </div>

              <div className="flex items-center gap-2">
                {documentUrl && (
                  <a
                    href={documentUrl}
                    target="_blank"
                    download
                    rel="noopener noreferrer"
                    aria-label={`View ${name} certificate document from ${authority}`}
                    className="text-[var(--color-petrol-600)] hover:text-[var(--color-petrol-800)] flex items-center gap-0.5 font-medium hover:underline"
                  >
                    <span>PDF</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {scope && (
                  <button
                    type="button"
                    onClick={handleFlipToggle}
                    className="text-[var(--color-tungsten-700)] hover:text-[var(--color-tungsten-800)] font-semibold flex items-center gap-1"
                  >
                    <span>Scope Details</span>
                    <RotateCw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Back Header */}
            <div className="flex items-center justify-between text-xs font-mono border-b border-[var(--border-subtle)] pb-2">
              <span className="font-bold text-[var(--color-petrol-700)]">AUDITED SCOPE</span>
              <button
                type="button"
                onClick={handleFlipToggle}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1 font-semibold"
              >
                <span>Back</span>
                <RotateCw className="w-3 h-3" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-light">
              {scope || "Third-party audited technical documentation conforming to statutory standards."}
            </p>

            {deviceClasses.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {deviceClasses.map((cls) => (
                  <span
                    key={cls}
                    className="text-[10px] font-mono px-2 py-0.5 bg-[var(--surface-sunken)] text-[var(--color-steel-700)] border border-[var(--border-subtle)]"
                  >
                    {cls}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono">
              <span className="text-[var(--text-muted)] text-[11px]">Valid: {validUntil}</span>
              {documentUrl && (
                <a
                  href={documentUrl}
                  target="_blank"
                  download
                  rel="noopener noreferrer"
                  className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-semibold"
                >
                  <span>Download PDF</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </>
        )}
      </article>
    );
  }

  // 3D Flip Card Interactive Shell
  return (
    <article
      aria-label={`${name} regulatory certificate card`}
      className={cn(
        "group relative select-none [perspective:1000px] h-full min-h-[195px]",
        className
      )}
    >
      <div
        className={cn(
          "w-full h-full relative [transform-style:preserve-3d] transition-transform duration-500 ease-out",
          isFlipped && "[transform:rotateY(180deg)]"
        )}
      >
        {/* ================================================================= */}
        {/* Front Face: ID-Badge Credentials & Registration */}
        {/* ================================================================= */}
        <div
          className={cn(
            "absolute inset-0 p-4 sm:p-4.5 bg-[var(--surface)] border transition-all duration-200 [backface-visibility:hidden] flex flex-col justify-between space-y-2.5",
            cardBorderClass,
            isFlipped
              ? "opacity-0 pointer-events-none z-0"
              : "opacity-100 pointer-events-auto z-10 group-hover:-translate-y-0.5 group-hover:shadow-sm"
          )}
        >
          {/* Top & Center Clickable Area as native button without nested links */}
          <button
            type="button"
            onClick={handleFlipToggle}
            onKeyDown={handleKeyDown}
            aria-expanded={isFlipped}
            aria-label={`${name} regulatory certificate card. Press Enter to ${isFlipped ? "flip back" : "inspect scope"}`}
            className="w-full text-left flex-1 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-petrol-600)] rounded-2xs"
          >
            {/* Top Header: Authority & Verified Seal */}
            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] w-full">
              <span className="font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {authority}
              </span>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                <span className="text-[10px] uppercase font-bold text-[var(--color-petrol-700)]">
                  {region ? `${region} VERIFIED` : "VERIFIED"}
                </span>
              </div>
            </div>

            {/* Center Identity */}
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-bold font-heading text-[var(--text-primary)] tracking-tight">
                {name}
              </h4>
              <div className="font-mono text-xs text-[var(--color-steel-600)] flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-[var(--color-petrol-500)] shrink-0" />
                <span>Reg: {certificateNumber}</span>
              </div>
            </div>
          </button>

          {/* Bottom Status Pill & Flip Cue (Siblings, not nested inside button) */}
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "w-2 h-2 rounded-full",
                  statusIndicator.color,
                  status === "active" && "animate-pulse"
                )}
              />
              <span className={statusIndicator.textColor}>{statusIndicator.label}</span>
            </div>

            <div className="flex items-center gap-2">
              {documentUrl && (
                <a
                  href={documentUrl}
                  target="_blank"
                  download
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`View ${name} certificate document from ${authority}`}
                  className="text-[var(--color-petrol-600)] hover:text-[var(--color-petrol-800)] flex items-center gap-0.5 font-medium hover:underline relative z-20 cursor-pointer"
                >
                  <span>PDF</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              )}
              {scope && (
                <button
                  type="button"
                  onClick={handleFlipToggle}
                  aria-label={`Inspect audited scope for ${name}`}
                  className="text-[var(--color-tungsten-700)] flex items-center gap-1 font-semibold hover:text-[var(--color-tungsten-800)] cursor-pointer"
                >
                  <span>Scope</span>
                  <RotateCw className="w-3 h-3 transition-transform hover:rotate-45" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* Back Face: Audited Scope & Device Classes (Rotated 180deg) */}
        {/* ================================================================= */}
        <div
          className={cn(
            "absolute inset-0 p-4 sm:p-4.5 bg-[var(--surface)] border transition-all duration-200 [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between space-y-2",
            cardBorderClass,
            isFlipped
              ? "opacity-100 pointer-events-auto z-10"
              : "opacity-0 pointer-events-none z-0"
          )}
        >
          {/* Back Header with Flip Back Button */}
          <button
            type="button"
            onClick={handleFlipToggle}
            onKeyDown={handleKeyDown}
            aria-expanded={isFlipped}
            aria-label={`Flip back to ${name} credentials`}
            className="flex items-center justify-between text-xs font-mono border-b border-[var(--border-subtle)] pb-1.5 w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--color-petrol-600)] rounded-2xs"
          >
            <div className="flex items-center gap-1.5 text-[var(--color-petrol-700)] font-bold">
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>AUDITED SCOPE SUMMARY</span>
            </div>
            <span className="text-[var(--color-tungsten-700)] text-[11px] flex items-center gap-1 font-semibold">
              <span>Flip Back</span>
              <RotateCw className="w-3 h-3" />
            </span>
          </button>

          {/* Scope Narrative */}
          <div className="space-y-1.5 flex-1 flex flex-col justify-center my-0.5">
            <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] leading-relaxed font-light line-clamp-3">
              {scope ||
                "Full compliance verification with third-party technical documentation dossiers audited by accredited registrar."}
            </p>

            {deviceClasses.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {deviceClasses.map((cls) => (
                  <span
                    key={cls}
                    className="text-[9px] font-mono px-1.5 py-0.5 rounded-2xs bg-[var(--canvas)] text-[var(--color-steel-700)] border border-[var(--border-subtle)]"
                  >
                    {cls}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Back Footer Action (Contains Download Link, NOT inside button) */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--text-muted)] text-[10px] sm:text-[11px]">
              AUDIT CYCLE: {validUntil}
            </span>
            {documentUrl && (
              <a
                href={documentUrl}
                target="_blank"
                download
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[var(--color-petrol-600)] hover:text-[var(--color-petrol-800)] hover:underline relative z-20 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
