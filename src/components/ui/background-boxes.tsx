import React from "react";
import { m } from "motion/react";
import { cn } from "@/lib/utils";

export interface BoxesProps {
  className?: string;
  rows?: number;
  cols?: number;
  colors?: string[];
}

export const BoxesCore = ({
  className,
  rows = 120,
  cols = 90,
  colors: customColors,
  ...rest
}: BoxesProps & React.HTMLAttributes<HTMLDivElement>) => {
  const rowsArray = new Array(rows).fill(1);
  const colsArray = new Array(cols).fill(1);
  const colors = customColors || [
    "#38bdf8", // Sky 400
    "#34d399", // Emerald 400
    "#fbbf24", // Amber 400
    "#f472b6", // Pink 400
    "#a78bfa", // Purple 400
    "#22d3ee", // Cyan 400
    "#818cf8", // Indigo 400
    "#2dd4bf", // Teal 400
    "#3597a6", // Petrol Teal
    "#d2a93a", // Tungsten Gold
    "#f87171", // Rose 400
    "#c084fc", // Violet 400
  ];

  const getRandomColor = () => {
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const gridWidth = rows * 64;
  const gridHeight = cols * 32;

  return (
    <div
      style={{
        width: `${gridWidth}px`,
        height: `${gridHeight}px`,
        transform: `translate(-50%,-50%) skewX(-48deg) skewY(14deg) scale(1.6) rotate(0deg) translateZ(0)`,
        transformOrigin: "center center",
      }}
      className={cn(
        "absolute top-1/2 left-1/2 z-0 flex pointer-events-auto select-none",
        className
      )}
      {...rest}
    >
      {rowsArray.map((_, i) => (
        <m.div
          key={`row` + i}
          className="relative h-8 w-16 border-l border-slate-700/60 shrink-0"
        >
          {colsArray.map((_, j) => (
            <m.div
              whileHover={{
                backgroundColor: `${getRandomColor()}`,
                transition: { duration: 0 },
              }}
              animate={{
                transition: { duration: 2 },
              }}
              key={`col` + j}
              className="relative h-8 w-16 border-t border-r border-slate-700/60 cursor-pointer"
            >
              {j % 2 === 0 && i % 2 === 0 ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="pointer-events-none absolute -top-[14px] -left-[22px] h-6 w-10 stroke-[1px] text-slate-500/70"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v12m6-6H6"
                  />
                </svg>
              ) : null}
            </m.div>
          ))}
        </m.div>
      ))}
    </div>
  );
};

export const Boxes = React.memo(BoxesCore);
