/**
 * Master Admin Inventory & Warehouse Operations Console
 * Wrangler Surgical Instruments · P6-12
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 02 (facets_and_stock.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  Boxes,
  Search,
  Download,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  History,
  Warehouse,
} from "lucide-react";
import {
  useAdminInventoryStore,
  type InventoryItem,
  type InventoryLocationCode,
  type StockHealthStatus,
  type AdjustStockInput,
  LOCATION_CONFIG,
  REASON_CONFIG,
} from "./admin-inventory-store";
import { StockAdjustmentModal } from "./StockAdjustmentModal";
import { downloadCsv, type CsvColumn } from "../table/csv-export";
import { useAdminToast } from "../feedback/AdminToastContext";

type ActiveTab = "levels" | "ledger";

export const AdminInventoryPage: React.FC = () => {
  const {
    items,
    movements,
    metrics,
    adjustStock,
    resetToInitialInventory,
  } = useAdminInventoryStore();

  const { showToast } = useAdminToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>("levels");
  const [locationFilter, setLocationFilter] = useState<"ALL" | InventoryLocationCode>("ALL");
  const [healthFilter, setHealthFilter] = useState<"ALL" | StockHealthStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Adjustment Modal State
  const [selectedItemForAdjustment, setSelectedItemForAdjustment] = useState<InventoryItem | null>(null);
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState<boolean>(false);

  // Distinct categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => set.add(item.category));
    return Array.from(set).sort();
  }, [items]);

  // Filtered Inventory Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Location
      if (locationFilter !== "ALL" && item.locationCode !== locationFilter) {
        return false;
      }
      // Health
      if (healthFilter !== "ALL" && item.healthStatus !== healthFilter) {
        return false;
      }
      // Category
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSku = item.sku.toLowerCase().includes(q);
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesMaterial = item.material.toLowerCase().includes(q);
        const matchesCat = item.category.toLowerCase().includes(q);
        if (!matchesSku && !matchesName && !matchesMaterial && !matchesCat) {
          return false;
        }
      }
      return true;
    });
  }, [items, locationFilter, healthFilter, selectedCategory, searchQuery]);

  // Filtered Movements for Ledger
  const filteredMovements = useMemo(() => {
    return movements.filter((mov) => {
      if (locationFilter !== "ALL" && mov.locationCode !== locationFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSku = mov.sku.toLowerCase().includes(q);
        const matchesName = mov.name.toLowerCase().includes(q);
        const matchesRef = mov.referenceId.toLowerCase().includes(q);
        const matchesActor = mov.actorName.toLowerCase().includes(q);
        if (!matchesSku && !matchesName && !matchesRef && !matchesActor) {
          return false;
        }
      }
      return true;
    });
  }, [movements, locationFilter, searchQuery]);

  const handleOpenAdjustment = (item: InventoryItem) => {
    setSelectedItemForAdjustment(item);
    setIsAdjustmentModalOpen(true);
  };

  const handleConfirmAdjustment = (input: AdjustStockInput) => {
    const success = adjustStock(input);
    if (success) {
      showToast({
        title: "Stock Movement Recorded",
        description: `Applied ${input.delta > 0 ? `+${input.delta}` : input.delta} units (${REASON_CONFIG[input.reason].label}) under ref ${input.referenceId}.`,
        type: "success",
      });
    }
  };

  const handleExportCsv = () => {
    if (activeTab === "levels") {
      const columns: CsvColumn<InventoryItem>[] = [
        { header: "SKU", accessor: "sku" },
        { header: "Instrument Name", accessor: "name" },
        { header: "Category", accessor: "category" },
        { header: "Location Code", accessor: "locationCode" },
        { header: "Location Name", accessor: "locationName" },
        { header: "On Hand", accessor: "onHand" },
        { header: "Allocated", accessor: "allocated" },
        { header: "Available", accessor: "available" },
        { header: "Reorder Threshold", accessor: "reorderThreshold" },
        { header: "Health Status", accessor: "healthStatus" },
        { header: "Unit Price PKR", accessor: "unitPricePkr" },
        { header: "Total Valuation PKR", accessor: (row) => row.onHand * row.unitPricePkr },
        { header: "Last Restocked", accessor: "lastRestockedAt" },
      ];
      downloadCsv(filteredItems, columns, "wrangler-inventory-stock-levels");
    } else {
      const columns: CsvColumn<(typeof movements)[0]>[] = [
        { header: "Movement ID", accessor: "id" },
        { header: "Timestamp", accessor: "timestamp" },
        { header: "SKU", accessor: "sku" },
        { header: "Instrument Name", accessor: "name" },
        { header: "Location", accessor: "locationCode" },
        { header: "Delta", accessor: "delta" },
        { header: "Previous On-Hand", accessor: "previousOnHand" },
        { header: "New On-Hand", accessor: "newOnHand" },
        { header: "Reason Code", accessor: "reason" },
        { header: "Reason Label", accessor: "reasonLabel" },
        { header: "Reference ID", accessor: "referenceId" },
        { header: "Operator", accessor: "actorName" },
        { header: "Role", accessor: "actorRole" },
        { header: "Notes", accessor: "notes" },
      ];
      downloadCsv(filteredMovements, columns, "wrangler-inventory-movements-ledger");
    }

    showToast({
      title: "CSV Export Generated",
      description: `Exported ${activeTab === "levels" ? filteredItems.length : filteredMovements.length} records in RFC-4180 format.`,
      type: "info",
    });
  };

  return (
    <div
      data-testid="admin-inventory-page"
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      {/* 1. Header Banner */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <Boxes className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>STOCK OPERATIONS LEDGER</span>
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              Multi-Facility Synchronised
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Inventory & Stock Operations Directorate
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-steel-600)]">
            Sialkot central forging works, Lahore domestic express hub, and UK transit bonded lines.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={resetToInitialInventory}
            className="px-3 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
            title="Reset inventory to initial factory defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded text-xs font-mono font-semibold bg-white text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] border border-[var(--color-petrol-300)] shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Inventory 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Valuation */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            STOCK VALUATION (PKR)
          </div>
          <div className="text-2xl font-bold text-[var(--color-ink-950)] font-sans mt-2 tabular-nums">
            PKR {metrics.totalValuationPkr.toLocaleString()}
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs text-[var(--color-steel-500)] font-mono">
            <span>{metrics.totalPhysicalPieces.toLocaleString()} Finished Pieces</span>
            <span>{metrics.totalItemsCount} Active SKUs</span>
          </div>
        </div>

        {/* Card 2: Healthy Stock */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            HEALTHY STOCK LINES
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-sans mt-2 tabular-nums">
            {metrics.healthyCount} SKUs
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Stock Availability</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              {metrics.healthyPercentage}%
            </span>
          </div>
        </div>

        {/* Card 3: Low-Stock Queue */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            LOW-STOCK QUEUE
          </div>
          <div className="text-2xl font-bold text-amber-700 font-sans mt-2 tabular-nums">
            {metrics.lowStockCount} Lines
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Safety Threshold</span>
            <span className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 font-bold border border-amber-200">
              Reorder Triggered
            </span>
          </div>
        </div>

        {/* Card 4: Critical Stockouts */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            OUT OF STOCK (OOS)
          </div>
          <div className="text-2xl font-bold text-rose-700 font-sans mt-2 tabular-nums">
            {metrics.outOfStockCount} SKUs
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Zero On-Hand</span>
            <span className="px-1.5 py-0.2 rounded bg-rose-50 text-rose-800 font-bold border border-rose-200">
              Forging Required
            </span>
          </div>
        </div>
      </div>

      {/* 3. Facility Location Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-lg border border-[#E9EDEE]">
        <button
          type="button"
          onClick={() => setLocationFilter("ALL")}
          className={`px-3 py-1.5 rounded text-xs font-mono font-medium transition-colors ${
            locationFilter === "ALL"
              ? "bg-[var(--color-petrol-700)] text-white font-bold"
              : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          All Facilities ({items.length})
        </button>

        {Object.entries(LOCATION_CONFIG).map(([code, config]) => {
          const locCount = items.filter((i) => i.locationCode === code).length;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLocationFilter(code as InventoryLocationCode)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
                locationFilter === code
                  ? "bg-[var(--color-petrol-700)] text-white font-bold"
                  : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
              }`}
            >
              <Warehouse className="w-3.5 h-3.5" />
              <span>
                {config.name} ({locCount})
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Dual View Switcher (Stock Levels vs Movement Ledger) */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg shadow-xs overflow-hidden">
        {/* Navigation Tabs Header */}
        <div className="px-6 pt-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("levels")}
              className={`pb-3 text-xs font-mono font-bold tracking-wider uppercase transition-colors relative ${
                activeTab === "levels"
                  ? "text-[var(--color-petrol-800)]"
                  : "text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)]"
              }`}
            >
              <span>Stock Levels & Reorder Queue</span>
              {activeTab === "levels" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-petrol-700)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("ledger")}
              className={`pb-3 text-xs font-mono font-bold tracking-wider uppercase transition-colors relative flex items-center gap-1.5 ${
                activeTab === "ledger"
                  ? "text-[var(--color-petrol-800)]"
                  : "text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)]"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Movement Ledger ({movements.length})</span>
              {activeTab === "ledger" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-petrol-700)]" />
              )}
            </button>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pb-3">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU, name, alloy..."
                className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            {/* Health Filter (Levels Tab) */}
            {activeTab === "levels" && (
              <select
                value={healthFilter}
                onChange={(e) => setHealthFilter(e.target.value as "ALL" | StockHealthStatus)}
                className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              >
                <option value="ALL">All Health Statuses</option>
                <option value="healthy">Healthy Only</option>
                <option value="low_stock">Low Stock Queue Only</option>
                <option value="out_of_stock">Out of Stock Only</option>
              </select>
            )}

            {/* Category Filter */}
            {activeTab === "levels" && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              >
                <option value="ALL">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* View 1: Stock Levels Table */}
        {activeTab === "levels" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                  <th className="px-4 py-2 font-semibold">SKU</th>
                  <th className="px-4 py-2 font-semibold">Instrument & Alloy</th>
                  <th className="px-4 py-2 font-semibold">Facility</th>
                  <th className="px-4 py-2 font-semibold text-right">On-Hand</th>
                  <th className="px-4 py-2 font-semibold text-right">Reserved</th>
                  <th className="px-4 py-2 font-semibold text-right">Available</th>
                  <th className="px-4 py-2 font-semibold text-right">Reorder Pt</th>
                  <th className="px-4 py-2 font-semibold text-center">Status</th>
                  <th className="px-4 py-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-[var(--color-steel-500)]">
                      <Boxes className="w-8 h-8 mx-auto text-[var(--color-steel-400)] mb-2" />
                      <div className="font-semibold text-[var(--color-ink-950)]">
                        No inventory matching active filters
                      </div>
                      <div className="text-xs mt-0.5">
                        Try resetting your search query or facility filter.
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                    return (
                      <tr
                        key={item.id}
                        data-testid={`inventory-row-${item.sku}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        {/* SKU */}
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-petrol-800)] whitespace-nowrap">
                          {item.sku}
                        </td>

                        {/* Name & Category */}
                        <td className="px-4 py-2 min-w-[200px]">
                          <div className="font-semibold text-[var(--color-ink-950)] truncate">
                            {item.name}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--color-steel-500)] truncate">
                            {item.category} · {item.material}
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-4 py-2 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                              LOCATION_CONFIG[item.locationCode].badgeClass
                            }`}
                          >
                            {LOCATION_CONFIG[item.locationCode].name}
                          </span>
                        </td>

                        {/* On Hand */}
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-ink-950)] text-right tabular-nums">
                          {item.onHand}
                        </td>

                        {/* Reserved */}
                        <td className="px-4 py-2 font-mono text-amber-700 text-right tabular-nums">
                          {item.allocated > 0 ? item.allocated : "—"}
                        </td>

                        {/* Available */}
                        <td className="px-4 py-2 font-mono font-bold text-emerald-700 text-right tabular-nums">
                          {item.available}
                        </td>

                        {/* Reorder Point */}
                        <td className="px-4 py-2 font-mono text-[var(--color-steel-600)] text-right tabular-nums">
                          {item.reorderThreshold}
                        </td>

                        {/* Status Badge */}
                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          {item.healthStatus === "healthy" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Healthy</span>
                            </span>
                          ) : item.healthStatus === "low_stock" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Low Stock</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              <XCircle className="w-3 h-3" />
                              <span>Out of Stock</span>
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenAdjustment(item)}
                            className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-700)] hover:text-white transition-colors"
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* View 2: Movement Ledger Table */}
        {activeTab === "ledger" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                  <th className="px-4 py-2 font-semibold">Timestamp</th>
                  <th className="px-4 py-2 font-semibold">Reference ID</th>
                  <th className="px-4 py-2 font-semibold">SKU & Instrument</th>
                  <th className="px-4 py-2 font-semibold">Location</th>
                  <th className="px-4 py-2 font-semibold text-center">Movement Reason</th>
                  <th className="px-4 py-2 font-semibold text-right">Delta</th>
                  <th className="px-4 py-2 font-semibold text-right">New On-Hand</th>
                  <th className="px-4 py-2 font-semibold">Operator / Actor</th>
                  <th className="px-4 py-2 font-semibold">Audit Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-[var(--color-steel-500)]">
                      <History className="w-8 h-8 mx-auto text-[var(--color-steel-400)] mb-2" />
                      <div className="font-semibold text-[var(--color-ink-950)]">
                        No movement records found
                      </div>
                      <div className="text-xs mt-0.5">
                        Stock adjustments recorded in this session will appear here in the double-entry ledger.
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((mov, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";
                    const reasonCfg = REASON_CONFIG[mov.reason];

                    return (
                      <tr
                        key={mov.id}
                        data-testid={`movement-row-${mov.id}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        {/* Timestamp */}
                        <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-steel-600)] whitespace-nowrap">
                          {new Date(mov.timestamp).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>

                        {/* Reference ID */}
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-ink-950)] whitespace-nowrap">
                          {mov.referenceId}
                        </td>

                        {/* SKU & Name */}
                        <td className="px-4 py-2 min-w-[180px]">
                          <span className="font-mono font-semibold text-[var(--color-petrol-800)] mr-2">
                            {mov.sku}
                          </span>
                          <span className="text-[var(--color-steel-700)] truncate">
                            {mov.name}
                          </span>
                        </td>

                        {/* Location */}
                        <td className="px-4 py-2 whitespace-nowrap font-mono text-[11px] text-[var(--color-steel-600)]">
                          {mov.locationCode}
                        </td>

                        {/* Reason */}
                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${reasonCfg.badgeClass}`}
                          >
                            {mov.reasonLabel}
                          </span>
                        </td>

                        {/* Delta */}
                        <td className="px-4 py-2 font-mono font-bold text-right tabular-nums whitespace-nowrap">
                          <span
                            className={
                              mov.delta > 0
                                ? "text-emerald-700"
                                : mov.delta < 0
                                ? "text-rose-700"
                                : "text-[var(--color-steel-600)]"
                            }
                          >
                            {mov.delta > 0 ? `+${mov.delta}` : mov.delta}
                          </span>
                        </td>

                        {/* New On Hand */}
                        <td className="px-4 py-2 font-mono text-[var(--color-ink-950)] text-right tabular-nums font-semibold whitespace-nowrap">
                          {mov.newOnHand}
                        </td>

                        {/* Operator */}
                        <td className="px-4 py-2 whitespace-nowrap">
                          <div className="font-semibold text-[var(--color-ink-950)]">
                            {mov.actorName}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--color-steel-500)]">
                            {mov.actorRole}
                          </div>
                        </td>

                        {/* Audit Notes */}
                        <td className="px-4 py-2 text-[11px] text-[var(--color-steel-600)] max-w-xs truncate">
                          {mov.notes || "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Summary Bar */}
        <div className="px-6 py-3 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between text-xs text-[var(--color-steel-600)] font-mono">
          <div>
            Showing{" "}
            <strong className="text-[var(--color-ink-950)]">
              {activeTab === "levels" ? filteredItems.length : filteredMovements.length}
            </strong>{" "}
            records
          </div>
          <div>All movements logged to immutable audit ledger</div>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      <StockAdjustmentModal
        isOpen={isAdjustmentModalOpen}
        onClose={() => {
          setIsAdjustmentModalOpen(false);
          setSelectedItemForAdjustment(null);
        }}
        item={selectedItemForAdjustment}
        onConfirm={handleConfirmAdjustment}
      />
    </div>
  );
};
