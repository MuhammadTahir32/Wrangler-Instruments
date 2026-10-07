import React from "react";

export interface SkipLinkProps {
  targetId?: string;
  label?: string;
}

/**
 * Accessible Skip Link
 * WCAG 2.2 AA requirement: Allows keyboard-only users to bypass repetitive
 * navigation headers and jump directly to the primary page landmark.
 */
export function SkipLink({
  targetId = "main-content",
  label = "Skip to main clinical content",
}: SkipLinkProps): React.JSX.Element {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[var(--color-petrol-600)] focus:text-white focus:text-xs focus:font-semibold focus:tracking-wide focus:uppercase focus:shadow-xl focus:rounded-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-petrol-300)] focus:ring-offset-2 transition-transform duration-150"
    >
      {label}
    </a>
  );
}
