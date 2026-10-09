/**
 * Saved Table Views Store & Custom Filter Presets
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useEffect, useCallback } from "react";

export interface SavedViewFilterState {
  searchQuery?: string;
  columnFilters?: Array<{ id: string; value: unknown }>;
  sorting?: Array<{ id: string; desc: boolean }>;
  pageSize?: number;
}

export interface SavedView {
  id: string;
  name: string;
  isSystem?: boolean;
  state: SavedViewFilterState;
}

export const DEFAULT_SYSTEM_VIEW: SavedView = {
  id: "view-all",
  name: "All Records",
  isSystem: true,
  state: {
    searchQuery: "",
    columnFilters: [],
    sorting: [],
    pageSize: 25,
  },
};

export function getSavedViewsStorageKey(tableNamespace: string): string {
  return `wrangler_admin_saved_views_${tableNamespace}`;
}

export function loadSavedViewsFromStorage(
  tableNamespace: string,
  initialPresets: SavedView[] = [],
): SavedView[] {
  if (typeof window === "undefined") {
    return [DEFAULT_SYSTEM_VIEW, ...initialPresets];
  }

  try {
    const raw = window.localStorage.getItem(getSavedViewsStorageKey(tableNamespace));
    if (!raw) {
      return [DEFAULT_SYSTEM_VIEW, ...initialPresets];
    }
    const parsed = JSON.parse(raw) as SavedView[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Ensure DEFAULT_SYSTEM_VIEW is present
      const hasDefault = parsed.some((v) => v.id === DEFAULT_SYSTEM_VIEW.id);
      return hasDefault ? parsed : [DEFAULT_SYSTEM_VIEW, ...parsed];
    }
  } catch {
    // Storage read fallback
  }

  return [DEFAULT_SYSTEM_VIEW, ...initialPresets];
}

export function saveViewsToStorage(
  tableNamespace: string,
  views: SavedView[],
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getSavedViewsStorageKey(tableNamespace),
      JSON.stringify(views),
    );
  } catch {
    // Storage write fail silent
  }
}

export interface UseSavedViewsReturn {
  views: SavedView[];
  activeViewId: string;
  activeView: SavedView;
  selectView: (viewId: string) => void;
  createSavedView: (name: string, state: SavedViewFilterState) => SavedView;
  deleteSavedView: (viewId: string) => void;
}

export function useSavedViews(
  tableNamespace: string,
  systemPresets: SavedView[] = [],
): UseSavedViewsReturn {
  const [views, setViews] = useState<SavedView[]>(() =>
    loadSavedViewsFromStorage(tableNamespace, systemPresets),
  );
  const [activeViewId, setActiveViewId] = useState<string>(DEFAULT_SYSTEM_VIEW.id);

  useEffect(() => {
    saveViewsToStorage(tableNamespace, views);
  }, [tableNamespace, views]);

  const activeView = views.find((v) => v.id === activeViewId) || views[0] || DEFAULT_SYSTEM_VIEW;

  const selectView = useCallback((viewId: string) => {
    setActiveViewId(viewId);
  }, []);

  const createSavedView = useCallback(
    (name: string, state: SavedViewFilterState): SavedView => {
      const newView: SavedView = {
        id: `view-custom-${Date.now()}`,
        name: name.trim() || `View ${views.length + 1}`,
        isSystem: false,
        state,
      };

      setViews((prev) => [...prev, newView]);
      setActiveViewId(newView.id);
      return newView;
    },
    [views.length],
  );

  const deleteSavedView = useCallback((viewId: string) => {
    setViews((prev) => {
      const filtered = prev.filter((v) => v.id !== viewId || v.isSystem);
      return filtered;
    });
    setActiveViewId((current) => (current === viewId ? DEFAULT_SYSTEM_VIEW.id : current));
  }, []);

  return {
    views,
    activeViewId,
    activeView,
    selectView,
    createSavedView,
    deleteSavedView,
  };
}
