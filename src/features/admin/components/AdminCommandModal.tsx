/**
 * Global Admin Command Palette Component (⌘K)
 * Wrangler Surgical Instruments · P6-01
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Search,
  X,
  ArrowRight,
  LayoutDashboard,
  FileText,
  Package,
  Layers,
  Sliders,
  ShieldCheck,
  Settings,
  Key,
  Activity,
  Plus,
  HelpCircle,
  ExternalLink,
} from "lucide-react";
import { useAdminAuth } from "../auth/admin-auth-store";

export interface AdminCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenShortcutSheet: () => void;
}

interface CommandEntry {
  id: string;
  title: string;
  category: "Navigation" | "Quick Action" | "External";
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  action?: () => void;
  shortcut?: string;
  permission?: string;
  keywords: string[];
}

export function AdminCommandModal({
  isOpen,
  onClose,
  onOpenShortcutSheet,
}: AdminCommandModalProps): React.JSX.Element | null {
  const navigate = useNavigate();
  const { hasPermission } = useAdminAuth();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commandEntries: CommandEntry[] = [
    // 1. Navigation
    {
      id: "nav-dashboard",
      title: "Go to Executive Dashboard",
      category: "Navigation",
      icon: LayoutDashboard,
      href: "/admin/dashboard",
      shortcut: "G D",
      permission: "audit.read",
      keywords: ["dashboard", "home", "metrics", "kpi", "overview", "analytics"],
    },
    {
      id: "nav-quotes",
      title: "Go to Quotes & Export RFQ Dossiers",
      category: "Navigation",
      icon: FileText,
      href: "/admin/quotes",
      shortcut: "G Q",
      permission: "quotes.read",
      keywords: ["quotes", "rfq", "export", "proforma", "international", "b2b"],
    },
    {
      id: "nav-orders",
      title: "Go to Domestic Orders (COD)",
      category: "Navigation",
      icon: Package,
      href: "/admin/orders",
      shortcut: "G O",
      permission: "orders.read",
      keywords: ["orders", "cod", "cash on delivery", "domestic", "courier", "pakistan"],
    },
    {
      id: "nav-products",
      title: "Go to Surgical Instruments Catalog",
      category: "Navigation",
      icon: Layers,
      href: "/admin/products",
      shortcut: "G P",
      permission: "catalog.read",
      keywords: ["products", "catalog", "instruments", "sku", "forceps", "scissors"],
    },
    {
      id: "nav-inventory",
      title: "Go to Inventory & Lot Tracking",
      category: "Navigation",
      icon: Sliders,
      href: "/admin/inventory",
      shortcut: "G I",
      permission: "inventory.read",
      keywords: ["inventory", "stock", "lot", "reorder", "warehouse", "forge"],
    },
    {
      id: "nav-certificates",
      title: "Go to Certificates & QA Matrix",
      category: "Navigation",
      icon: ShieldCheck,
      href: "/admin/certificates",
      shortcut: "G C",
      permission: "catalog.read",
      keywords: ["certificates", "iso", "mdr", "qa", "ce", "mill test", "compliance"],
    },
    {
      id: "nav-settings",
      title: "Go to Store Settings",
      category: "Navigation",
      icon: Settings,
      href: "/admin/settings",
      shortcut: "G S",
      permission: "settings.read",
      keywords: ["settings", "zones", "courier", "cod rules", "email", "config"],
    },
    {
      id: "nav-team",
      title: "Go to Staff & RBAC Roles",
      category: "Navigation",
      icon: Key,
      href: "/admin/team",
      shortcut: "G T",
      permission: "staff.read",
      keywords: ["team", "staff", "roles", "permissions", "rbac", "mfa", "users"],
    },
    {
      id: "nav-audit",
      title: "Go to Security Audit Trail",
      category: "Navigation",
      icon: Activity,
      href: "/admin/audit",
      shortcut: "G A",
      permission: "audit.read",
      keywords: ["audit", "logs", "security", "history", "compliance"],
    },

    // 2. Quick Actions
    {
      id: "action-new-product",
      title: "Draft New Surgical Instrument",
      category: "Quick Action",
      icon: Plus,
      href: "/admin/products",
      permission: "catalog.write",
      keywords: ["new product", "create", "add instrument", "draft"],
    },
    {
      id: "action-filter-rfqs",
      title: "Filter Pending Export RFQ Pipeline",
      category: "Quick Action",
      icon: FileText,
      href: "/admin/quotes",
      permission: "quotes.read",
      keywords: ["pending quotes", "sla", "urgent rfqs"],
    },
    {
      id: "action-shortcuts",
      title: "View Power-User Keyboard Shortcuts",
      category: "Quick Action",
      icon: HelpCircle,
      action: () => {
        onClose();
        onOpenShortcutSheet();
      },
      shortcut: "?",
      keywords: ["shortcuts", "hotkeys", "cheat sheet", "keyboard"],
    },
    {
      id: "action-public-store",
      title: "Open Public Storefront in New Tab",
      category: "External",
      icon: ExternalLink,
      action: () => {
        window.open("/", "_blank");
        onClose();
      },
      keywords: ["store", "public", "website", "shop", "catalog"],
    },
  ];

  // Filter based on user permission and search query
  const filteredEntries = commandEntries.filter((entry) => {
    if (entry.permission && !hasPermission(entry.permission)) {
      return false;
    }
    if (!query.trim()) return true;
    const cleanQuery = query.toLowerCase().trim();
    const titleMatch = entry.title.toLowerCase().includes(cleanQuery);
    const keywordsMatch = entry.keywords.some((k) => k.toLowerCase().includes(cleanQuery));
    return titleMatch || keywordsMatch;
  });

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Global keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredEntries.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? Math.max(0, filteredEntries.length - 1) : prev - 1,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = filteredEntries[selectedIndex];
      if (selected) {
        handleExecute(selected);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const handleExecute = (entry: CommandEntry): void => {
    if (entry.action) {
      entry.action();
    } else if (entry.href) {
      void navigate({ to: entry.href });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Command Palette"
      className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20 flex items-start justify-center"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/60 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        data-testid="admin-command-palette-modal"
        className="relative w-full max-w-2xl bg-white rounded-md border border-[var(--color-steel-200)] shadow-2xl overflow-hidden flex flex-col z-10"
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[var(--color-steel-200)] flex items-center gap-3 bg-[var(--color-steel-50)]">
          <Search className="w-5 h-5 text-[var(--color-petrol-600)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search admin sections... (e.g., 'quotes', 'products')"
            className="w-full bg-transparent text-sm text-[var(--color-ink-950)] placeholder-[var(--color-steel-400)] focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 rounded-xs text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-white border border-[var(--color-steel-200)] text-[var(--color-steel-500)] shadow-2xs">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-[var(--color-steel-100)]">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--color-steel-500)] font-mono">
              No admin commands matching "{query}"
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredEntries.map((entry, index) => {
                const Icon = entry.icon;
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleExecute(entry)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    data-testid={`command-entry-${entry.id}`}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xs text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-900)] border border-[var(--color-petrol-200)]"
                        : "text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-xs flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? "bg-white text-[var(--color-petrol-700)] border-[var(--color-petrol-300)]"
                            : "bg-[var(--color-steel-100)] text-[var(--color-steel-600)] border-[var(--color-steel-200)]"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold block truncate leading-tight">
                          {entry.title}
                        </span>
                        <span className="text-[10px] font-mono text-[var(--color-steel-500)] leading-tight">
                          {entry.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {entry.shortcut && (
                        <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white border border-[var(--color-steel-200)] text-[var(--color-steel-500)]">
                          {entry.shortcut}
                        </kbd>
                      )}
                      {isSelected && (
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="p-2.5 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex items-center justify-between text-[11px] font-mono text-[var(--color-steel-500)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="text-[10px]">Wrangler Ops Console</span>
        </div>
      </div>
    </div>
  );
}
