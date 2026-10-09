import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type { BasketItem, BasketSummary } from "./types";
import {
  loadBasketFromStorage,
  saveBasketToStorage,
  addItemToBasket,
  addItemsToBasket,
  updateItemQuantity,
  removeItemFromBasket,
  clearBasket as clearBasketStore,
  computeBasketSummary,
  BASKET_STORAGE_KEY,
} from "./basket-store";

export interface BasketContextValue {
  items: BasketItem[];
  summary: BasketSummary;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    item: Omit<BasketItem, "id"> & { id?: string },
    openDrawerOnAdd?: boolean,
  ) => void;
  addItems: (
    items: Array<Omit<BasketItem, "id"> & { id?: string }>,
    openDrawerOnAdd?: boolean,
  ) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearBasket: () => void;
}

export const BasketContext = createContext<BasketContextValue | null>(null);

export function useOptionalBasket(): BasketContextValue | null {
  return useContext(BasketContext);
}

export interface BasketProviderProps {
  children: React.ReactNode;
  initialItems?: BasketItem[];
}

export function BasketProvider({
  children,
  initialItems,
}: BasketProviderProps): React.JSX.Element {
  const [items, setItems] = useState<BasketItem[]>(() => {
    if (initialItems) return initialItems;
    return loadBasketFromStorage();
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Sync to localStorage on state changes
  useEffect(() => {
    saveBasketToStorage(items);
  }, [items]);

  // Listen to cross-tab storage changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent): void => {
      if (e.key === BASKET_STORAGE_KEY && e.newValue) {
        try {
          const freshItems = JSON.parse(e.newValue) as BasketItem[];
          if (Array.isArray(freshItems)) {
            setItems(freshItems);
          }
        } catch {
          // Ignore invalid parse
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addItem = useCallback(
    (
      newItem: Omit<BasketItem, "id"> & { id?: string },
      openDrawerOnAdd = true,
    ) => {
      setItems((prev) => addItemToBasket(prev, newItem));
      if (openDrawerOnAdd) {
        setIsDrawerOpen(true);
      }
    },
    [],
  );

  const addItems = useCallback(
    (
      newItems: Array<Omit<BasketItem, "id"> & { id?: string }>,
      openDrawerOnAdd = true,
    ) => {
      setItems((prev) => addItemsToBasket(prev, newItems));
      if (openDrawerOnAdd) {
        setIsDrawerOpen(true);
      }
    },
    [],
  );

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) => updateItemQuantity(prev, id, quantity));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => removeItemFromBasket(prev, id));
  }, []);

  const clearBasket = useCallback(() => {
    setItems(clearBasketStore());
  }, []);

  const summary = useMemo(() => computeBasketSummary(items), [items]);

  const value = useMemo<BasketContextValue>(
    () => ({
      items,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      addItems,
      updateQuantity,
      removeItem,
      clearBasket,
    }),
    [
      items,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      addItems,
      updateQuantity,
      removeItem,
      clearBasket,
    ],
  );

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket(): BasketContextValue {
  const context = useContext(BasketContext);
  if (!context) {
    throw new Error("useBasket must be used within a <BasketProvider>");
  }
  return context;
}
