/**
 * TanStack Query Client Configuration & StaleTime Hierarchy
 * Wrangler Surgical Instruments · P10-03
 * Strict TypeScript: Zero `any` policy
 *
 * Implements calibrated client-side SWR caching tiers matching 01-PRD.md §15.4
 * and 03-IMPLEMENTATION-PLAN.md §14.
 */

import { QueryClient } from "@tanstack/react-query";

/**
 * Standard staleTime durations in milliseconds
 */
export const QUERY_STALE_TIMES = {
  /** 0ms: Transactional data must always revalidate against the server */
  TRANSACTIONAL: 0,
  /** 30s: Operational dashboard KPIs and live inventory status */
  ADMIN_METRICS: 30 * 1000,
  /** 5 minutes: Catalog search results, facet distributions, product details */
  CATALOG: 5 * 60 * 1000,
  /** 15 minutes: Taxonomy tree and surgical specialty definitions */
  TAXONOMY: 15 * 60 * 1000,
  /** 1 hour: Static regulatory compliance certificates and ISO standards */
  CERTIFICATES: 60 * 60 * 1000,
} as const;

/**
 * Standard garbage collection (gcTime) durations in milliseconds
 */
export const QUERY_GC_TIMES = {
  /** 5 minutes: Short retention for temporary transactional states */
  SHORT: 5 * 60 * 1000,
  /** 30 minutes: Standard retention for browsing sessions */
  STANDARD: 30 * 60 * 1000,
  /** 24 hours: Long retention for static regulatory documents */
  PERSISTENT: 24 * 60 * 60 * 1000,
} as const;

/**
 * Standardized Query Key Factories to ensure zero string mismatch and predictable invalidation
 */
export const queryKeys = {
  catalog: {
    all: ["catalog"] as const,
    lists: () => [...queryKeys.catalog.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.catalog.lists(), filters] as const,
    details: () => [...queryKeys.catalog.all, "detail"] as const,
    detail: (slug: string) => [...queryKeys.catalog.details(), slug] as const,
  },
  categories: {
    all: ["categories"] as const,
    tree: () => [...queryKeys.categories.all, "tree"] as const,
    detail: (slug: string) => [...queryKeys.categories.all, "detail", slug] as const,
  },
  quotes: {
    all: ["quotes"] as const,
    detail: (reference: string) => [...queryKeys.quotes.all, "detail", reference] as const,
  },
  orders: {
    all: ["orders"] as const,
    detail: (id: string) => [...queryKeys.orders.all, "detail", id] as const,
  },
  admin: {
    all: ["admin"] as const,
    dashboard: () => [...queryKeys.admin.all, "dashboard"] as const,
    inventory: () => [...queryKeys.admin.all, "inventory"] as const,
    audit: () => [...queryKeys.admin.all, "audit"] as const,
    quotes: () => [...queryKeys.admin.all, "quotes"] as const,
    orders: () => [...queryKeys.admin.all, "orders"] as const,
  },
  certificates: {
    all: ["certificates"] as const,
  },
} as const;

/**
 * Factory creating an optimized QueryClient with calibrated caching defaults
 */
export function createCalibratedQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Default to catalog tier (5 minutes SWR)
        staleTime: QUERY_STALE_TIMES.CATALOG,
        gcTime: QUERY_GC_TIMES.STANDARD,
        // Disable aggressive refetching on window focus to preserve clinical focus
        refetchOnWindowFocus: false,
        // Retry once on network failures before rendering ErrorComponent
        retry: 1,
        // SWR: Allow background updates while serving cached data
        refetchOnMount: true,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

/**
 * Global shared QueryClient singleton
 */
export const queryClient = createCalibratedQueryClient();
