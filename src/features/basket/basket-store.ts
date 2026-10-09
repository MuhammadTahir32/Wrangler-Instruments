import type { BasketItem, BasketSummary, LaneEligibility } from "./types";

export const BASKET_STORAGE_KEY = "wrangler_basket";

// Threshold constants matching HIFI-COMMERCE-SPEC.md Section 5
export const COD_MIN_THRESHOLD_PKR = 1000;
export const COD_MAX_THRESHOLD_PKR = 50000;
export const COD_FREE_SHIPPING_THRESHOLD_PKR = 10000;

/**
 * Safely loads basket items from localStorage with SSR fallback
 */
export function loadBasketFromStorage(): BasketItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(BASKET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is BasketItem =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "string" &&
          typeof item.sku === "string" &&
          typeof item.quantity === "number" &&
          item.quantity > 0,
      );
    }
  } catch (err) {
    console.warn("Failed to read basket from localStorage:", err);
  }

  return [];
}

/**
 * Safely writes basket items to localStorage
 */
export function saveBasketToStorage(items: BasketItem[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn("Failed to save basket to localStorage:", err);
  }
}

/**
 * Adds an item to the basket or increments quantity if already present
 */
export function addItemToBasket(
  items: BasketItem[],
  newItem: Omit<BasketItem, "id"> & { id?: string },
): BasketItem[] {
  const targetId = newItem.id || `item-${newItem.sku}-${newItem.selected_size_label || "std"}`;
  const existingIndex = items.findIndex(
    (it) =>
      it.id === targetId ||
      (it.sku === newItem.sku && it.selected_size_label === newItem.selected_size_label),
  );

  const packSize = Math.max(1, newItem.pack_size || 1);
  const moq = Math.max(1, newItem.moq || 1);

  if (existingIndex >= 0) {
    const updated = [...items];
    const current = updated[existingIndex];
    if (current) {
      const addedQty = Math.max(packSize, newItem.quantity || packSize);
      updated[existingIndex] = {
        ...current,
        quantity: current.quantity + addedQty,
      };
    }
    return updated;
  }

  // Initial quantity must satisfy MOQ
  const initialQty = Math.max(moq, newItem.quantity || moq);
  const itemToAdd: BasketItem = {
    ...newItem,
    id: targetId,
    quantity: initialQty,
    moq,
    pack_size: packSize,
  };

  return [...items, itemToAdd];
}

/**
 * Adds multiple items to the basket in a single operation
 */
export function addItemsToBasket(
  items: BasketItem[],
  newItems: Array<Omit<BasketItem, "id"> & { id?: string }>,
): BasketItem[] {
  let result = items;
  for (const it of newItems) {
    result = addItemToBasket(result, it);
  }
  return result;
}

/**
 * Updates item quantity, clamping to minimum 1 or removing if <= 0
 */
export function updateItemQuantity(
  items: BasketItem[],
  id: string,
  quantity: number,
): BasketItem[] {
  if (quantity <= 0) {
    return removeItemFromBasket(items, id);
  }

  return items.map((item) => {
    if (item.id === id) {
      return {
        ...item,
        quantity: Math.max(1, Math.round(quantity)),
      };
    }
    return item;
  });
}

/**
 * Removes an item from the basket by ID
 */
export function removeItemFromBasket(items: BasketItem[], id: string): BasketItem[] {
  return items.filter((item) => item.id !== id);
}

/**
 * Clears all items from the basket
 */
export function clearBasket(): BasketItem[] {
  return [];
}

/**
 * Computes procurement lane eligibility and totals
 */
export function computeBasketSummary(items: BasketItem[]): BasketSummary {
  const totalItems = items.length;
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  let codSubtotalPkr = 0;
  let hasCodItems = false;
  let hasRfqItems = false;

  items.forEach((item) => {
    if (item.is_cod_eligible && item.price_pkr != null) {
      codSubtotalPkr += item.price_pkr * item.quantity;
      hasCodItems = true;
    } else {
      hasRfqItems = true;
    }
  });

  let laneEligibility: LaneEligibility = "rfq_only";
  if (totalItems > 0) {
    if (hasCodItems && !hasRfqItems) {
      laneEligibility = "cod_eligible";
    } else if (hasCodItems && hasRfqItems) {
      laneEligibility = "mixed";
    } else {
      laneEligibility = "rfq_only";
    }
  }

  const codThresholdMet = codSubtotalPkr >= COD_MIN_THRESHOLD_PKR;
  const codMaxThresholdExceeded = codSubtotalPkr > COD_MAX_THRESHOLD_PKR;
  const freeShippingEligible = codSubtotalPkr >= COD_FREE_SHIPPING_THRESHOLD_PKR;

  return {
    totalItems,
    totalUnits,
    codSubtotalPkr,
    hasCodItems,
    hasRfqItems,
    laneEligibility,
    codThresholdMet,
    freeShippingEligible,
    codMaxThresholdExceeded,
  };
}
