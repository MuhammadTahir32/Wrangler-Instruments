/**
 * Admin Table Kits & Utilities Unit Tests
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  escapeCsvField,
  serializeToCsv,
  type CsvColumn,
} from "@/features/admin/table/csv-export";
import {
  parseSortingFromParam,
  formatSortingToParam,
} from "@/features/admin/table/useTableUrlState";
import {
  DEFAULT_SYSTEM_VIEW,
  loadSavedViewsFromStorage,
  saveViewsToStorage,
  getSavedViewsStorageKey,
  type SavedView,
} from "@/features/admin/table/saved-views-store";

describe("Admin Table Kits & Utilities (P6-02)", () => {
  describe("CSV Export Engine (RFC-4180)", () => {
    it("escapes fields with commas, double quotes, and line breaks", () => {
      expect(escapeCsvField("Simple")).toBe("Simple");
      expect(escapeCsvField("Adson, 120mm")).toBe('"Adson, 120mm"');
      expect(escapeCsvField('Titanium "Ultra"')).toBe('"Titanium ""Ultra"""');
      expect(escapeCsvField("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');
      expect(escapeCsvField(null)).toBe("");
      expect(escapeCsvField(undefined)).toBe("");
      expect(escapeCsvField(1450)).toBe("1450");
    });

    it("serializes tabular data records into RFC-4180 CSV text", () => {
      interface Specimen {
        sku: string;
        name: string;
        price: number;
        category: string;
      }

      const records: Specimen[] = [
        {
          sku: "WR-101-120",
          name: "Adson Tissue Forceps, 1x2 Teeth",
          price: 1450,
          category: "Forceps",
        },
        {
          sku: "WR-204-145",
          name: "Metzenbaum Curved Scissors",
          price: 2800,
          category: "Scissors",
        },
      ];

      const columns: CsvColumn<Specimen>[] = [
        { header: "SKU Code", accessor: "sku" },
        { header: "Instrument Name", accessor: (r) => r.name },
        { header: "Price (PKR)", accessor: "price" },
        { header: "Category", accessor: "category" },
      ];

      const result = serializeToCsv(records, columns);
      const lines = result.split("\r\n");

      expect(lines.length).toBe(3);
      expect(lines[0]).toBe("SKU Code,Instrument Name,Price (PKR),Category");
      expect(lines[1]).toBe('WR-101-120,"Adson Tissue Forceps, 1x2 Teeth",1450,Forceps');
      expect(lines[2]).toBe("WR-204-145,Metzenbaum Curved Scissors,2800,Scissors");
    });
  });

  describe("URL Table Sorting Parser & Formatter", () => {
    it("parses valid sort query parameters into SortingState", () => {
      expect(parseSortingFromParam("sku:asc")).toEqual([{ id: "sku", desc: false }]);
      expect(parseSortingFromParam("price:desc")).toEqual([{ id: "price", desc: true }]);
      expect(parseSortingFromParam(null)).toEqual([]);
      expect(parseSortingFromParam("")).toEqual([]);
      expect(parseSortingFromParam("invalidformat")).toEqual([]);
    });

    it("formats SortingState into query parameter strings", () => {
      expect(formatSortingToParam([{ id: "sku", desc: false }])).toBe("sku:asc");
      expect(formatSortingToParam([{ id: "price", desc: true }])).toBe("price:desc");
      expect(formatSortingToParam([])).toBeNull();
    });
  });

  describe("Saved Views Store", () => {
    beforeEach(() => {
      window.localStorage.clear();
    });

    it("returns default system view if localStorage is empty", () => {
      const views = loadSavedViewsFromStorage("products");
      expect(views.length).toBe(1);
      expect(views[0].id).toBe(DEFAULT_SYSTEM_VIEW.id);
      expect(views[0].name).toBe("All Records");
    });

    it("saves and loads custom saved views to localStorage", () => {
      const customViews: SavedView[] = [
        DEFAULT_SYSTEM_VIEW,
        {
          id: "view-low-stock",
          name: "Low Stock Alert",
          isSystem: false,
          state: {
            searchQuery: "",
            columnFilters: [{ id: "stock", value: "low" }],
            sorting: [{ id: "stock", desc: false }],
            pageSize: 50,
          },
        },
      ];

      saveViewsToStorage("products", customViews);
      const loaded = loadSavedViewsFromStorage("products");

      expect(loaded.length).toBe(2);
      expect(loaded[1].id).toBe("view-low-stock");
      expect(loaded[1].name).toBe("Low Stock Alert");
      expect(loaded[1].state.pageSize).toBe(50);
    });

    it("generates namespaced storage key", () => {
      expect(getSavedViewsStorageKey("orders")).toBe("wrangler_admin_saved_views_orders");
    });
  });
});
