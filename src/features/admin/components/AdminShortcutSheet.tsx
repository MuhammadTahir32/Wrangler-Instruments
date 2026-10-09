/**
 * Power-User Keyboard Shortcut Sheet Component
 * Wrangler Surgical Instruments · P6-01
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { X, Keyboard } from "lucide-react";

export interface AdminShortcutSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutGroup {
  category: string;
  shortcuts: Array<{
    keys: string[];
    description: string;
  }>;
}

export function AdminShortcutSheet({
  isOpen,
  onClose,
}: AdminShortcutSheetProps): React.JSX.Element | null {
  if (!isOpen) return null;

  const shortcutGroups: ShortcutGroup[] = [
    {
      category: "Global Shortcuts",
      shortcuts: [
        { keys: ["⌘", "K"], description: "Open Command Palette / Quick Jump" },
        { keys: ["⌘", "["], description: "Toggle Sidebar Rail Collapse / Expand" },
        { keys: ["?"], description: "Open Keyboard Shortcuts Sheet" },
        { keys: ["ESC"], description: "Close Active Modal or Dropdown" },
      ],
    },
    {
      category: "Navigation Sequences (Press G then Key)",
      shortcuts: [
        { keys: ["G", "D"], description: "Go to Executive Dashboard" },
        { keys: ["G", "Q"], description: "Go to Quotes & Export RFQ Dossiers" },
        { keys: ["G", "O"], description: "Go to Domestic Orders (COD)" },
        { keys: ["G", "P"], description: "Go to Surgical Products Catalog" },
        { keys: ["G", "I"], description: "Go to Inventory & Lot Tracking" },
        { keys: ["G", "S"], description: "Go to Store Settings" },
        { keys: ["G", "T"], description: "Go to Staff & RBAC Roles" },
        { keys: ["G", "A"], description: "Go to Security Audit Trail" },
      ],
    },
    {
      category: "Table & Data Actions",
      shortcuts: [
        { keys: ["↑", "↓"], description: "Navigate Table Rows or Command Entries" },
        { keys: ["↵"], description: "Execute Selected Command or Open Row" },
      ],
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts Sheet"
      className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20 flex items-center justify-center"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-ink-950)]/60 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        data-testid="admin-shortcut-sheet-modal"
        className="relative w-full max-w-xl bg-white rounded-md border border-[var(--color-steel-200)] shadow-2xl overflow-hidden flex flex-col z-10"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--color-steel-200)] flex items-center justify-between bg-[var(--color-steel-50)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-100)] text-[var(--color-petrol-700)] flex items-center justify-center">
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--color-ink-950)]">
                Keyboard Shortcuts & Hotkeys
              </h2>
              <p className="text-[11px] text-[var(--color-steel-600)] font-mono">
                Power-user shortcuts for Wrangler Ops Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts sheet"
            className="p-1.5 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcuts Body */}
        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          {shortcutGroups.map((group) => (
            <div key={group.category} className="space-y-3">
              <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-700)] tracking-wider">
                {group.category}
              </h3>

              <div className="space-y-2">
                {group.shortcuts.map((shortcut) => (
                  <div
                    key={shortcut.description}
                    className="flex items-center justify-between p-2 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-100)] text-xs"
                  >
                    <span className="text-[var(--color-ink-950)] font-sans">
                      {shortcut.description}
                    </span>

                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((k) => (
                        <kbd
                          key={k}
                          className="min-w-6 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-white border border-[var(--color-steel-300)] text-[var(--color-steel-700)] text-center shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)] text-center text-[11px] font-mono text-[var(--color-steel-500)]">
          Tip: Press <kbd className="px-1 py-0.5 rounded bg-white border border-[var(--color-steel-300)] text-[10px]">?</kbd> anywhere in the admin console to toggle this sheet.
        </div>
      </div>
    </div>
  );
}
