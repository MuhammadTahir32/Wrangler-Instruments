import React, { useRef, useMemo, useId } from "react";
import { motion } from "motion/react";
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
  children?: React.ReactNode;
}

// Module-level cache so expensive Turf/Proj4 point-in-polygon checks only execute once
const svgMapCache: Record<string, string> = {};

function getCachedSvgMap(theme: "dark" | "light" = "dark"): string {
  if (svgMapCache[theme]) {
    return svgMapCache[theme];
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

export function WorldMap({
  dots = [],
  lineColor = "#3597a6",
  className,
  theme = "dark",
  activeDotIndex = null,
  children,
}: MapProps): React.JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null);
  const reactId = useId();
  const gradientId = `path-gradient-${reactId.replace(/:/g, "")}`;

  const svgMap = useMemo(() => getCachedSvgMap(theme), [theme]);
  const svgDataUri = useMemo(
    () => (svgMap ? `data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}` : ""),
    [svgMap]
  );

  const projectPoint = (lat: number, lng: number) => {
    const x = (lng + 180) * (800 / 360);
    const y = (90 - lat) * (400 / 180);
    return { x, y };
  };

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
      className={cn(
        "w-full aspect-[2/1] bg-[var(--color-ink-950,#0a1214)] rounded-sm relative font-sans overflow-hidden border border-[var(--color-ink-800,#1a262a)] shadow-2xl",
        className
      )}
    >
      {svgDataUri && (
        <img
          src={svgDataUri}
          className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)] pointer-events-none select-none object-cover"
          alt="world supply corridors map"
          height="495"
          width="1056"
          draggable={false}
        />
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="w-full h-full absolute inset-0 pointer-events-none select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Interactive world export corridors map"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          const isSelected =
            activeDotIndex === null || activeDotIndex === undefined || activeDotIndex === i;

          return (
            <g key={`path-group-${i}`}>
              <motion.path
                d={createCurvedPath(startPoint, endPoint)}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={isSelected ? "1.5" : "0.75"}
                strokeOpacity={isSelected ? 1 : 0.35}
                initial={{
                  pathLength: 0,
                }}
                animate={{
                  pathLength: 1,
                }}
                transition={{
                  duration: 1,
                  delay: 0.3 * i,
                  ease: "easeOut",
                }}
                key={`start-upper-${i}`}
              />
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
