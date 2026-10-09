/**
 * Form Dirty State Guard Hook
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useEffect, useCallback, useRef } from "react";

export interface UseDirtyGuardOptions {
  initialDirty?: boolean;
}

export interface UseDirtyGuardReturn {
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;
  isModalOpen: boolean;
  guardedAction: (action: () => void) => void;
  confirmDiscard: () => void;
  cancelDiscard: () => void;
}

export function useDirtyGuard(
  options: UseDirtyGuardOptions = {},
): UseDirtyGuardReturn {
  const [isDirty, setIsDirty] = useState<boolean>(options.initialDirty ?? false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  // Native browser beforeunload guard
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent): void => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    if (isDirty) {
      window.addEventListener("beforeunload", handleBeforeUnload);
    }
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  const guardedAction = useCallback(
    (action: () => void): void => {
      if (!isDirty) {
        action();
        return;
      }
      pendingActionRef.current = action;
      setIsModalOpen(true);
    },
    [isDirty],
  );

  const confirmDiscard = useCallback((): void => {
    setIsModalOpen(false);
    setIsDirty(false);
    if (pendingActionRef.current) {
      pendingActionRef.current();
      pendingActionRef.current = null;
    }
  }, []);

  const cancelDiscard = useCallback((): void => {
    setIsModalOpen(false);
    pendingActionRef.current = null;
  }, []);

  return {
    isDirty,
    setIsDirty,
    isModalOpen,
    guardedAction,
    confirmDiscard,
    cancelDiscard,
  };
}
