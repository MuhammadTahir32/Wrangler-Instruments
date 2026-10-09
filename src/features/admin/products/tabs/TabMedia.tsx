/**
 * Product Editor Dossier: Tab 4 (Media Stage & Photography)
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5.2 Tab 4
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import type { AdminProduct, AdminProductImage } from "../admin-products-store";
import { FormField } from "../../forms/FormField";
import { AdminInput } from "../../forms/FormControls";
import { Image as ImageIcon, ArrowUp, ArrowDown, Star, Trash2, Plus, AlertCircle } from "lucide-react";

export interface TabMediaProps {
  product: AdminProduct;
  onChange: (updates: Partial<AdminProduct>) => void;
}

export function TabMedia({ product, onChange }: TabMediaProps): React.JSX.Element {
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddImage = (): void => {
    setErrorMessage(null);
    if (!newImageUrl.trim()) {
      setErrorMessage("Please enter a valid image URL path.");
      return;
    }
    if (!newImageAlt.trim()) {
      setErrorMessage("Mandatory clinical Alt-Text is required for accessibility and medical compliance.");
      return;
    }

    const newImage: AdminProductImage = {
      id: `img-${Date.now()}`,
      url: newImageUrl.trim(),
      altText: newImageAlt.trim(),
      isPrimary: product.images.length === 0,
    };

    onChange({ images: [...product.images, newImage] });
    setNewImageUrl("");
    setNewImageAlt("");
  };

  const handleRemoveImage = (imgId: string): void => {
    const updated = product.images.filter((img) => img.id !== imgId);
    if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
      const first = updated[0];
      if (first) {
        first.isPrimary = true;
      }
    }
    onChange({ images: updated });
  };

  const handleSetPrimary = (imgId: string): void => {
    const updated = product.images.map((img) => ({
      ...img,
      isPrimary: img.id === imgId,
    }));
    onChange({ images: updated });
  };

  const handleMove = (index: number, direction: "up" | "down"): void => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= product.images.length) return;

    const list = [...product.images];
    const current = list[index];
    const target = list[targetIdx];
    if (current && target) {
      list[index] = target;
      list[targetIdx] = current;
      onChange({ images: list });
    }
  };

  const handleAltTextChange = (imgId: string, text: string): void => {
    const updated = product.images.map((img) =>
      img.id === imgId ? { ...img, altText: text } : img,
    );
    onChange({ images: updated });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Specimen Gallery List */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
            Clinical Specimen Photographs & 4:5 Plates ({product.images.length})
          </h3>
          <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
            Primary image is displayed on storefront catalog
          </span>
        </div>

        {product.images.length === 0 ? (
          <div className="p-8 text-center border-2 border-dashed border-[var(--color-steel-200)] rounded-xs text-xs font-mono text-[var(--color-steel-500)]">
            No specimen photographs uploaded yet.
          </div>
        ) : (
          <div className="space-y-3">
            {product.images.map((img, index) => (
              <div
                key={img.id}
                className="p-3 rounded-xs border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                {/* Thumbnail Preview (4:5 ratio) */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-14 h-[70px] rounded-xs bg-white border border-[var(--color-steel-300)] overflow-hidden shrink-0 flex items-center justify-center relative">
                    <img
                      src={img.url}
                      alt={img.altText}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                      className="w-full h-full object-contain p-1"
                    />
                    {img.isPrimary && (
                      <span className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-[var(--color-tungsten-500)] text-white">
                        <Star className="w-2.5 h-2.5 fill-current" />
                      </span>
                    )}
                  </div>

                  {/* Alt Text Input */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase text-[var(--color-steel-600)] font-semibold">
                        Image {index + 1} {img.isPrimary ? "• Primary" : ""}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--color-steel-400)] truncate">
                        {img.url}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={img.altText}
                      onChange={(e) => handleAltTextChange(img.id, e.target.value)}
                      placeholder="Mandatory clinical alt text..."
                      className="w-full px-2 py-1 rounded-xs border border-[var(--color-steel-300)] bg-white text-xs text-[var(--color-ink-950)] font-sans"
                    />
                  </div>
                </div>

                {/* Actions: Reorder, Set Primary, Delete */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleMove(index, "up")}
                    disabled={index === 0}
                    aria-label={`Move image ${index + 1} up`}
                    className="p-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMove(index, "down")}
                    disabled={index === product.images.length - 1}
                    aria-label={`Move image ${index + 1} down`}
                    className="p-1.5 rounded-xs border border-[var(--color-steel-300)] bg-white text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  {!img.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(img.id)}
                      className="px-2 py-1 rounded-xs border border-[var(--color-steel-300)] bg-white text-[11px] font-mono text-[var(--color-steel-700)] hover:text-[var(--color-petrol-700)] transition-colors cursor-pointer"
                    >
                      Set Primary
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    aria-label="Remove image"
                    className="p-1.5 rounded-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Add New Specimen Photo */}
      <div className="bg-white p-5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase text-[var(--color-petrol-800)] tracking-wider">
          Add New Specimen Asset
        </h3>

        {errorMessage && (
          <div role="alert" className="p-2.5 rounded-xs bg-red-50 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Image URL / CDN Path" required htmlFor="new-img-url">
            <AdminInput
              id="new-img-url"
              leadingIcon={ImageIcon}
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="/images/products/forceps-macro.webp"
            />
          </FormField>

          <FormField label="Clinical Alt-Text (Mandatory)" required htmlFor="new-img-alt">
            <AdminInput
              id="new-img-alt"
              value={newImageAlt}
              onChange={(e) => setNewImageAlt(e.target.value)}
              placeholder="e.g. Adson Forceps 120mm 1x2 teeth macro tip view"
            />
          </FormField>
        </div>

        <button
          type="button"
          onClick={handleAddImage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] text-xs font-mono font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Specimen Image</span>
        </button>
      </div>
    </div>
  );
}
