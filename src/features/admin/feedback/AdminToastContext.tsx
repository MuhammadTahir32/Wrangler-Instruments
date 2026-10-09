/**
 * Enterprise Admin Toast Feedback & Undo Action System
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X, Undo2 } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number;
  onUndo?: () => void;
  undoLabel?: string;
}

export interface AdminToastContextValue {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, "id">) => string;
  showSuccessToast: (title: string, description?: string) => string;
  showErrorToast: (title: string, description?: string) => string;
  showUndoToast: (
    title: string,
    onUndo: () => void,
    description?: string,
    undoLabel?: string,
  ) => string;
  dismissToast: (id: string) => void;
}

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

const NOOP_TOAST_CONTEXT: AdminToastContextValue = {
  toasts: [],
  showToast: () => "",
  showSuccessToast: () => "",
  showErrorToast: () => "",
  showUndoToast: () => "",
  dismissToast: () => {},
};

export function useAdminToast(): AdminToastContextValue {
  const context = useContext(AdminToastContext);
  if (!context) {
    return NOOP_TOAST_CONTEXT;
  }
  return context;
}

export function useOptionalAdminToast(): AdminToastContextValue | null {
  return useContext(AdminToastContext);
}

export interface AdminToastProviderProps {
  children: React.ReactNode;
}

export function AdminToastProvider({
  children,
}: AdminToastProviderProps): React.JSX.Element {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, "id">): string => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const duration = toast.duration ?? (toast.onUndo ? 7000 : 4500);

      const item: ToastItem = { ...toast, id, duration };

      setToasts((prev) => [...prev, item]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast],
  );

  const showSuccessToast = useCallback(
    (title: string, description?: string) => {
      return showToast({ type: "success", title, description });
    },
    [showToast],
  );

  const showErrorToast = useCallback(
    (title: string, description?: string) => {
      return showToast({ type: "error", title, description });
    },
    [showToast],
  );

  const showUndoToast = useCallback(
    (
      title: string,
      onUndo: () => void,
      description?: string,
      undoLabel = "Undo",
    ) => {
      return showToast({
        type: "info",
        title,
        description,
        onUndo,
        undoLabel,
        duration: 8000,
      });
    },
    [showToast],
  );

  const value = useMemo<AdminToastContextValue>(
    () => ({
      toasts,
      showToast,
      showSuccessToast,
      showErrorToast,
      showUndoToast,
      dismissToast,
    }),
    [
      toasts,
      showToast,
      showSuccessToast,
      showErrorToast,
      showUndoToast,
      dismissToast,
    ],
  );

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <AdminToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AdminToastContext.Provider>
  );
}

interface AdminToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

function AdminToastContainer({
  toasts,
  onDismiss,
}: AdminToastContainerProps): React.JSX.Element {
  if (toasts.length === 0) return <></>;

  return (
    <div
      aria-live="assertive"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        const isError = toast.type === "error";
        const isWarning = toast.type === "warning";

        return (
          <div
            key={toast.id}
            role="alert"
            data-testid={`admin-toast-${toast.id}`}
            className="pointer-events-auto bg-white rounded-md border border-[var(--color-steel-200,#D6DDDF)] shadow-xl p-3.5 flex items-start justify-between gap-3 text-xs animate-in slide-in-from-right-4 fade-in duration-200"
          >
            {/* Status Icon */}
            <div className="shrink-0 mt-0.5">
              {isSuccess && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
              {isError && <AlertCircle className="w-4 h-4 text-red-600" />}
              {isWarning && (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
              {!isSuccess && !isError && !isWarning && (
                <Info className="w-4 h-4 text-[var(--color-petrol-600)]" />
              )}
            </div>

            {/* Message Body */}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-[var(--color-ink-950)] leading-tight">
                {toast.title}
              </div>
              {toast.description && (
                <p className="text-[11px] text-[var(--color-steel-600)] mt-0.5 leading-snug">
                  {toast.description}
                </p>
              )}

              {/* Inline Undo Button */}
              {toast.onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onUndo?.();
                    onDismiss(toast.id);
                  }}
                  data-testid="toast-undo-action"
                  className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-100)] border border-[var(--color-petrol-200)] font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <Undo2 className="w-3 h-3 text-[var(--color-petrol-700)]" />
                  <span>{toast.undoLabel || "Undo"}</span>
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-xs text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
