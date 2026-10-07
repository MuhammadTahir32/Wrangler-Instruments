import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Eyebrow } from "./Eyebrow";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  variant?: "dark" | "light";
  className?: string;
}

/**
 * PageHeader — Calibrated Interior Page Landmark
 * Displays breadcrumbs, mono eyebrow, editorial H1 headline, and lead spec.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  meta,
  variant = "light",
  className,
}: PageHeaderProps): React.JSX.Element {
  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        "w-full border-b py-12 md:py-16 px-6 transition-colors",
        isDark
          ? "bg-[var(--surface-inverse)] text-[var(--text-inverse)] border-[var(--color-ink-800)]"
          : "bg-[var(--canvas)] text-[var(--text-primary)] border-[var(--border-default)]",
        className
      )}
    >
      <div className="container-page space-y-4">
        {/* Breadcrumb Navigation */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb navigation"
            className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)]"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={crumb.label}>
                  {idx > 0 && <ChevronRight className="w-3 h-3 opacity-60" />}
                  {crumb.href && !isLast ? (
                    <a
                      href={crumb.href}
                      className="hover:text-[var(--primary)] transition-colors underline-offset-4 hover:underline"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span
                      aria-current={isLast ? "page" : undefined}
                      className={isLast ? "text-current font-medium" : ""}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        {/* Eyebrow Label */}
        {eyebrow && (
          <Eyebrow
            variant={isDark ? "tungsten" : "petrol"}
            className="mt-2"
          >
            {eyebrow}
          </Eyebrow>
        )}

        {/* Title and Action Cluster */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-1">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading tracking-tight leading-[1.1]">
              {title}
            </h1>
            {description && (
              <p
                className={cn(
                  "text-base md:text-lg leading-relaxed max-w-2xl font-light",
                  isDark ? "text-[var(--color-steel-300)]" : "text-[var(--text-muted)]"
                )}
              >
                {description}
              </p>
            )}
          </div>

          {actions && <div className="shrink-0">{actions}</div>}
        </div>

        {/* Metadata Strip */}
        {meta && (
          <div
            className={cn(
              "pt-6 border-t text-xs font-mono flex flex-wrap items-center gap-6",
              isDark ? "border-[var(--color-ink-800)] text-[var(--color-steel-400)]" : "border-[var(--border-subtle)] text-[var(--text-muted)]"
            )}
          >
            {meta}
          </div>
        )}
      </div>
    </div>
  );
}
