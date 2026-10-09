/**
 * Multi-Badge & Chip Tag Picker Component
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import { X, Plus } from "lucide-react";

export interface MultiBadgePickerProps {
  values: string[];
  onChange: (newValues: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  maxItems?: number;
  badgeColorClass?: string;
}

export function MultiBadgePicker({
  values,
  onChange,
  suggestions = [],
  placeholder = "Type tag and press Enter...",
  maxItems,
  badgeColorClass = "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-200)]",
}: MultiBadgePickerProps): React.JSX.Element {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = (tag: string): void => {
    const clean = tag.trim();
    if (!clean) return;
    if (values.includes(clean)) return;
    if (maxItems && values.length >= maxItems) return;

    onChange([...values, clean]);
    setInputValue("");
  };

  const handleRemove = (tagToRemove: string): void => {
    onChange(values.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAdd(inputValue);
    } else if (e.key === "Backspace" && !inputValue && values.length > 0) {
      const lastTag = values[values.length - 1];
      if (lastTag) {
        handleRemove(lastTag);
      }
    }
  };

  const unselectedSuggestions = suggestions.filter((s) => !values.includes(s));

  return (
    <div className="space-y-2">
      {/* 1. Chips Container + Inline Input */}
      <div
        data-testid="multi-badge-picker"
        className="w-full min-h-[42px] p-1.5 rounded-xs border border-[var(--color-steel-300,#D6DDDF)] bg-white flex flex-wrap items-center gap-1.5 focus-within:border-[var(--color-petrol-600)] transition-colors"
      >
        {values.map((tag) => (
          <span
            key={tag}
            data-testid={`badge-chip-${tag}`}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs text-xs font-mono font-medium border ${badgeColorClass}`}
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => handleRemove(tag)}
              aria-label={`Remove tag ${tag}`}
              className="hover:opacity-75 cursor-pointer ml-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}

        {(!maxItems || values.length < maxItems) && (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={values.length === 0 ? placeholder : "Add tag..."}
            className="flex-1 min-w-[120px] text-xs font-sans text-[var(--color-ink-950)] placeholder-[var(--color-steel-400)] bg-transparent p-1 focus:outline-hidden"
          />
        )}
      </div>

      {/* 2. Quick Click Suggestions */}
      {unselectedSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] font-mono uppercase text-[var(--color-steel-400)]">
            Suggested:
          </span>
          {unselectedSuggestions.slice(0, 8).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => handleAdd(suggestion)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-[var(--color-steel-50)] text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] text-[11px] font-mono transition-colors cursor-pointer"
            >
              <Plus className="w-2.5 h-2.5 text-[var(--color-steel-500)]" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
