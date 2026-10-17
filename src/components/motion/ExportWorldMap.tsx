import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  Plane,
  MapPin,
  Clock,
  ShieldCheck,
  Radio,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Search,
  X,
} from "lucide-react";
import DottedMap from "dotted-map";
import { useMotion } from "@/components/motion/useMotion";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";
import { m, AnimatePresence } from "motion/react";

const dottedSvgCache: { current: string | null } = { current: null };

function getDottedSvgMap(): string {
  if (dottedSvgCache.current) return dottedSvgCache.current;

  // In test environment, return fast valid SVG immediately
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") {
    const testSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 380"><circle cx="400" cy="190" r="2" fill="rgba(255, 255, 255, 0.22)"/></svg>`;
    dottedSvgCache.current = testSvg;
    return testSvg;
  }

  try {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: "rgba(255, 255, 255, 0.22)",
      shape: "circle",
      backgroundColor: "transparent",
    });
    dottedSvgCache.current = svg;
    return svg;
  } catch {
    return "";
  }
}

export interface ExportDestinationHub {
  id: string;
  code: string;
  city: string;
  region: string;
  hub: string;
  leadTime: string;
  spec: string;
  frequency: string;
  inboundPort: string;
  x: number;
  y: number;
  arcControlX: number;
  arcControlY: number;
}

export const SIALKOT_ORIGIN = {
  name: "Sialkot Forge HQ",
  country: "Pakistan",
  coords: "32.49° N, 74.52° E",
  x: 576,
  y: 161,
};

export const EXPORT_DESTINATIONS: ExportDestinationHub[] = [
  {
    id: "uk",
    code: "LHR",
    city: "London",
    region: "United Kingdom & NHS Trusts",
    hub: "London Heathrow (LHR)",
    leadTime: "3–5 Days Air Freight",
    spec: "UKCA Compliant",
    frequency: "Daily Direct Freight",
    inboundPort: "Heathrow World Cargo Centre",
    x: 400,
    y: 101,
    arcControlX: 488,
    arcControlY: 50,
  },
  {
    id: "eu",
    code: "FRA",
    city: "Frankfurt",
    region: "European Union & EEA",
    hub: "Frankfurt (FRA) / Amsterdam (AMS)",
    leadTime: "4–6 Days Transit",
    spec: "CE MDR Ir/Is",
    frequency: "5x Weekly Scheduled",
    inboundPort: "Frankfurt CargoCity South",
    x: 422,
    y: 105,
    arcControlX: 499,
    arcControlY: 62,
  },
  {
    id: "us",
    code: "JFK",
    city: "New York",
    region: "North America (US & Canada)",
    hub: "New York (JFK) / Chicago (ORD)",
    leadTime: "5–7 Days Door-to-Door",
    spec: "FDA Listed",
    frequency: "4x Weekly Express",
    inboundPort: "JFK International Air Cargo Center",
    x: 222,
    y: 136,
    arcControlX: 399,
    arcControlY: 28,
  },
  {
    id: "me",
    code: "DXB",
    city: "Dubai",
    region: "Middle East & GCC",
    hub: "Dubai (DXB) / Riyadh (RUH)",
    leadTime: "2–4 Days Direct Flight",
    spec: "MOH Registered",
    frequency: "Daily Direct Air Cargo",
    inboundPort: "Dubai DWC Air Logistics Hub",
    x: 531,
    y: 182,
    arcControlX: 554,
    arcControlY: 148,
  },
];

export interface ExportWorldMapProps {
  activeCorridorId?: string | null;
  onSelectCorridor?: (id: string) => void;
  className?: string;
}

/**
 * ExportWorldMap (P8-05)
 * Calibrated interactive vector radar map showing Sialkot origin beacon,
 * animated flight arcs, and interactive destination hub reveals.
 */
export function ExportWorldMap({
  activeCorridorId,
  onSelectCorridor,
  className = "",
}: ExportWorldMapProps): React.JSX.Element {
  const { canAnimate, prefersReducedMotion } = useMotion();
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const shouldAnimate = canAnimate && !prefersReducedMotion;
  const activeHubId = hoveredHubId ?? activeCorridorId ?? null;
  const activeHub = EXPORT_DESTINATIONS.find((h) => h.id === activeHubId);

  const dottedSvg = useMemo(() => getDottedSvgMap(), []);
  const dottedDataUri = useMemo(
    () => (dottedSvg ? `data:image/svg+xml;utf8,${encodeURIComponent(dottedSvg)}` : ""),
    [dottedSvg]
  );

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
    hasMoved: boolean;
  } | null>(null);

  // Close full map view on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isExpanded) {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  // Lock background scroll when full map modal is open
  useEffect(() => {
    if (isExpanded) {
      const origOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = origOverflow;
      };
    }
  }, [isExpanded]);

  const clampPan = (newX: number, newY: number, currentZoom: number) => {
    const container = containerRef.current;
    const width = container ? container.clientWidth : 800;
    const height = container ? container.clientHeight : 380;
    const maxPanX = Math.max(0, ((currentZoom - 1) * width) / 1.75);
    const maxPanY = Math.max(0, ((currentZoom - 1) * height) / 1.75);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, newX)),
      y: Math.max(-maxPanY, Math.min(maxPanY, newY)),
    };
  };

  const handleZoomIn = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom((prev) => {
      const next = Math.min(2.5, +(prev + 0.35).toFixed(2));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom((prev) => {
      const next = Math.max(1, +(prev - 0.35).toFixed(2));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  };

  const handleReset = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Wheel zoom with mouse wheel or trackpad pinch (guarded for passive listeners)
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    const zoomDelta = e.deltaY < 0 ? 0.35 : -0.35;
    setZoom((prev) => {
      const next = Math.max(1, Math.min(2.5, +(prev + zoomDelta).toFixed(2)));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  }, []);

  // Double click to toggle 2x zoom or reset
  const handleDoubleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    setZoom((prev) => {
      if (prev > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 1.7;
    });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: pan.x,
      initialPanY: pan.y,
      hasMoved: false,
    };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLoupeActive) {
      const rect = e.currentTarget.getBoundingClientRect();
      setCursorPos({
        x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
        y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
      });
    }

    if (!dragStartRef.current) return;
    const deltaX = e.clientX - dragStartRef.current.startX;
    const deltaY = e.clientY - dragStartRef.current.startY;
    if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
      dragStartRef.current.hasMoved = true;
      setIsDragging(true);
    }
    if (dragStartRef.current.hasMoved) {
      const newX = dragStartRef.current.initialPanX + deltaX;
      const newY = dragStartRef.current.initialPanY + deltaY;
      setPan(clampPan(newX, newY, zoom));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(dragStartRef.current.pointerId);
      } catch {
        // ignore
      }
      dragStartRef.current = null;
    }
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    if (isLoupeActive) {
      setCursorPos(null);
    }
  };

  const handleSelect = (id: string) => {
    setHoveredHubId(id);
    onSelectCorridor?.(id);
  };

  return (
    <LazyMotionRoot>
      <div
        className={`relative w-full rounded-sm bg-[var(--color-ink-950)] border border-[var(--color-ink-800)] p-3 sm:p-4 overflow-hidden shadow-2xl ${className}`}
        data-testid="export-world-map"
      >
        {/* Radar Map Header HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--color-ink-800)]/80 pb-2 mb-2 sm:mb-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              {!prefersReducedMotion && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-tungsten-400)] opacity-75" />
              )}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-tungsten-400)]" />
            </span>
            <span className="font-mono text-xs font-semibold text-white tracking-wider uppercase">
              SIALKOT EXPORT RADAR
            </span>
            <span className="text-[10px] font-mono text-[var(--color-tungsten-400)] bg-[var(--color-ink-900)] px-1.5 py-0.5 rounded border border-[var(--color-ink-800)]">
              {SIALKOT_ORIGIN.coords}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--color-steel-400)]">
            <span className="flex items-center gap-1">
              <Radio className="w-3 h-3 text-[var(--color-petrol-400)]" />
              <span>4 BONDED AIRWAYS ACTIVE</span>
            </span>
            <span className="hidden sm:inline text-[var(--color-steel-600)]">|</span>
            <span className="hidden sm:inline text-[var(--color-steel-400)]">
              INCOTERMS 2020 FOB / CIF
            </span>
          </div>
        </div>

        {/* SVG World Radar Display with Dotted World Map Base */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onWheel={handleWheel}
          onDoubleClick={handleDoubleClick}
          className={`relative w-full ${
            isExpanded
              ? "h-[340px] sm:h-[420px] lg:h-[480px]"
              : "h-[190px] sm:h-[220px] lg:h-[240px] xl:h-[260px]"
          } select-none flex items-center justify-center overflow-hidden rounded-sm transition-[height] duration-300 ${
            zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
          }`}
          data-testid="world-map-viewport"
        >
          {/* Transformable Canvas Surface */}
          <div
            className="absolute inset-0 w-full h-full flex items-center justify-center origin-center will-change-transform"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {dottedDataUri && (
              <img
                src={dottedDataUri}
                width={800}
                height={380}
                className="absolute inset-0 w-full h-full object-contain opacity-80 [mask-image:linear-gradient(to_bottom,transparent,white_8%,white_92%,transparent)] pointer-events-none select-none"
                alt="dotted world map"
                draggable={false}
              />
            )}

            <svg
              viewBox="0 0 800 380"
              className="w-full h-full object-contain relative z-10"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Interactive world export map showing flight corridors from Sialkot"
              role="region"
            >
            <defs>
              {/* Glow filters for amazing neon line effect */}
              <filter id="corridorGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="particleGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Radial gradient for Sialkot Radar Beacon */}
              <radialGradient id="sialkotSonar" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--color-tungsten-400)" stopOpacity="0.9" />
                <stop offset="60%" stopColor="var(--color-tungsten-400)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--color-tungsten-400)" stopOpacity="0" />
              </radialGradient>

              {/* High-energy linear gradient from Sialkot Tungsten Gold to Target Petrol Cyan */}
              <linearGradient id="flightArcGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d2a93a" stopOpacity="0.95" />
                <stop offset="25%" stopColor="#12798a" stopOpacity="0.9" />
                <stop offset="70%" stopColor="#3597a6" stopOpacity="1" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
              </linearGradient>

              {/* Selected Corridor Energy Surge Gradient */}
              <linearGradient id="activeFlightArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d2a93a" stopOpacity="1" />
                <stop offset="30%" stopColor="#3597a6" stopOpacity="1" />
                <stop offset="85%" stopColor="#38bdf8" stopOpacity="1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>

              {/* Grid pattern */}
              <pattern id="radarGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.03)"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>

            {/* Background Grid */}
            <rect width="800" height="404" fill="url(#radarGrid)" />

            {/* Calibration Lines: Equator & Meridians */}
            <line
              x1="0"
              y1="202"
              x2="800"
              y2="202"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeDasharray="4 4"
            />
            <line
              x1="400"
              y1="0"
              x2="400"
              y2="404"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeDasharray="4 4"
            />

            {/* Flight Arcs from Sialkot to Destinations — Sequentially Connected One-by-One */}
            {EXPORT_DESTINATIONS.map((dest, idx) => {
              const isSelected = activeHubId === dest.id;
              const pathD = `M ${SIALKOT_ORIGIN.x} ${SIALKOT_ORIGIN.y} Q ${dest.arcControlX} ${dest.arcControlY} ${dest.x} ${dest.y}`;
              const staggerDelay = shouldAnimate ? 0.3 + idx * 1.3 : 0;
              const drawDuration = shouldAnimate ? 1.15 : 0;

              return (
                <g key={dest.id} className="pointer-events-none">
                  {/* Subtle Background Calibrated Arc Track */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? "rgba(0, 168, 150, 0.35)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={isSelected ? "2" : "1"}
                    strokeDasharray={isSelected ? "none" : "3 3"}
                  />

                  {/* Ambient Neon Glow Line (Amazing Line Layer 1) */}
                  <m.path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? "#3597a6" : "#12798a"}
                    strokeWidth={isSelected ? "5.5" : "3.5"}
                    strokeLinecap="round"
                    filter="url(#corridorGlow)"
                    initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : false}
                    animate={{
                      pathLength: 1,
                      opacity: isSelected ? 0.85 : 0.3,
                    }}
                    transition={{
                      duration: drawDuration,
                      delay: staggerDelay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />

                  {/* Crisp High-Energy Laser Corridor Beam (Amazing Line Layer 2) */}
                  <m.path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? "url(#activeFlightArc)" : "url(#flightArcGlow)"}
                    strokeWidth={isSelected ? "2.5" : "1.75"}
                    strokeLinecap="round"
                    initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : false}
                    animate={{
                      pathLength: 1,
                      opacity: isSelected ? 1 : 0.85,
                    }}
                    transition={{
                      duration: drawDuration,
                      delay: staggerDelay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />

                  {/* Energetic Flying Comet Photon shooting from Sialkot along the arc */}
                  {!prefersReducedMotion && (
                    <g>
                      <circle r="3.5" fill="#38bdf8" filter="url(#particleGlow)" opacity="0.9">
                        <animateMotion
                          path={pathD}
                          dur="2.8s"
                          begin={`${staggerDelay}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                      <circle r="1.75" fill="#ffffff">
                        <animateMotion
                          path={pathD}
                          dur="2.8s"
                          begin={`${staggerDelay}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    </g>
                  )}

                  {/* Active Cargo Node in Flight */}
                  {isSelected && (
                    <circle
                      cx={(SIALKOT_ORIGIN.x + dest.x) / 2}
                      cy={(SIALKOT_ORIGIN.y + dest.y) / 2 - 15}
                      r="3"
                      fill="var(--color-tungsten-400)"
                      className="animate-pulse"
                    />
                  )}
                </g>
              );
            })}

            {/* Sialkot Origin Beacon (32.49° N, 74.52° E) */}
            <g transform={`translate(${SIALKOT_ORIGIN.x}, ${SIALKOT_ORIGIN.y})`} className="pointer-events-none">
              {/* Radar Sonar Rings */}
              {!prefersReducedMotion && (
                <>
                  <circle
                    r="12"
                    fill="none"
                    stroke="var(--color-tungsten-400)"
                    strokeWidth="1"
                    opacity="0.4"
                    className="animate-ping pointer-events-none"
                  />
                  <circle
                    r="20"
                    fill="none"
                    stroke="var(--color-tungsten-400)"
                    strokeWidth="0.5"
                    opacity="0.2"
                    className="pointer-events-none"
                  />
                </>
              )}
              {/* Central Origin Dot */}
              <circle
                r="4.5"
                fill="var(--color-tungsten-400)"
                stroke="#0A1214"
                strokeWidth="1.5"
              />
              {/* Origin Label Pill */}
              <g transform="translate(10, -10)">
                <rect
                  x="0"
                  y="0"
                  width="104"
                  height="18"
                  rx="2"
                  fill="rgba(10, 18, 20, 0.9)"
                  stroke="var(--color-tungsten-700)"
                  strokeWidth="0.75"
                />
                <text
                  x="6"
                  y="12"
                  fill="var(--color-tungsten-400)"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  SIALKOT HQ (FORGE)
                </text>
              </g>
            </g>

            {/* Destination Hub Nodes */}
            {EXPORT_DESTINATIONS.map((dest) => {
              const isSelected = activeHubId === dest.id;

              return (
                <g
                  key={dest.id}
                  transform={`translate(${dest.x}, ${dest.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={() => setHoveredHubId(dest.id)}
                  onMouseLeave={() => setHoveredHubId(null)}
                  onClick={() => handleSelect(dest.id)}
                  data-testid={`map-node-${dest.id}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${dest.city} ${dest.code} Hub: ${dest.leadTime}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(dest.id);
                    }
                  }}
                >
                  {/* Invisible Hitbox covering dot and badge to prevent edge gaps */}
                  <circle
                    r="22"
                    fill="transparent"
                    className="cursor-pointer"
                  />

                  {/* Outer Pulse when active */}
                  {isSelected && !prefersReducedMotion && (
                    <circle
                      r="10"
                      fill="none"
                      stroke="var(--color-petrol-400)"
                      strokeWidth="1.5"
                      className="animate-ping pointer-events-none"
                      opacity="0.6"
                    />
                  )}

                  {/* Node Dot */}
                  <circle
                    r={isSelected ? "5.5" : "4"}
                    fill={isSelected ? "var(--color-petrol-400)" : "#1B2A2F"}
                    stroke={isSelected ? "#FFFFFF" : "var(--color-petrol-600)"}
                    strokeWidth="1.5"
                    className="transition-all duration-200 pointer-events-none"
                  />

                  {/* Airport Code Badge */}
                  <g transform="translate(-16, -18)" className="pointer-events-none">
                    <rect
                      x="0"
                      y="0"
                      width="32"
                      height="14"
                      rx="2"
                      fill={isSelected ? "var(--color-petrol-600)" : "rgba(10, 18, 20, 0.85)"}
                      stroke={isSelected ? "var(--color-petrol-400)" : "rgba(255, 255, 255, 0.15)"}
                      strokeWidth="0.75"
                    />
                    <text
                      x="16"
                      y="10"
                      textAnchor="middle"
                      fill={isSelected ? "#FFFFFF" : "var(--color-steel-300)"}
                      fontSize="8"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {dest.code}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

          {/* Interactive Magnifier Loupe Lens Reticle */}
          {isLoupeActive && cursorPos && (
            <div
              className="pointer-events-none absolute z-40 w-32 h-32 rounded-full border-2 border-[var(--color-petrol-400)] shadow-[0_0_25px_rgba(53,151,166,0.55)] overflow-hidden bg-[var(--color-ink-950)]/95 backdrop-blur-md -translate-x-1/2 -translate-y-1/2"
              style={{ left: cursorPos.x, top: cursorPos.y }}
            >
              {/* Target Crosshair */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-full h-[1px] bg-[var(--color-petrol-400)]/40 absolute" />
                <div className="h-full w-[1px] bg-[var(--color-petrol-400)]/40 absolute" />
                <div className="w-8 h-8 rounded-full border border-[var(--color-tungsten-400)]/50 absolute" />
              </div>
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 font-mono text-[7px] text-[var(--color-tungsten-400)] bg-[var(--color-ink-950)] px-1 rounded border border-[var(--color-ink-800)] z-10 font-bold tracking-wider">
                MAGNIFIER 2.5X
              </div>
              {/* Magnified Map Layer */}
              <div
                className="absolute w-[800px] h-[380px] origin-top-left pointer-events-none"
                style={{
                  transform: `translate(${-cursorPos.x * 2.2 + 64}px, ${-cursorPos.y * 2.2 + 64}px) scale(2.2)`,
                }}
              >
                {dottedDataUri && (
                  <img
                    src={dottedDataUri}
                    width={800}
                    height={380}
                    className="w-full h-full object-contain opacity-95"
                    alt=""
                  />
                )}
              </div>
            </div>
          )}

          {/* Floating Interactive Map Controls HUD (Top Right INSIDE map viewport) */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5 bg-[var(--color-ink-950)]/90 backdrop-blur-md px-2 py-1 rounded border border-[var(--color-ink-800)] text-xs font-mono shadow-xl pointer-events-auto"
          >
            <span className="text-[10px] text-[var(--color-steel-400)] mr-1 hidden sm:inline">
              {zoom > 1 ? `${Math.round(zoom * 100)}%` : "100%"}
            </span>

            {/* Zoom In */}
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 2.5}
              data-testid="zoom-in"
              aria-label="Zoom in on world map"
              className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
              title="Zoom In (+)"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            {/* Zoom Out */}
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              data-testid="zoom-out"
              aria-label="Zoom out on world map"
              className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            {/* Magnifier Loupe Lens Toggle */}
            <button
              type="button"
              onClick={() => setIsLoupeActive((prev) => !prev)}
              data-testid="magnifier-toggle"
              aria-label={isLoupeActive ? "Disable Magnifier Lens" : "Enable Magnifier Lens"}
              className={`p-1 rounded cursor-pointer transition-colors ${
                isLoupeActive
                  ? "text-[var(--color-tungsten-400)] bg-[var(--color-ink-800)] ring-1 ring-[var(--color-tungsten-400)]"
                  : "text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)]"
              }`}
              title={isLoupeActive ? "Disable Magnifier Loupe" : "Enable Magnifier Loupe (Lens)"}
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            {/* Reset View */}
            {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
              <button
                type="button"
                onClick={handleReset}
                data-testid="zoom-reset"
                aria-label="Reset world map view"
                className="p-1 rounded text-[var(--color-tungsten-400)] hover:text-white hover:bg-[var(--color-ink-800)] cursor-pointer transition-colors"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Toggle Full Map Expanded View */}
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              data-testid="map-expand"
              aria-label={isExpanded ? "Collapse map height" : "Expand full world map"}
              className="p-1 rounded text-[var(--color-petrol-400)] hover:text-white hover:bg-[var(--color-ink-800)] cursor-pointer transition-colors ml-0.5"
              title={isExpanded ? "Exit Fullscreen (Esc)" : "Full Map View"}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Interactive Drag Hint (Bottom Left inside map) */}
          {zoom > 1 && (
            <div className="absolute bottom-2 left-2 z-20 pointer-events-none text-[9px] font-mono text-[var(--color-steel-400)] bg-[var(--color-ink-950)]/80 px-1.5 py-0.5 rounded border border-[var(--color-ink-800)]">
              Pan: Drag with cursor · Zoom: Scroll wheel
            </div>
          )}
        </div>

        {/* Full-Screen Immersive Modal Map Explorer */}
        {isExpanded && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full World Map Inspection View"
            className="fixed inset-0 z-50 bg-[var(--color-ink-950,#0a1214)]/95 backdrop-blur-2xl flex flex-col p-4 sm:p-6 lg:p-8 animate-in fade-in duration-200"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--color-ink-800)] pb-3 mb-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-tungsten-400)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-tungsten-400)]" />
                </span>
                <div>
                  <span className="font-mono text-xs sm:text-sm font-bold text-white tracking-wider uppercase block">
                    GLOBAL SUPPLY CORRIDORS & LOGISTICS — FULL MAP VIEW
                  </span>
                  <span className="text-[11px] font-mono text-[var(--color-steel-400)]">
                    Sialkot Master Forge Origin (32.49° N, 74.52° E) · 4 Bonded Corridors Active
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Close full world map view"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] border border-[var(--color-ink-700)] hover:border-[var(--color-petrol-500)] text-xs font-mono text-white transition-colors cursor-pointer shadow-xl"
                  title="Close Full Map View (Esc)"
                >
                  <X className="w-4 h-4 text-[var(--color-petrol-400)]" />
                  <span>Close Full Map (Esc)</span>
                </button>
              </div>
            </div>

            {/* Modal Map Viewport */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
              className="flex-1 w-full relative flex items-center justify-center overflow-hidden rounded-sm border border-[var(--color-ink-800)] bg-[var(--color-ink-950)] select-none cursor-grab active:cursor-grabbing"
            >
              <div
                className="absolute inset-0 w-full h-full flex items-center justify-center origin-center will-change-transform"
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {dottedDataUri && (
                  <img
                    src={dottedDataUri}
                    width={800}
                    height={380}
                    className="absolute inset-0 w-full h-full object-contain opacity-85 [mask-image:linear-gradient(to_bottom,transparent,white_6%,white_94%,transparent)] pointer-events-none select-none"
                    alt="dotted world map"
                    draggable={false}
                  />
                )}

                <svg
                  viewBox="0 0 800 380"
                  className="w-full h-full object-contain relative z-10"
                  preserveAspectRatio="xMidYMid meet"
                  aria-label="Interactive world export map showing flight corridors from Sialkot"
                  role="img"
                >
                  <defs>
                    <filter id="corridorGlowModal" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <filter id="particleGlowModal" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <linearGradient id="flightArcGlowModal" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#d2a93a" stopOpacity="0.95" />
                      <stop offset="25%" stopColor="#12798a" stopOpacity="0.9" />
                      <stop offset="70%" stopColor="#3597a6" stopOpacity="1" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
                    </linearGradient>
                  </defs>

                  {/* Flight Arcs in Modal */}
                  {EXPORT_DESTINATIONS.map((dest, idx) => {
                    const isSelected = activeHubId === dest.id;
                    const pathD = `M ${SIALKOT_ORIGIN.x} ${SIALKOT_ORIGIN.y} Q ${dest.arcControlX} ${dest.arcControlY} ${dest.x} ${dest.y}`;
                    return (
                      <g key={`modal-flight-${dest.id}`}>
                        <path d={pathD} fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" strokeDasharray="3 3" />
                        <path d={pathD} fill="none" stroke="var(--color-petrol-500)" strokeWidth={isSelected ? "4.5" : "2.5"} strokeLinecap="round" filter="url(#corridorGlowModal)" opacity={isSelected ? 0.9 : 0.4} />
                        <path d={pathD} fill="none" stroke="url(#flightArcGlowModal)" strokeWidth={isSelected ? "2.5" : "1.5"} strokeLinecap="round" opacity={isSelected ? 1 : 0.75} />
                        <circle r="3.5" fill="#38bdf8" filter="url(#particleGlowModal)" opacity="0.9">
                          <animateMotion path={pathD} dur="3s" begin={`${idx * 0.7}s`} repeatCount="indefinite" />
                        </circle>
                        <circle r="1.75" fill="#ffffff">
                          <animateMotion path={pathD} dur="3s" begin={`${idx * 0.7}s`} repeatCount="indefinite" />
                        </circle>
                      </g>
                    );
                  })}

                  {/* Sialkot Origin Beacon */}
                  <g>
                    <circle cx={SIALKOT_ORIGIN.x} cy={SIALKOT_ORIGIN.y} r="3" fill="var(--color-tungsten-400)" />
                    <circle cx={SIALKOT_ORIGIN.x} cy={SIALKOT_ORIGIN.y} r="3" fill="var(--color-tungsten-400)" opacity="0.6">
                      <animate attributeName="r" from="3" to="10" dur="1.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                    <text x={SIALKOT_ORIGIN.x + 8} y={SIALKOT_ORIGIN.y + 3} fill="var(--color-tungsten-400)" fontSize="9" fontFamily="monospace" fontWeight="bold">
                      SIALKOT HQ
                    </text>
                  </g>

                  {/* Destination Nodes */}
                  {EXPORT_DESTINATIONS.map((dest) => {
                    const isSelected = activeHubId === dest.id;
                    return (
                      <g
                        key={`modal-node-${dest.id}`}
                        onClick={() => handleSelect(dest.id)}
                        className="cursor-pointer"
                      >
                        <circle cx={dest.x} cy={dest.y} r={isSelected ? "4" : "2.5"} fill={isSelected ? "var(--color-petrol-300)" : "var(--color-steel-400)"} />
                        <circle cx={dest.x} cy={dest.y} r="3" fill="var(--color-petrol-400)" opacity={isSelected ? "0.8" : "0.3"}>
                          <animate attributeName="r" from="3" to={isSelected ? "11" : "7"} dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" from="0.8" to="0" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                        <rect x={dest.x - 14} y={dest.y - 18} width="28" height="13" rx="2" fill="var(--color-ink-950)" stroke={isSelected ? "var(--color-petrol-400)" : "var(--color-ink-800)"} strokeWidth="1" />
                        <text x={dest.x} y={dest.y - 9} textAnchor="middle" fill={isSelected ? "#FFFFFF" : "var(--color-steel-300)"} fontSize="8" fontFamily="monospace" fontWeight="bold">
                          {dest.code}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Fullscreen Floating Controls */}
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-[var(--color-ink-950)]/90 backdrop-blur-md px-2.5 py-1.5 rounded border border-[var(--color-ink-800)] text-xs font-mono shadow-2xl pointer-events-auto"
              >
                <span className="text-[10px] text-[var(--color-steel-400)] mr-1">
                  {zoom > 1 ? `${Math.round(zoom * 100)}%` : "100%"}
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= 2.5}
                  className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= 1}
                  className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="p-1 rounded text-[var(--color-tungsten-400)] hover:text-white hover:bg-[var(--color-ink-800)] cursor-pointer"
                    title="Reset View"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="absolute bottom-3 left-3 z-30 pointer-events-none text-[10px] font-mono text-[var(--color-steel-400)] bg-[var(--color-ink-950)]/90 px-2 py-1 rounded border border-[var(--color-ink-800)]">
                Pan: Drag with cursor · Zoom: Scroll wheel / double click
              </div>
            </div>

            {/* Modal Corridor Cards Footer */}
            <div className="mt-3 pt-2.5 border-t border-[var(--color-ink-800)] shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
              {EXPORT_DESTINATIONS.map((corridor) => (
                <button
                  key={`modal-corridor-${corridor.id}`}
                  type="button"
                  onClick={() => handleSelect(corridor.id)}
                  className={`p-2 rounded text-left transition-colors cursor-pointer border ${
                    activeHubId === corridor.id
                      ? "bg-[var(--color-ink-800)] border-[var(--color-petrol-500)] text-white"
                      : "bg-[var(--color-ink-900)] border-[var(--color-ink-800)] text-[var(--color-steel-400)] hover:text-white"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-white mb-0.5">
                    <span>{corridor.city}</span>
                    <span className="text-[10px] text-[var(--color-petrol-400)]">{corridor.code}</span>
                  </div>
                  <div className="text-[10px] truncate">{corridor.region}</div>
                  <div className="text-[10px] text-[var(--color-tungsten-400)] mt-0.5">{corridor.leadTime}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Active Corridor Inspection Strip */}
        <div className="mt-2.5 pt-2 border-t border-[var(--color-ink-800)]/80">
          <AnimatePresence mode="wait">
            {activeHub ? (
              <m.div
                key={activeHub.id}
                initial={shouldAnimate ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldAnimate ? { opacity: 0, y: -4 } : undefined}
                transition={{ duration: shouldAnimate ? 0.15 : 0 }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-[var(--color-ink-900)] p-2 sm:p-2.5 rounded-sm border border-[var(--color-petrol-800)] text-xs font-mono"
              >
                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    DESTINATION CORRIDOR
                  </span>
                  <span className="font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)] shrink-0" />
                    <span>{activeHub.hub}</span>
                  </span>
                  <span className="text-[10px] text-[var(--color-steel-400)] block mt-0.5">
                    {activeHub.inboundPort}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    TRANSIT AIR CARGO TIME
                  </span>
                  <span className="font-bold text-[var(--color-petrol-400)] flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeHub.leadTime}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    CUSTOMS & MEDICAL STANDARD
                  </span>
                  <span className="font-bold text-[var(--color-tungsten-400)] flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeHub.spec}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    FLIGHT ROUTING FREQUENCY
                  </span>
                  <span className="font-bold text-[var(--color-steel-200)] flex items-center gap-1.5 mt-0.5">
                    <Plane className="w-3.5 h-3.5 text-[var(--color-steel-400)] shrink-0" />
                    <span>{activeHub.frequency}</span>
                  </span>
                </div>
              </m.div>
            ) : (
              <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)] p-2">
                <span>Hover or tap any destination airport node (LHR, FRA, JFK, DXB) to inspect transit routing.</span>
                <span className="text-[var(--color-tungsten-400)] font-semibold">DIRECT BONDED EXPORT</span>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LazyMotionRoot>
  );
}
