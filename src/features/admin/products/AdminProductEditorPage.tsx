/**
 * Master Product Dossier Editor Component
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  useAdminProductsStore,
  type AdminProduct,
  type AdminProductStatus,
} from "./admin-products-store";
import { useDirtyGuard } from "../feedback/useDirtyGuard";
import { DirtyGuardModal } from "../feedback/DirtyGuardModal";
import { useAdminToast } from "../feedback/AdminToastContext";
import { TabGeneral } from "./tabs/TabGeneral";
import { TabMetallurgy } from "./tabs/TabMetallurgy";
import { TabInventory } from "./tabs/TabInventory";
import { TabMedia } from "./tabs/TabMedia";
import { TabCompliance } from "./tabs/TabCompliance";
import { TabSeo } from "./tabs/TabSeo";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Trash2,
  Layers,
  Wrench,
  Package,
  Image as ImageIcon,
  ShieldCheck,
  Search,
} from "lucide-react";

export interface AdminProductEditorPageProps {
  productId?: string;
}

type TabKey = "general" | "metallurgy" | "inventory" | "media" | "compliance" | "seo";

const TABS: Array<{ id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "general", label: "1. General & Classification", icon: Layers },
  { id: "metallurgy", label: "2. Technical & Metallurgy", icon: Wrench },
  { id: "inventory", label: "3. Variants & Stock", icon: Package },
  { id: "media", label: "4. Media Stage", icon: ImageIcon },
  { id: "compliance", label: "5. Compliance & QA", icon: ShieldCheck },
  { id: "seo", label: "6. Search Optimization", icon: Search },
];

export function AdminProductEditorPage({
  productId = "new",
}: AdminProductEditorPageProps): React.JSX.Element {
  const navigate = useNavigate();
  const { getProduct, updateProduct, createProduct, deleteProduct } = useAdminProductsStore();
  const { showSuccessToast } = useAdminToast();

  const isCreating = productId === "new";
  const existingProduct = isCreating ? undefined : getProduct(productId);

  const [activeTab, setActiveTab] = useState<TabKey>("general");
  const [formData, setFormData] = useState<AdminProduct | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const {
    isDirty,
    setIsDirty,
    isModalOpen,
    guardedAction,
    confirmDiscard,
    cancelDiscard,
  } = useDirtyGuard();

  // Initialize or load product
  useEffect(() => {
    if (isCreating) {
      const draft = createProduct({
        name: "New Surgical Instrument Draft",
        sku: `WR-${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`,
        status: "draft",
      });
      setFormData(draft);
    } else if (existingProduct) {
      setFormData(existingProduct);
    }
  }, [productId, isCreating, existingProduct, createProduct]);

  if (!formData) {
    return (
      <div className="py-20 text-center text-xs font-mono text-[var(--color-steel-500)]">
        Loading surgical instrument dossier...
      </div>
    );
  }

  const handleUpdate = (updates: Partial<AdminProduct>): void => {
    setFormData((prev) => (prev ? { ...prev, ...updates } : null));
    setIsDirty(true);
  };

  const handleStatusToggle = (isLive: boolean): void => {
    const newStatus: AdminProductStatus = isLive ? "active" : "draft";
    handleUpdate({ status: newStatus });
  };

  const handleSave = async (): Promise<void> => {
    if (!formData) return;
    setIsSaving(true);

    try {
      if (isCreating) {
        createProduct(formData);
      } else {
        updateProduct(formData.id, formData);
      }

      setIsDirty(false);
      showSuccessToast(
        "Instrument Dossier Saved",
        `${formData.sku} · ${formData.name} successfully updated.`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = (): void => {
    if (!formData) return;
    const name = formData.name;
    const sku = formData.sku;
    deleteProduct(formData.id);
    showSuccessToast(
      "Instrument Deleted",
      `${sku} (${name}) has been permanently deleted from the catalog.`,
    );
    void navigate({ to: "/admin/products" });
  };

  const handleDiscardClick = (): void => {
    guardedAction(() => {
      if (existingProduct) {
        setFormData(existingProduct);
      }
      setIsDirty(false);
    });
  };

  const handleBackNavigation = (): void => {
    guardedAction(() => {
      void navigate({ to: "/admin/products" });
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Sticky Top Save Bar */}
      <div
        data-testid="product-editor-sticky-bar"
        className="sticky top-16 z-20 bg-white border border-[var(--color-steel-200,#D6DDDF)] rounded-sm p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        {/* Left Cluster: Back button, Title, SKU Badge, Status Toggle */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBackNavigation}
            aria-label="Back to Products Catalog"
            className="p-1.5 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded-xs bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-300)] shrink-0">
                {formData.sku}
              </span>
              <h1 className="text-sm sm:text-base font-bold text-[var(--color-ink-950)] truncate">
                {formData.name}
              </h1>
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-[var(--color-steel-500)]">
              <span>Category: {formData.category_name}</span>
              <span>•</span>
              <span
                className={`font-semibold ${
                  formData.status === "active"
                    ? "text-emerald-600"
                    : formData.status === "draft"
                    ? "text-slate-600"
                    : "text-rose-600"
                }`}
              >
                ● {formData.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Right Cluster: Live/Draft Switch, Discard, Save */}
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          {/* Status Switcher */}
          <div className="flex items-center gap-2 pr-2 border-r border-[var(--color-steel-200)]">
            <span className="text-xs font-mono text-[var(--color-steel-600)] hidden md:inline">
              Storefront:
            </span>
            <button
              type="button"
              onClick={() => handleStatusToggle(formData.status !== "active")}
              data-testid="editor-status-toggle"
              className={`px-2.5 py-1 rounded-xs text-xs font-mono font-semibold transition-colors cursor-pointer ${
                formData.status === "active"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                  : "bg-slate-100 text-slate-700 border border-slate-300"
              }`}
            >
              {formData.status === "active" ? "● Live / Active" : "○ Draft Mode"}
            </button>
          </div>

          {/* Dirty Indicator */}
          {isDirty && (
            <span
              data-testid="dirty-state-indicator"
              className="text-[11px] font-mono text-amber-600 hidden lg:inline animate-pulse"
            >
              ● Unsaved edits
            </span>
          )}

          {/* Delete Button (for existing products) */}
          {!isCreating && (
            <button
              type="button"
              onClick={() => setIsDeleteDialogOpen(true)}
              data-testid="editor-delete-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-rose-200 bg-rose-50 text-xs font-mono text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Delete</span>
            </button>
          )}

          {/* Discard Button */}
          {isDirty && (
            <button
              type="button"
              onClick={handleDiscardClick}
              data-testid="editor-discard-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-xs font-mono text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
              <span>Discard</span>
            </button>
          )}

          {/* Save Button */}
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            data-testid="editor-save-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-xs bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Instrument</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Dossier Tab Strip Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--color-steel-200)] scrollbar-none pb-0.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              data-testid={`editor-tab-${tab.id}`}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-t-xs text-xs font-mono font-medium transition-all shrink-0 cursor-pointer border-b-2 ${
                isActive
                  ? "bg-white text-[var(--color-petrol-700)] border-[var(--color-petrol-600)] font-semibold shadow-2xs"
                  : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-white/60 border-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Active Tab Content Canvas */}
      <div data-testid="editor-tab-content" className="pt-2">
        {activeTab === "general" && (
          <TabGeneral product={formData} onChange={handleUpdate} />
        )}
        {activeTab === "metallurgy" && (
          <TabMetallurgy product={formData} onChange={handleUpdate} />
        )}
        {activeTab === "inventory" && (
          <TabInventory product={formData} onChange={handleUpdate} />
        )}
        {activeTab === "media" && (
          <TabMedia product={formData} onChange={handleUpdate} />
        )}
        {activeTab === "compliance" && (
          <TabCompliance product={formData} onChange={handleUpdate} />
        )}
        {activeTab === "seo" && (
          <TabSeo product={formData} onChange={handleUpdate} />
        )}
      </div>

      {/* Dirty Guard Modal */}
      <DirtyGuardModal
        isOpen={isModalOpen}
        onCancel={cancelDiscard}
        onConfirmDiscard={confirmDiscard}
      />

      {/* Delete Confirmation Modal */}
      {isDeleteDialogOpen && formData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs"
        >
          <div className="bg-white rounded-lg border border-steel-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <h3 id="editor-delete-modal-title" className="text-base font-bold text-ink-950 font-serif">
                  Delete Surgical Instrument?
                </h3>
                <p className="text-xs text-steel-600 leading-relaxed">
                  Are you sure you want to permanently delete <span className="font-semibold text-ink-950">{formData.name}</span> (<span className="font-mono text-steel-800">{formData.sku}</span>)? This action cannot be reversed.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-steel-100">
              <button
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="px-3.5 py-2 rounded-xs border border-steel-300 text-xs font-mono text-steel-700 hover:bg-steel-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                data-testid="editor-confirm-delete-btn"
                className="px-4 py-2 rounded-xs bg-rose-600 hover:bg-rose-700 text-white text-xs font-mono font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
