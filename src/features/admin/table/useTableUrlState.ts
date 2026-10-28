/**
 * URL Search Params State Synchronizer for Admin Data Tables
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import type {
  PaginationState,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";

export interface TableUrlStateOptions {
  defaultPageSize?: number;
  syncWithUrl?: boolean;
}

export interface UseTableUrlStateReturn {
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  globalFilter: string;
  setGlobalFilter: (query: string) => void;
  columnFilters: ColumnFiltersState;
  setColumnFilters: React.Dispatch<React.SetStateAction<ColumnFiltersState>>;
  resetToDefaults: () => void;
}

export function parseSortingFromParam(param: string | null): SortingState {
  if (!param) return [];
  const parts = param.split(":");
  const col = parts[0];
  const dir = parts[1];
  if (parts.length === 2 && col && dir) {
    return [{ id: col, desc: dir.toLowerCase() === "desc" }];
  }
  return [];
}

export function formatSortingToParam(sorting: SortingState): string | null {
  if (sorting.length === 0) return null;
  const first = sorting[0];
  if (!first) return null;
  return `${first.id}:${first.desc ? "desc" : "asc"}`;
}

export function useTableUrlState(
  options: TableUrlStateOptions = {},
): UseTableUrlStateReturn {
  const { defaultPageSize = 10, syncWithUrl = true } = options;

  // Read initial values from window.location.search if in browser
  const initialParams = useMemo(() => {
    if (typeof window === "undefined" || !syncWithUrl) {
      return {
        page: 0,
        pageSize: defaultPageSize,
        sorting: [] as SortingState,
        q: "",
      };
    }

    try {
      const searchParams = new URLSearchParams(window.location.search);
      const pageParam = parseInt(searchParams.get("page") || "1", 10);
      const pageSizeParam = parseInt(
        searchParams.get("pageSize") || String(defaultPageSize),
        10,
      );
      const sortParam = searchParams.get("sort");
      const qParam = searchParams.get("q") || "";

      return {
        page: Math.max(0, isNaN(pageParam) ? 0 : pageParam - 1),
        pageSize: Math.max(1, isNaN(pageSizeParam) ? defaultPageSize : pageSizeParam),
        sorting: parseSortingFromParam(sortParam),
        q: qParam,
      };
    } catch {
      return {
        page: 0,
        pageSize: defaultPageSize,
        sorting: [] as SortingState,
        q: "",
      };
    }
  }, [defaultPageSize, syncWithUrl]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: initialParams.page,
    pageSize: initialParams.pageSize,
  });

  const [sorting, setSorting] = useState<SortingState>(initialParams.sorting);
  const [globalFilter, setGlobalFilter] = useState<string>(initialParams.q);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Synchronize state back into URL search parameters
  useEffect(() => {
    if (typeof window === "undefined" || !syncWithUrl) return;

    try {
      const currentUrl = new URL(window.location.href);
      const searchParams = currentUrl.searchParams;

      // 1. Page & PageSize
      if (pagination.pageIndex > 0) {
        searchParams.set("page", String(pagination.pageIndex + 1));
      } else {
        searchParams.delete("page");
      }

      if (pagination.pageSize !== defaultPageSize) {
        searchParams.set("pageSize", String(pagination.pageSize));
      } else {
        searchParams.delete("pageSize");
      }

      // 2. Sort
      const sortStr = formatSortingToParam(sorting);
      if (sortStr) {
        searchParams.set("sort", sortStr);
      } else {
        searchParams.delete("sort");
      }

      // 3. Search query
      if (globalFilter.trim()) {
        searchParams.set("q", globalFilter.trim());
      } else {
        searchParams.delete("q");
      }

      const newRelativePathQuery =
        currentUrl.pathname +
        (searchParams.toString() ? `?${searchParams.toString()}` : "");

      window.history.replaceState(null, "", newRelativePathQuery);
    } catch {
      // URL update error handled silently
    }
  }, [pagination, sorting, globalFilter, defaultPageSize, syncWithUrl]);

  const resetToDefaults = useCallback(() => {
    setPagination({ pageIndex: 0, pageSize: defaultPageSize });
    setSorting([]);
    setGlobalFilter("");
    setColumnFilters([]);
  }, [defaultPageSize]);

  return {
    pagination,
    setPagination,
    sorting,
    setSorting,
    globalFilter,
    setGlobalFilter,
    columnFilters,
    setColumnFilters,
    resetToDefaults,
  };
}
