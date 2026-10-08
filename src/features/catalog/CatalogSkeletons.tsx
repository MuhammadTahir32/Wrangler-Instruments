import React from "react";

export interface GridSkeletonProps {
  count?: number;
}

export function GridSkeleton({ count = 8 }: GridSkeletonProps): React.JSX.Element {
  return (
    <div
      role="status"
      aria-label="Loading catalog instruments"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-sm border border-[var(--color-steel-200)] bg-white overflow-hidden shadow-2xs"
        >
          {/* 4:5 Specimen Stage Skeleton */}
          <div className="aspect-[4/5] bg-[var(--color-steel-100)] relative flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-[var(--color-steel-200)]/60" />
            <div className="absolute inset-x-0 bottom-0 h-6 bg-[var(--color-steel-200)]/40" />
          </div>

          {/* Metadata Block Skeleton */}
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="h-3 w-20 bg-[var(--color-steel-200)] rounded-xs" />
                <div className="h-3 w-16 bg-[var(--color-steel-200)] rounded-xs" />
              </div>
              <div className="h-4 w-3/4 bg-[var(--color-steel-300)] rounded-xs" />
              <div className="h-3 w-full bg-[var(--color-steel-100)] rounded-xs" />
            </div>

            <div className="pt-2 border-t border-[var(--color-steel-100)] space-y-2">
              <div className="flex justify-between items-center">
                <div className="h-4 w-16 bg-[var(--color-steel-200)] rounded-xs" />
                <div className="h-3 w-20 bg-[var(--color-steel-100)] rounded-xs" />
              </div>
              <div className="h-8 w-full bg-[var(--color-steel-200)] rounded-xs" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export interface TableSkeletonProps {
  rows?: number;
  density?: "compact" | "comfortable";
}

export function TableSkeleton({
  rows = 10,
  density = "comfortable",
}: TableSkeletonProps): React.JSX.Element {
  const rowHeight = density === "compact" ? "py-2.5" : "py-4";

  return (
    <div
      role="status"
      aria-label="Loading procurement data"
      className="overflow-x-auto rounded border border-[var(--color-steel-200)] bg-white shadow-2xs animate-pulse"
    >
      <table className="w-full text-left">
        <thead className="bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)]">
          <tr>
            <th className="py-3 px-4 w-10">
              <div className="w-4 h-4 bg-[var(--color-steel-200)] rounded-2xs" />
            </th>
            <th className="py-3 px-4 w-16" />
            <th className="py-3 px-4"><div className="h-3 w-16 bg-[var(--color-steel-200)] rounded-xs" /></th>
            <th className="py-3 px-4"><div className="h-3 w-32 bg-[var(--color-steel-200)] rounded-xs" /></th>
            <th className="py-3 px-4"><div className="h-3 w-20 bg-[var(--color-steel-200)] rounded-xs" /></th>
            <th className="py-3 px-4"><div className="h-3 w-20 bg-[var(--color-steel-200)] rounded-xs" /></th>
            <th className="py-3 px-4"><div className="h-3 w-24 bg-[var(--color-steel-200)] rounded-xs" /></th>
            <th className="py-3 px-4 text-right"><div className="h-3 w-16 ml-auto bg-[var(--color-steel-200)] rounded-xs" /></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-steel-100)]">
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              <td className={`${rowHeight} px-4`}>
                <div className="w-4 h-4 bg-[var(--color-steel-200)] rounded-2xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="w-9 h-11 bg-[var(--color-steel-200)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="h-3.5 w-20 bg-[var(--color-steel-300)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="h-3.5 w-48 bg-[var(--color-steel-200)] rounded-xs mb-1" />
                <div className="h-2.5 w-32 bg-[var(--color-steel-100)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="h-3 w-16 bg-[var(--color-steel-200)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="h-3 w-24 bg-[var(--color-steel-100)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4`}>
                <div className="h-3.5 w-20 bg-[var(--color-steel-200)] rounded-xs" />
              </td>
              <td className={`${rowHeight} px-4 text-right`}>
                <div className="h-7 w-20 ml-auto bg-[var(--color-steel-200)] rounded-xs" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
