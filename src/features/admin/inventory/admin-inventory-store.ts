/**
 * Admin Inventory & Movement Ledger Reactive Store
 * Wrangler Surgical Instruments · P6-12
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 02 (facets_and_stock.sql)
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";

export type InventoryLocationCode = "SIALKOT_CENTRAL" | "LAHORE_DISPATCH" | "UK_EU_TRANSIT";

export type StockHealthStatus = "healthy" | "low_stock" | "out_of_stock";

export type MovementReason =
  | "batch_receipt"
  | "order_reservation"
  | "dispatch"
  | "audit_correction"
  | "qc_reject_damaged"
  | "return_restock";

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  material: string;
  unitPricePkr: number;
  onHand: number;
  allocated: number; // reserved for orders
  available: number; // onHand - allocated
  reorderThreshold: number;
  locationCode: InventoryLocationCode;
  locationName: string;
  healthStatus: StockHealthStatus;
  lastRestockedAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  itemId: string;
  sku: string;
  name: string;
  locationCode: InventoryLocationCode;
  delta: number;
  previousOnHand: number;
  newOnHand: number;
  reason: MovementReason;
  reasonLabel: string;
  referenceId: string;
  actorName: string;
  actorRole: string;
  notes: string;
  timestamp: string;
}

export interface InventoryState {
  items: InventoryItem[];
  movements: InventoryMovement[];
}

export const ADMIN_INVENTORY_STORAGE_KEY = "wrangler_admin_inventory_v1";

export const LOCATION_CONFIG: Record<
  InventoryLocationCode,
  { name: string; hubType: string; badgeClass: string }
> = {
  SIALKOT_CENTRAL: {
    name: "Sialkot Central Forge",
    hubType: "Primary Works & Heat Treatment",
    badgeClass: "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-200)]",
  },
  LAHORE_DISPATCH: {
    name: "Lahore Dispatch Hub",
    hubType: "Domestic Express Distribution",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  UK_EU_TRANSIT: {
    name: "UK / EU Transit Corridors",
    hubType: "Bonded Export Warehousing",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
};

export const REASON_CONFIG: Record<
  MovementReason,
  { label: string; defaultSign: "+" | "-" | "±"; badgeClass: string }
> = {
  batch_receipt: {
    label: "Inbound Forging Batch",
    defaultSign: "+",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  order_reservation: {
    label: "Domestic Order Allocation",
    defaultSign: "-",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  dispatch: {
    label: "Courier Dispatch Handover",
    defaultSign: "-",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  audit_correction: {
    label: "Cycle Count Calibration",
    defaultSign: "±",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  qc_reject_damaged: {
    label: "QC Quarantine & Scrap",
    defaultSign: "-",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  return_restock: {
    label: "Customer Return Restocked",
    defaultSign: "+",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
};

export function computeStockHealth(onHand: number, reorderThreshold: number): StockHealthStatus {
  if (onHand <= 0) return "out_of_stock";
  if (onHand <= reorderThreshold) return "low_stock";
  return "healthy";
}

export function createInitialInventoryState(): InventoryState {
  const items: InventoryItem[] = [
    {
      id: "inv-1",
      sku: "WR-101-120",
      name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
      category: "Forceps & Clamps",
      material: "German Stainless Steel AISI 420",
      unitPricePkr: 1450,
      onHand: 450,
      allocated: 45,
      available: 405,
      reorderThreshold: 50,
      locationCode: "SIALKOT_CENTRAL",
      locationName: "Sialkot Central Forge",
      healthStatus: "healthy",
      lastRestockedAt: "2026-10-05T08:30:00Z",
      updatedAt: "2026-10-09T14:15:00Z",
    },
    {
      id: "inv-2",
      sku: "WR-204-145",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      category: "Scissors & Shears",
      material: "Triple-Forged AISI 440 Stainless Steel",
      unitPricePkr: 2200,
      onHand: 120,
      allocated: 24,
      available: 96,
      reorderThreshold: 30,
      locationCode: "SIALKOT_CENTRAL",
      locationName: "Sialkot Central Forge",
      healthStatus: "healthy",
      lastRestockedAt: "2026-09-28T11:00:00Z",
      updatedAt: "2026-10-08T16:20:00Z",
    },
    {
      id: "inv-3",
      sku: "WR-305-180",
      name: "Mayo-Hegar Needle Holder 180mm TC Gold",
      category: "Needle Holders",
      material: "Tungsten Carbide Inserts (52 HRC)",
      unitPricePkr: 2800,
      onHand: 12,
      allocated: 6,
      available: 6,
      reorderThreshold: 25,
      locationCode: "LAHORE_DISPATCH",
      locationName: "Lahore Dispatch Hub",
      healthStatus: "low_stock",
      lastRestockedAt: "2026-09-15T09:40:00Z",
      updatedAt: "2026-10-09T11:10:00Z",
    },
    {
      id: "inv-4",
      sku: "WR-601-140",
      name: "SUSI Single-Use Scalpel Handle No. 3",
      category: "Knives & Scalpels",
      material: "Medical Grade Glass-Fiber Polymer",
      unitPricePkr: 450,
      onHand: 0,
      allocated: 0,
      available: 0,
      reorderThreshold: 50,
      locationCode: "LAHORE_DISPATCH",
      locationName: "Lahore Dispatch Hub",
      healthStatus: "out_of_stock",
      lastRestockedAt: "2026-08-20T14:00:00Z",
      updatedAt: "2026-10-07T10:00:00Z",
    },
    {
      id: "inv-5",
      sku: "WR-402-160",
      name: "Crile-Wood TC Needle Holder 160mm Fine Jaws",
      category: "Needle Holders",
      material: "AISI 420 with Micro-Cross TC Jaws",
      unitPricePkr: 2650,
      onHand: 85,
      allocated: 12,
      available: 73,
      reorderThreshold: 20,
      locationCode: "SIALKOT_CENTRAL",
      locationName: "Sialkot Central Forge",
      healthStatus: "healthy",
      lastRestockedAt: "2026-09-30T15:20:00Z",
      updatedAt: "2026-10-08T09:30:00Z",
    },
    {
      id: "inv-6",
      sku: "WR-501-160",
      name: "Babcock Intestinal Forceps 160mm Atraumatic",
      category: "Forceps & Clamps",
      material: "Satin-Matte AISI 420 Steel",
      unitPricePkr: 1850,
      onHand: 18,
      allocated: 8,
      available: 10,
      reorderThreshold: 25,
      locationCode: "LAHORE_DISPATCH",
      locationName: "Lahore Dispatch Hub",
      healthStatus: "low_stock",
      lastRestockedAt: "2026-09-10T12:00:00Z",
      updatedAt: "2026-10-09T18:45:00Z",
    },
    {
      id: "inv-7",
      sku: "WR-703-190",
      name: "Langenbeck Retractor 190mm (Blade 30x11mm)",
      category: "Retractors & Hooks",
      material: "Austenitic Stainless Steel DIN 1.4021",
      unitPricePkr: 1950,
      onHand: 140,
      allocated: 15,
      available: 125,
      reorderThreshold: 40,
      locationCode: "SIALKOT_CENTRAL",
      locationName: "Sialkot Central Forge",
      healthStatus: "healthy",
      lastRestockedAt: "2026-10-02T16:10:00Z",
      updatedAt: "2026-10-08T14:00:00Z",
    },
    {
      id: "inv-8",
      sku: "WR-801-170",
      name: "Volkmann Bone Curette 170mm Fig. 000 Delicate",
      category: "Bone Instruments",
      material: "Martensitic High-Tensile Steel",
      unitPricePkr: 1750,
      onHand: 9,
      allocated: 4,
      available: 5,
      reorderThreshold: 20,
      locationCode: "UK_EU_TRANSIT",
      locationName: "UK / EU Transit Corridors",
      healthStatus: "low_stock",
      lastRestockedAt: "2026-09-05T09:00:00Z",
      updatedAt: "2026-10-06T12:30:00Z",
    },
  ];

  const movements: InventoryMovement[] = [
    {
      id: "mov-1",
      itemId: "inv-1",
      sku: "WR-101-120",
      name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
      locationCode: "SIALKOT_CENTRAL",
      delta: 150,
      previousOnHand: 300,
      newOnHand: 450,
      reason: "batch_receipt",
      reasonLabel: "Inbound Forging Batch",
      referenceId: "BATCH-2026-094",
      actorName: "Engr. Tariq Mehmood",
      actorRole: "Plant Metallurgist",
      notes: "Heat-treatment lot #490 passed ISO 7153-1 hardness audit (44 HRC).",
      timestamp: "2026-10-05T08:30:00Z",
    },
    {
      id: "mov-2",
      itemId: "inv-3",
      sku: "WR-305-180",
      name: "Mayo-Hegar Needle Holder 180mm TC Gold",
      locationCode: "LAHORE_DISPATCH",
      delta: -8,
      previousOnHand: 20,
      newOnHand: 12,
      reason: "dispatch",
      reasonLabel: "Courier Dispatch Handover",
      referenceId: "ORD-2026-0048",
      actorName: "Farooq Ahmad Qureshi",
      actorRole: "Operations Admin",
      notes: "TCS Airway Bill #TC-889124 dispatched to Shifa International Hospital Islamabad.",
      timestamp: "2026-10-09T11:10:00Z",
    },
    {
      id: "mov-3",
      itemId: "inv-4",
      sku: "WR-601-140",
      name: "SUSI Single-Use Scalpel Handle No. 3",
      locationCode: "LAHORE_DISPATCH",
      delta: -15,
      previousOnHand: 15,
      newOnHand: 0,
      reason: "order_reservation",
      reasonLabel: "Domestic Order Allocation",
      referenceId: "ORD-2026-0039",
      actorName: "Zainab Malik",
      actorRole: "Sales Director",
      notes: "Consignment fulfilled for Lahore General Hospital; stock level exhausted.",
      timestamp: "2026-10-07T10:00:00Z",
    },
    {
      id: "mov-4",
      itemId: "inv-6",
      sku: "WR-501-160",
      name: "Babcock Intestinal Forceps 160mm Atraumatic",
      locationCode: "LAHORE_DISPATCH",
      delta: -2,
      previousOnHand: 20,
      newOnHand: 18,
      reason: "qc_reject_damaged",
      reasonLabel: "QC Quarantine & Scrap",
      referenceId: "QC-2026-0312",
      actorName: "Engr. Tariq Mehmood",
      actorRole: "Catalog Manager",
      notes: "Surface micro-pitting detected on ratchet teeth during pre-sterilization inspection.",
      timestamp: "2026-10-04T15:20:00Z",
    },
  ];

  return { items, movements };
}

export function loadInventoryStateFromStorage(): InventoryState {
  if (typeof window === "undefined") return createInitialInventoryState();
  try {
    const raw = localStorage.getItem(ADMIN_INVENTORY_STORAGE_KEY);
    if (!raw) return createInitialInventoryState();
    const parsed = JSON.parse(raw) as Partial<InventoryState>;
    if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.movements)) {
      return createInitialInventoryState();
    }
    return {
      items: parsed.items,
      movements: parsed.movements,
    };
  } catch {
    return createInitialInventoryState();
  }
}

export function saveInventoryStateToStorage(state: InventoryState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_INVENTORY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fail gracefully
  }
}

export interface AdjustStockInput {
  itemId: string;
  delta: number;
  reason: MovementReason;
  referenceId: string;
  notes?: string;
  actorName?: string;
  actorRole?: string;
}

export function useAdminInventoryStore() {
  const [state, setState] = useState<InventoryState>(loadInventoryStateFromStorage);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_INVENTORY_STORAGE_KEY && event.newValue) {
        try {
          const fresh = JSON.parse(event.newValue) as InventoryState;
          setState(fresh);
        } catch {
          // ignore invalid parse
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const adjustStock = useCallback((input: AdjustStockInput): boolean => {
    const { itemId, delta, reason, referenceId, notes = "", actorName = "Operations Staff", actorRole = "Admin" } = input;

    let success = false;
    setState((prev) => {
      const itemIndex = prev.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) return prev;

      const item = prev.items[itemIndex];
      if (!item) return prev;

      const newOnHand = Math.max(0, item.onHand + delta);
      const newAvailable = Math.max(0, newOnHand - item.allocated);
      const newHealth = computeStockHealth(newOnHand, item.reorderThreshold);
      const now = new Date().toISOString();

      const updatedItem: InventoryItem = {
        ...item,
        onHand: newOnHand,
        available: newAvailable,
        healthStatus: newHealth,
        lastRestockedAt: delta > 0 ? now : item.lastRestockedAt,
        updatedAt: now,
      };

      const newMovement: InventoryMovement = {
        id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemId: item.id,
        sku: item.sku,
        name: item.name,
        locationCode: item.locationCode,
        delta,
        previousOnHand: item.onHand,
        newOnHand,
        reason,
        reasonLabel: REASON_CONFIG[reason].label,
        referenceId: referenceId.trim() || `ADJ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        actorName,
        actorRole,
        notes: notes.trim(),
        timestamp: now,
      };

      const nextItems = [...prev.items];
      nextItems[itemIndex] = updatedItem;

      const nextState: InventoryState = {
        items: nextItems,
        movements: [newMovement, ...prev.movements],
      };

      saveInventoryStateToStorage(nextState);
      success = true;
      return nextState;
    });

    return success;
  }, []);

  const updateReorderThreshold = useCallback((itemId: string, threshold: number): boolean => {
    let success = false;
    setState((prev) => {
      const itemIndex = prev.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) return prev;

      const item = prev.items[itemIndex];
      if (!item) return prev;

      const cleanThreshold = Math.max(0, Math.round(threshold));
      const newHealth = computeStockHealth(item.onHand, cleanThreshold);
      const now = new Date().toISOString();

      const updatedItem: InventoryItem = {
        ...item,
        reorderThreshold: cleanThreshold,
        healthStatus: newHealth,
        updatedAt: now,
      };

      const nextItems = [...prev.items];
      nextItems[itemIndex] = updatedItem;

      const nextState: InventoryState = {
        items: nextItems,
        movements: prev.movements,
      };

      saveInventoryStateToStorage(nextState);
      success = true;
      return nextState;
    });

    return success;
  }, []);

  const resetToInitialInventory = useCallback(() => {
    const initial = createInitialInventoryState();
    saveInventoryStateToStorage(initial);
    setState(initial);
  }, []);

  // Inventory KPI aggregations
  const metrics = useMemo(() => {
    const totalItemsCount = state.items.length;
    const totalValuationPkr = state.items.reduce(
      (sum, item) => sum + item.onHand * item.unitPricePkr,
      0
    );
    const healthyCount = state.items.filter((i) => i.healthStatus === "healthy").length;
    const lowStockCount = state.items.filter((i) => i.healthStatus === "low_stock").length;
    const outOfStockCount = state.items.filter((i) => i.healthStatus === "out_of_stock").length;
    const totalPhysicalPieces = state.items.reduce((sum, item) => sum + item.onHand, 0);

    return {
      totalItemsCount,
      totalValuationPkr,
      healthyCount,
      lowStockCount,
      outOfStockCount,
      totalPhysicalPieces,
      healthyPercentage: totalItemsCount > 0 ? Math.round((healthyCount / totalItemsCount) * 100) : 0,
    };
  }, [state.items]);

  return {
    items: state.items,
    movements: state.movements,
    metrics,
    adjustStock,
    updateReorderThreshold,
    resetToInitialInventory,
  };
}
