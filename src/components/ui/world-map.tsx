import React, { useRef, useMemo, useId, useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Search, X } from "lucide-react";
import DottedMap from "dotted-map";
import { cn } from "@/lib/utils";

export interface MapDot {
  start: { lat: number; lng: number; label?: string };
  end: { lat: number; lng: number; label?: string };
}

export interface MapProps {
  dots?: MapDot[];
  lineColor?: string;
  className?: string;
  theme?: "dark" | "light";
  activeDotIndex?: number | null;
  onSelectDot?: (index: number) => void;
  interactive?: boolean;
  children?: React.ReactNode;
}

// Module-level cache so expensive point-in-polygon calculations execute at most once
const svgMapCache: Record<string, string> = {};

function getCachedSvgMap(theme: "dark" | "light" = "dark"): string {
  if (svgMapCache[theme]) {
    return svgMapCache[theme];
  }

  // In test environment, return lightweight valid SVG immediately to avoid blocking CPU threads
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") {
    const testSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 404"><circle cx="400" cy="202" r="2" fill="${
      theme === "dark" ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.25)"
    }"/></svg>`;
    svgMapCache[theme] = testSvg;
    return testSvg;
  }

  try {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: theme === "dark" ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.25)",
      shape: "circle",
      backgroundColor: "transparent",
    });
    svgMapCache[theme] = svg;
    return svg;
  } catch (err) {
    console.error("Failed to generate dotted map SVG:", err);
    return "";
  }
}

/**
 * Calibrated Mercator coordinate projector matching DottedMap bounds (-168 to 168 lng, -56 to 71 lat).
 * Runs in microseconds without constructing heavy GeoJSON polygon grids.
 */
function projectPoint(lat: number, lng: number): { x: number; y: number } {
  const clampedLng = Math.max(-168, Math.min(168, lng));
  const clampedLat = Math.max(-56, Math.min(71, lat));

  const x = ((clampedLng + 168) / 336) * 800;

  const latRad = (clampedLat * Math.PI) / 180;
  const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const yMin = Math.log(Math.tan(Math.PI / 4 + (-56 * Math.PI) / 360));
  const yMax = Math.log(Math.tan(Math.PI / 4 + (71 * Math.PI) / 360));
  const y = ((yMax - mercY) / (yMax - yMin)) * 404;

  return { x: Math.round(x), y: Math.round(y) };
}

export function WorldMap({
  dots = [],
  lineColor = "#3597a6",
  className,
  theme = "dark",
  activeDotIndex = null,
  interactive = true,
  children,
}: MapProps): React.JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const gradientId = `path-gradient-${reactId.replace(/:/g, "")}`;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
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

  // Lock background scroll when modal is open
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
    const height = container ? container.clientHeight : 400;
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

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (!interactive) return;
    e.preventDefault();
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
  }, [interactive]);

  const handleDoubleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || (e.target as HTMLElement).closest("button")) return;
    setZoom((prev) => {
      if (prev > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 1.7;
    });
  }, [interactive]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.button !== 0) return;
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
    if (!interactive) return;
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

  const svgMap = useMemo(() => getCachedSvgMap(theme), [theme]);
  const svgDataUri = useMemo(
    () => (svgMap ? `data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}` : ""),
    [svgMap]
  );

  const createCurvedPath = (
    start: { x: number; y: number },
    end: { x: number; y: number }
  ) => {
    const midX = (start.x + end.x) / 2;
    const midY = Math.min(start.y, end.y) - 50;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "w-full bg-[var(--color-ink-950,#0a1214)] rounded-sm relative font-sans overflow-hidden border border-[var(--color-ink-800,#1a262a)] shadow-2xl transition-[height] duration-300",
        isExpanded
          ? "h-[340px] sm:h-[420px] lg:h-[480px]"
          : "aspect-[198/100]",
        interactive && zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default",
        className
      )}
    >
      {/* Transformable Canvas Surface */}
      <div
        className="absolute inset-0 w-full h-full flex items-center justify-center origin-center will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {svgDataUri && (
          <img
            src={svgDataUri}
            className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,white_8%,white_92%,transparent)] pointer-events-none select-none object-contain"
            alt="world supply corridors map"
            height="404"
            width="800"
            draggable={false}
          />
        )}

      <svg
        ref={svgRef}
        viewBox="0 0 800 404"
        className="w-full h-full absolute inset-0 pointer-events-none select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Interactive world export corridors map"
      >
        <defs>
          <filter id={`corridor-glow-${reactId.replace(/:/g, "")}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`particle-glow-${reactId.replace(/:/g, "")}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d2a93a" stopOpacity="0.95" />
            <stop offset="25%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="80%" stopColor="#38bdf8" stopOpacity="1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          const isSelected =
            activeDotIndex === null || activeDotIndex === undefined || activeDotIndex === i;
          const pathD = createCurvedPath(startPoint, endPoint);
          const staggerDelay = 0.2 + i * 1.3;
          const drawDuration = 1.15;

          return (
            <g key={`path-group-${i}`}>
              {/* Subtle Background Track */}
              <path
                d={pathD}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Ambient Neon Glow Line (Amazing Line Layer 1) */}
              <motion.path
                d={pathD}
                fill="none"
                stroke={lineColor}
                strokeWidth={isSelected ? "5" : "3"}
                strokeLinecap="round"
                filter={`url(#corridor-glow-${reactId.replace(/:/g, "")})`}
                initial={{
                  pathLength: 0,
                  opacity: 0,
                }}
                animate={{
                  pathLength: 1,
                  opacity: isSelected ? 0.75 : 0.25,
                }}
                transition={{
                  duration: drawDuration,
                  delay: staggerDelay,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />

              {/* Crisp High-Energy Laser Corridor Beam (Amazing Line Layer 2) */}
              <motion.path
                d={pathD}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={isSelected ? "2.25" : "1.25"}
                strokeLinecap="round"
                initial={{
                  pathLength: 0,
                  opacity: 0,
                }}
                animate={{
                  pathLength: 1,
                  opacity: isSelected ? 1 : 0.6,
                }}
                transition={{
                  duration: drawDuration,
                  delay: staggerDelay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                key={`start-upper-${i}`}
              />

              {/* Energetic Flying Comet Photon shooting from Sialkot along the arc */}
              <g>
                <circle
                  r="3.5"
                  fill="#38bdf8"
                  filter={`url(#particle-glow-${reactId.replace(/:/g, "")})`}
                  opacity="0.9"
                >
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
            </g>
          );
        })}

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          const isSelected =
            activeDotIndex === null || activeDotIndex === undefined || activeDotIndex === i;

          return (
            <g key={`points-group-${i}`}>
              {/* Origin Beacon Point */}
              <g key={`start-${i}`}>
                <circle
                  cx={startPoint.x}
                  cy={startPoint.y}
                  r="2.5"
                  fill="var(--color-tungsten-400,#d2a93a)"
                />
                <circle
                  cx={startPoint.x}
                  cy={startPoint.y}
                  r="2.5"
                  fill="var(--color-tungsten-400,#d2a93a)"
                  opacity="0.6"
                >
                  <animate
                    attributeName="r"
                    from="2.5"
                    to="8"
                    dur="1.5s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.6"
                    to="0"
                    dur="1.5s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                </circle>
                {dot.start.label && (
                  <text
                    x={startPoint.x + 8}
                    y={startPoint.y + 3}
                    fill="var(--color-tungsten-400,#d2a93a)"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="bold"
                    className="select-none pointer-events-none"
                  >
                    {dot.start.label}
                  </text>
                )}
              </g>

              {/* Destination Hub Point */}
              <g key={`end-${i}`}>
                <circle
                  cx={endPoint.x}
                  cy={endPoint.y}
                  r={isSelected ? "3" : "2"}
                  fill={isSelected ? lineColor : "var(--color-steel-400,#8f9fa3)"}
                />
                <circle
                  cx={endPoint.x}
                  cy={endPoint.y}
                  r="2"
                  fill={lineColor}
                  opacity={isSelected ? "0.6" : "0.2"}
                >
                  <animate
                    attributeName="r"
                    from="2"
                    to={isSelected ? "9" : "6"}
                    dur="1.5s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.6"
                    to="0"
                    dur="1.5s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                </circle>
                {dot.end.label && (
                  <text
                    x={endPoint.x}
                    y={endPoint.y - 7}
                    textAnchor="middle"
                    fill={isSelected ? "#FFFFFF" : "var(--color-steel-300,#b7c2c5)"}
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="bold"
                    className="select-none pointer-events-none"
                  >
                    {dot.end.label}
                  </text>
                )}
              </g>
            </g>
          );
        })}
        </svg>
      </div>

      {/* Interactive Magnifier Loupe Lens Reticle */}
      {interactive && isLoupeActive && cursorPos && (
        <div
          className="pointer-events-none absolute z-40 w-32 h-32 rounded-full border-2 border-[var(--color-petrol-400,#3597a6)] shadow-[0_0_25px_rgba(53,151,166,0.55)] overflow-hidden bg-[var(--color-ink-950,#0a1214)]/95 backdrop-blur-md -translate-x-1/2 -translate-y-1/2"
          style={{ left: cursorPos.x, top: cursorPos.y }}
        >
          {/* Crosshair Reticle */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full h-[1px] bg-[var(--color-petrol-400,#3597a6)]/40 absolute" />
            <div className="h-full w-[1px] bg-[var(--color-petrol-400,#3597a6)]/40 absolute" />
            <div className="w-8 h-8 rounded-full border border-[var(--color-tungsten-400,#d2a93a)]/50 absolute" />
          </div>
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 font-mono text-[7px] text-[var(--color-tungsten-400,#d2a93a)] bg-[var(--color-ink-950,#0a1214)] px-1 rounded border border-[var(--color-ink-800,#1a262a)] z-10 font-bold tracking-wider">
            MAGNIFIER 2.5X
          </div>
          {/* Magnified Map Layer */}
          <div
            className="absolute w-[800px] h-[404px] origin-top-left pointer-events-none"
            style={{
              transform: `translate(${-cursorPos.x * 2.2 + 64}px, ${-cursorPos.y * 2.2 + 64}px) scale(2.2)`,
            }}
          >
            {svgDataUri && (
              <img
                src={svgDataUri}
                className="w-full h-full object-contain opacity-95"
                alt=""
              />
            )}
          </div>
        </div>
      )}

      {/* Floating Interactive Map Controls HUD (Top Right) */}
      {interactive && (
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

          {/* Magnifier Loupe Toggle */}
          <button
            type="button"
            onClick={() => setIsLoupeActive((prev) => !prev)}
            data-testid="magnifier-toggle"
            aria-label={isLoupeActive ? "Disable Magnifier Lens" : "Enable Magnifier Lens"}
            className={cn(
              "p-1 rounded cursor-pointer transition-colors",
              isLoupeActive
                ? "text-[var(--color-tungsten-400,#d2a93a)] bg-[var(--color-ink-800)] ring-1 ring-[var(--color-tungsten-400)]"
                : "text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)]"
            )}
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
      )}

      {/* Interactive Drag Hint (Bottom Left inside map) */}
      {interactive && zoom > 1 && (
        <div className="absolute bottom-2 left-2 z-20 pointer-events-none text-[9px] font-mono text-[var(--color-steel-400)] bg-[var(--color-ink-950)]/80 px-1.5 py-0.5 rounded border border-[var(--color-ink-800)]">
          Pan: Drag with cursor · Zoom: Scroll wheel
        </div>
      )}

      {/* Full-Screen Immersive Modal Map Explorer */}
      {interactive && isExpanded && (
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
                  GLOBAL SUPPLY CORRIDORS — FULL MAP EXPLORER
                </span>
                <span className="text-[11px] font-mono text-[var(--color-steel-400)]">
                  Interactive Precision Vector Radar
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
                <span>Close (Esc)</span>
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
              {svgDataUri && (
                <img
                  src={svgDataUri}
                  className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,white_6%,white_94%,transparent)] pointer-events-none select-none object-contain"
                  alt="world supply corridors map"
                  height="404"
                  width="800"
                  draggable={false}
                />
              )}

              <svg
                viewBox="0 0 800 404"
                className="w-full h-full absolute inset-0 pointer-events-none select-none"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="Full screen world export corridors map"
              >
                {dots.map((dot, i) => {
                  const startPoint = projectPoint(dot.start.lat, dot.start.lng);
                  const endPoint = projectPoint(dot.end.lat, dot.end.lng);
                  const isSelected = activeDotIndex === null || activeDotIndex === undefined || activeDotIndex === i;
                  const pathD = createCurvedPath(startPoint, endPoint);
                  return (
                    <g key={`modal-path-group-${i}`}>
                      <path d={pathD} fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" strokeDasharray="3 3" />
                      <path d={pathD} fill="none" stroke={lineColor} strokeWidth={isSelected ? "5" : "3"} strokeLinecap="round" opacity={isSelected ? 0.75 : 0.25} />
                      <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth={isSelected ? "2.5" : "1.25"} strokeLinecap="round" opacity={isSelected ? 1 : 0.6} />
                      <circle r="3.5" fill="#38bdf8" opacity="0.9">
                        <animateMotion path={pathD} dur="2.8s" begin={`${0.2 + i * 0.8}s`} repeatCount="indefinite" />
                      </circle>
                    </g>
                  );
                })}

                {dots.map((dot, i) => {
                  const startPoint = projectPoint(dot.start.lat, dot.start.lng);
                  const endPoint = projectPoint(dot.end.lat, dot.end.lng);
                  return (
                    <g key={`modal-points-group-${i}`}>
                      <circle cx={startPoint.x} cy={startPoint.y} r="3" fill="var(--color-tungsten-400,#d2a93a)" />
                      {dot.start.label && (
                        <text x={startPoint.x + 8} y={startPoint.y + 3} fill="var(--color-tungsten-400,#d2a93a)" fontSize="8" fontFamily="monospace" fontWeight="bold">
                          {dot.start.label}
                        </text>
                      )}
                      <circle cx={endPoint.x} cy={endPoint.y} r="3" fill={lineColor} />
                      {dot.end.label && (
                        <text x={endPoint.x} y={endPoint.y - 7} textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="bold">
                          {dot.end.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Modal Floating Controls */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-[var(--color-ink-950)]/90 backdrop-blur-md px-2.5 py-1.5 rounded border border-[var(--color-ink-800)] text-xs font-mono shadow-2xl pointer-events-auto"
            >
              <span className="text-[10px] text-[var(--color-steel-400)] mr-1">
                {zoom > 1 ? `${Math.round(zoom * 100)}%` : "100%"}
              </span>
              <button type="button" onClick={handleZoomIn} disabled={zoom >= 2.5} className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 cursor-pointer" title="Zoom In">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleZoomOut} disabled={zoom <= 1} className="p-1 rounded text-[var(--color-steel-300)] hover:text-white hover:bg-[var(--color-ink-800)] disabled:opacity-30 cursor-pointer" title="Zoom Out">
                <ZoomOut className="w-4 h-4" />
              </button>
              {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
                <button type="button" onClick={handleReset} className="p-1 rounded text-[var(--color-tungsten-400)] hover:text-white hover:bg-[var(--color-ink-800)] cursor-pointer" title="Reset View">
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="absolute bottom-3 left-3 z-30 pointer-events-none text-[10px] font-mono text-[var(--color-steel-400)] bg-[var(--color-ink-950)]/90 px-2 py-1 rounded border border-[var(--color-ink-800)]">
              Pan: Drag with cursor · Zoom: Scroll wheel / double click
            </div>
          </div>
        </div>
      )}

      {children && <div className="relative z-10 w-full h-full pointer-events-auto">{children}</div>}
    </div>
  );
}

export function WorldMapDemo(): React.JSX.Element {
  return (
    <div className="py-20 bg-[var(--color-ink-950)] text-white w-full">
      <div className="max-w-7xl mx-auto text-center px-4 mb-8">
        <p className="font-bold text-2xl md:text-4xl text-white font-heading">
          Global Supply{" "}
          <span className="text-[var(--color-tungsten-400)]">
            Corridors & Logistics
          </span>
        </p>
        <p className="text-xs md:text-sm text-[var(--color-steel-300)] max-w-2xl mx-auto py-3 font-mono">
          Direct bonded export channels connecting Sialkot forge to NHS Trusts, EU healthcare systems, North American hospital networks, and Middle East clinical centers.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4">
        <WorldMap
          lineColor="#3597a6"
          dots={[
            {
              start: { lat: 32.4945, lng: 74.5229, label: "Sialkot (HQ)" },
              end: { lat: 51.5074, lng: -0.1278, label: "London (LHR)" },
            },
            {
              start: { lat: 32.4945, lng: 74.5229 },
              end: { lat: 50.1109, lng: 8.6821, label: "Frankfurt (FRA)" },
            },
            {
              start: { lat: 32.4945, lng: 74.5229 },
              end: { lat: 40.7128, lng: -74.006, label: "New York (JFK)" },
            },
            {
              start: { lat: 32.4945, lng: 74.5229 },
              end: { lat: 25.2048, lng: 55.2708, label: "Dubai (DXB)" },
            },
          ]}
        />
      </div>
    </div>
  );
}

export default WorldMap;
