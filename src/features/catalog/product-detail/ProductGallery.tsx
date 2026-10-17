import React, { useRef, useState } from "react";
import { ZoomIn, X, Compass } from "lucide-react";
import type { ProductDetailView, ProductVariantItem } from "@/lib/catalog";

export interface ProductGalleryProps {
  product: ProductDetailView;
  currentVariant?: ProductVariantItem;
}

export function ProductGallery({
  product,
  currentVariant,
}: ProductGalleryProps): React.JSX.Element {
  const [activeAngleIndex, setActiveAngleIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, pctX: 50, pctY: 50 });
  const [imgError, setImgError] = useState<Record<number, boolean>>({});
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const plateRef = useRef<HTMLDivElement>(null);

  const images = product.images_gallery;
  const currentImage = images[activeAngleIndex] || images[0];
  const currentLength = currentVariant?.length_mm || product.length_mm || 140;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (!plateRef.current) return;
    const rect = plateRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pctX = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const pctY = Math.max(0, Math.min(100, (y / rect.height) * 100));

    setMousePos({ x, y, pctX, pctY });
  };

  const handleMouseEnter = (): void => {
    setIsHovering(true);
  };

  const handleMouseLeave = (): void => {
    setIsHovering(false);
  };

  const isCurrentImgError = imgError[activeAngleIndex] ?? false;

  return (
    <div className="space-y-4 select-none">
      {/* 1. Main 4:5 Specimen Stage */}
      <div
        ref={plateRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsFullscreenOpen(true)}
        className="relative aspect-[4/5] w-full rounded-sm border border-[var(--color-steel-200)] bg-[var(--color-steel-50)] overflow-hidden cursor-crosshair group shadow-2xs"
        role="region"
        aria-label="Interactive surgical specimen plate with optical loupe zoom"
      >
        {/* Specimen Plate Blueprint Fallback (renders when image is missing or failed) */}
        {isCurrentImgError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[var(--color-steel-100)]/60 via-white to-[var(--color-steel-100)]/40">
            <div className="w-16 h-16 rounded-full border border-dashed border-[var(--color-petrol-400)] flex items-center justify-center mb-3 text-[var(--color-petrol-700)]">
              <Compass className="w-8 h-8 animate-pulse" />
            </div>
            <div className="font-mono text-xs font-semibold tracking-wider uppercase text-[var(--color-ink-900)]">
              {currentVariant?.sku || product.sku}
            </div>
            <div className="font-mono text-[11px] text-[var(--color-petrol-700)] mt-0.5">
              [ Calibrated Specimen Plate ] · DIN EN ISO 7153-1
            </div>
            <div className="text-[11px] text-[var(--color-steel-500)] mt-1 max-w-[240px]">
              {currentImage?.angle_label || "Dorsal Specimen"} view · {currentLength} mm
            </div>
          </div>
        ) : (
          <img
            src={currentImage?.url}
            alt={currentImage?.alt_text || product.name}
            width={800}
            height={1000}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() =>
              setImgError((prev) => ({ ...prev, [activeAngleIndex]: true }))
            }
            className="w-full h-full object-contain p-8 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        )}

        {/* 2.5x Optical Loupe Magnifier (Follows Cursor) */}
        {isHovering && !isCurrentImgError && (
          <div
            aria-hidden="true"
            className="hidden lg:block absolute w-44 h-44 rounded-full pointer-events-none border-2 border-white/90 shadow-2xl overflow-hidden z-20"
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 0 1px rgba(0,0,0,0.1), 0 20px 40px rgba(10,18,20,0.35)",
              backgroundImage: `url(${currentImage?.url})`,
              backgroundPosition: `${mousePos.pctX}% ${mousePos.pctY}%`,
              backgroundSize: "280%",
              backgroundRepeat: "no-repeat",
              backgroundColor: "white",
            }}
          >
            {/* Center crosshair */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
              <div className="w-4 h-0.5 bg-[var(--color-petrol-600)]" />
              <div className="h-4 w-0.5 bg-[var(--color-petrol-600)] -ml-2" />
            </div>
            {/* 2.5x Badge */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[var(--color-ink-950)]/80 text-[9px] font-mono font-bold text-white tracking-widest uppercase">
              2.5× Loupe
            </div>
          </div>
        )}

        {/* Top-Right Optical Loupe Hint Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFullscreenOpen(true);
          }}
          aria-label="Open fullscreen high-resolution inspection"
          className="absolute top-3 right-3 p-2 rounded-sm bg-white/90 hover:bg-white text-[var(--color-ink-950)] border border-[var(--color-steel-200)] shadow-xs transition-colors flex items-center gap-1.5 text-xs font-mono"
        >
          <ZoomIn className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span className="hidden sm:inline text-[11px]">2.5× Zoom</span>
        </button>

        {/* Top-Left Angle Indicator */}
        <div className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-[var(--color-ink-950)]/80 backdrop-blur-xs text-[10px] font-mono text-[var(--color-steel-200)] uppercase tracking-wider">
          {currentImage?.angle_label || "Dorsal Specimen"}
        </div>

        {/* Bottom DIN Calibrated Ruler Overlay */}
        <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-xs border-t border-[var(--color-steel-200)] px-3 py-1.5 flex items-center justify-between text-[11px] font-mono text-[var(--color-steel-600)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--color-petrol-500)]" />
            <span className="text-[10px] uppercase font-semibold text-[var(--color-ink-900)]">
              DIN EN ISO 7153-1
            </span>
          </div>
          <div className="text-[var(--color-petrol-800)] font-semibold whitespace-nowrap">
            ├── Calibrated ──┤ {currentLength} mm
          </div>
        </div>
      </div>

      {/* 2. Multi-Angle 4-Thumbnail Selector */}
      <div
        className="grid grid-cols-4 gap-2.5"
        role="group"
        aria-label="Specimen view angle switcher"
      >
        {images.map((img, idx) => {
          const isActive = idx === activeAngleIndex;
          const isError = imgError[idx] ?? false;

          return (
            <button
              key={`${img.angle_label}-${idx}`}
              type="button"
              onClick={() => setActiveAngleIndex(idx)}
              aria-label={`View angle ${img.angle_label}`}
              aria-pressed={isActive}
              className={`group/thumb relative aspect-[4/5] rounded-sm overflow-hidden border transition-all text-left bg-[var(--color-steel-50)] p-1 ${
                isActive
                  ? "border-[var(--color-petrol-600)] ring-2 ring-[var(--color-petrol-600)]/20 shadow-xs"
                  : "border-[var(--color-steel-200)] hover:border-[var(--color-steel-400)]"
              }`}
            >
              {isError ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-center p-1 bg-white">
                  <span className="font-mono text-[9px] font-bold text-[var(--color-ink-900)]">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-[8px] text-[var(--color-steel-500)] truncate w-full">
                    {img.angle_label}
                  </span>
                </div>
              ) : (
                <img
                  src={img.url}
                  alt={img.alt_text}
                  width={96}
                  height={120}
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgError((prev) => ({ ...prev, [idx]: true }))}
                  className="w-full h-full object-contain p-1"
                />
              )}

              {/* Angle Label Pill */}
              <div
                className={`absolute bottom-0 inset-x-0 text-center py-0.5 text-[8px] font-mono tracking-wider truncate uppercase transition-colors ${
                  isActive
                    ? "bg-[var(--color-petrol-700)] text-white font-semibold"
                    : "bg-[var(--color-ink-950)]/75 text-[var(--color-steel-300)]"
                }`}
              >
                {img.angle_label}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Fullscreen High-Resolution Inspection Dialog */}
      {isFullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="High-resolution specimen inspection"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[var(--color-ink-950)]/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsFullscreenOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-md border border-[var(--color-ink-800)] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-3 border-b border-[var(--color-steel-200)] flex items-center justify-between bg-[var(--color-steel-50)]">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-700)]">
                  Specimen Inspection · {currentVariant?.sku || product.sku}
                </div>
                <div className="text-sm font-bold text-[var(--color-ink-950)]">
                  {product.name} — {currentImage?.angle_label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                aria-label="Close fullscreen inspection"
                className="p-1.5 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stage */}
            <div className="p-8 flex-1 overflow-auto flex items-center justify-center bg-[var(--canvas)] min-h-[400px]">
              {isCurrentImgError ? (
                <div className="text-center p-12">
                  <Compass className="w-16 h-16 mx-auto text-[var(--color-petrol-600)] mb-3 animate-pulse" />
                  <p className="font-mono text-sm font-semibold text-[var(--color-ink-950)]">
                    [ Calibrated Specimen Plate ] · DIN EN ISO 7153-1
                  </p>
                  <p className="text-xs text-[var(--color-steel-500)] mt-1">
                    {currentLength} mm · German Martensitic Stainless Steel
                  </p>
                </div>
              ) : (
                <img
                  src={currentImage?.url}
                  alt={currentImage?.alt_text}
                  width={1600}
                  height={2000}
                  decoding="async"
                  className="max-h-[65vh] w-auto object-contain"
                />
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-2.5 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex items-center justify-between text-xs font-mono text-[var(--color-steel-600)]">
              <span>Calibration Standard: DIN EN ISO 7153-1</span>
              <span>Length: {currentLength} mm</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
