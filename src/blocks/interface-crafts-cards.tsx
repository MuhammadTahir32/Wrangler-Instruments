import { cn } from "@/lib/utils";
import { AnimatePresence, m } from "motion/react";
import React, { useEffect, useRef, useState } from "react";

export type Card = {
  title: string;
  stage?: string;
  spec?: string;
  description: string;
  skeleton: React.ReactNode;
  className?: string;
  dataTestId?: string;
  config: {
    y: number;
    rotate: number;
    zIndex: number;
  };
};

export type SpringConfig = {
  type: "spring";
  bounce?: number;
  visualDuration?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
};

export interface CardsProps {
  cards?: Card[];
  spring?: SpringConfig;
  activeScale?: number;
  cardSpacing?: number;
  className?: string;
}

const defaultSpring: SpringConfig = {
  type: "spring",
  visualDuration: 0.6,
  bounce: 0.22,
};

export const DEFAULT_SAMPLE_CARDS: Card[] = [
  {
    title: "Working Knowledge",
    description:
      "You have a basic understanding of the topic and can apply it to simple situations.",
    skeleton: (
      <div className="h-44 w-full rounded-xl bg-gradient-to-r from-orange-600 to-orange-600/40" />
    ),
    className: "bg-orange-500 [&_h3]:text-white",
    config: {
      y: -20,
      rotate: -15,
      zIndex: 2,
    },
  },
  {
    title: "Practical Demonstration",
    description:
      "You can demonstrate the concept in practice with real-world examples.",
    skeleton: (
      <div className="h-44 w-full rounded-xl bg-gradient-to-r from-neutral-300 to-neutral-400/40" />
    ),
    className: "bg-stone-200 [&_p]:text-black",
    config: {
      y: 20,
      rotate: 8,
      zIndex: 3,
    },
  },
  {
    title: "Collaborate with AI",
    description:
      "You can effectively work alongside AI tools to enhance your workflow.",
    skeleton: (
      <div className="h-44 w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-600/40" />
    ),
    className: "bg-blue-500 [&_h3]:text-white",
    config: {
      y: -80,
      rotate: -5,
      zIndex: 4,
    },
  },
  {
    title: "Means & Methods",
    description:
      "You understand the various approaches and techniques available.",
    skeleton: (
      <div className="h-44 w-full rounded-xl bg-gradient-to-r from-purple-600 to-purple-600/40" />
    ),
    className: "bg-purple-500 [&_h3]:text-white",
    config: {
      y: 20,
      rotate: 12,
      zIndex: 5,
    },
  },
  {
    title: "Interface Kit",
    description:
      "You have the tools and components needed to build interfaces.",
    skeleton: (
      <div className="h-44 w-full rounded-xl bg-gradient-to-r from-neutral-950 to-neutral-950/40" />
    ),
    className: "bg-neutral-900 [&_h3]:text-white",
    config: {
      y: 20,
      rotate: -5,
      zIndex: 6,
    },
  },
];

export const Cards = ({
  cards = DEFAULT_SAMPLE_CARDS,
  spring = defaultSpring,
  activeScale = 1.08,
  cardSpacing = 185,
  className,
}: CardsProps = {}) => {
  const [active, setActive] = useState<Card | null>(null);
  const [spacing, setSpacing] = useState(cardSpacing);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardSpring = spring;

  // Click outside to collapse active card
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActive(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Keyboard accessibility: Escape to dismiss active focus
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActive(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Responsive spacing calculation
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () =>
      setSpacing(mq.matches ? cardSpacing : Math.round(cardSpacing * 0.42));
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [cardSpacing]);

  const middle = (cards.length - 1) / 2;

  const isAnyCardActive = () => {
    return Boolean(active?.title);
  };

  const isCurrentActive = (card: Card) => {
    return active?.title === card.title;
  };

  const inactiveCards = cards.filter((c) => c.title !== active?.title);
  const slotMultipliers = [-2, -1, 1, 2];

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-visible py-3 select-none",
        className
      )}
    >
      <m.div
        ref={containerRef}
        onClick={() => setActive(null)}
        className="relative mx-auto flex h-[440px] sm:h-[460px] lg:h-[480px] w-full max-w-6xl items-center justify-center [--height:340px] [--width:245px] sm:[--height:365px] sm:[--width:260px] lg:[--height:390px] lg:[--width:280px]"
      >
        {cards.map((card, index) => {
          const offsetX = (index - middle) * spacing;
          const isActive = isCurrentActive(card);
          const anyActive = isAnyCardActive();

          // Symmetrical dynamic slot positioning so NO card is covered behind the active card:
          let targetX = offsetX;
          let targetRotate = card.config.rotate;
          let targetY = card.config.y;

          if (isActive) {
            targetX = 0;
            targetRotate = 0;
            targetY = -12;
          } else if (anyActive) {
            const inactiveIdx = inactiveCards.findIndex((c) => c.title === card.title);
            const slot = slotMultipliers[inactiveIdx] ?? (inactiveIdx < 2 ? -1 : 1);
            targetX = slot * spacing * 1.08;
            targetRotate = slot * 5;
            targetY = card.config.y + 14;
          }

          return (
            <m.div key={card.title}>
              <m.button
                type="button"
                data-testid={
                  card.dataTestId ||
                  (card.stage
                    ? `oem-step-${card.stage.replace("STAGE ", "").trim()}`
                    : undefined)
                }
                aria-expanded={isActive}
                initial={{
                  x: 0,
                  scale: 0.9,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActive((prev) => (prev?.title === card.title ? null : card));
                }}
                animate={{
                  y: targetY,
                  x: targetX,
                  rotate: targetRotate,
                  scale: isActive ? activeScale : anyActive ? 0.9 : 1,
                  opacity: anyActive && !isActive ? 0.55 : 1,
                  filter: anyActive && !isActive ? "blur(1.5px)" : "blur(0px)",
                }}
                whileHover={{
                  scale: isActive ? activeScale : anyActive ? 0.96 : 1.05,
                  y: isActive ? -12 : anyActive ? targetY - 6 : card.config.y - 12,
                  opacity: 1,
                  filter: "blur(0px)",
                }}
                transition={cardSpring}
                style={{
                  width: `var(--width)`,
                  height: `var(--height)`,
                  marginLeft: `calc(var(--width) / -2)`,
                  marginTop: `calc(var(--height) / -2)`,
                  zIndex: isActive ? 50 : card.config.zIndex,
                  cursor: "pointer",
                }}
                className={cn(
                  "absolute top-1/2 left-1/2 flex cursor-pointer flex-col items-start justify-between overflow-hidden rounded-2xl p-3 md:p-4 text-left transition-colors focus-visible outline-none backdrop-blur-md",
                  isActive
                    ? "ring-2 ring-[var(--color-petrol-400)] shadow-2xl shadow-[rgba(11,98,114,0.4)]"
                    : "hover:ring-1 hover:ring-white/20",
                  card.className
                )}
              >
                {/* Visual Engineering Skeleton Area */}
                <div className="w-full shrink-0">{card.skeleton}</div>

                {/* Card Meta & Typography */}
                <div className="mt-2.5 w-full flex-1 flex flex-col justify-between">
                  <div>
                    {/* Optional Stage & Spec Meta Badges */}
                    {(card.stage || card.spec) && (
                      <div className="flex items-center justify-between gap-1 w-full text-[10px] font-mono mb-1">
                        {card.stage && (
                          <span className="font-bold text-[var(--color-tungsten-400)] bg-[var(--color-ink-950)]/80 px-1.5 py-0.5 rounded border border-[var(--color-ink-700)]">
                            {card.stage}
                          </span>
                        )}
                        {card.spec && (
                          <span className="text-[var(--color-petrol-300)] truncate max-w-[170px] text-[9px]">
                            {card.spec}
                          </span>
                        )}
                      </div>
                    )}

                    <m.h3
                      layoutId={card.title + "title"}
                      className="font-heading font-bold text-sm sm:text-base md:text-lg text-white leading-snug tracking-tight"
                    >
                      {card.title}
                    </m.h3>
                  </div>

                  {/* Expandable Technical Specification Description */}
                  <AnimatePresence mode="popLayout">
                    {isActive ? (
                      <m.div
                        key={card.title + "active-body"}
                        layoutId={card.title + "description"}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={cardSpring}
                        className="mt-2 space-y-2"
                      >
                        <p className="text-xs text-[var(--color-steel-300)] font-light leading-relaxed">
                          {card.description}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] font-mono">
                          <span className="text-[var(--color-tungsten-400)] font-medium">
                            QUALITY AUDIT ✓ VALIDATED
                          </span>
                          <span className="text-[var(--color-steel-400)] text-[9px] hover:text-white">
                            Close ✕
                          </span>
                        </div>
                      </m.div>
                    ) : (
                      <div className="flex items-center justify-between w-full text-[10px] font-mono text-[var(--color-steel-400)] pt-2 border-t border-white/5 mt-2">
                        <span>Inspect Stage</span>
                        <span className="text-[var(--color-tungsten-400)]">→</span>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </m.button>
            </m.div>
          );
        })}
      </m.div>
    </div>
  );
};

export default Cards;
