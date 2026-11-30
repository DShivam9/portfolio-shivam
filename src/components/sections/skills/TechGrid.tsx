"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { TECH_STACK, type TechCategory } from "@/constants/techStack";
import { TechLogo } from "@/components/sections/skills/TechIcons";
import { EASE_OUT } from "@/lib/motion";

export interface TechGridProps {
  category: TechCategory;
  pinnedId: string | null;
  autoId: string | null;
  connectedSet: ReadonlySet<string> | null;
  revealed: boolean;
  onInspect: (id: string | null) => void;
  onTogglePin: (id: string) => void;
}

// Memoized so aggressive hovering causes 0 grid re-renders; all tile hover/press runs in pure GPU CSS
export const TechGrid = memo(function TechGrid({
  category,
  pinnedId,
  autoId,
  connectedSet,
  revealed,
  onInspect,
  onTogglePin,
}: TechGridProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      onMouseLeave={() => onInspect(null)}
      className="grid grid-cols-3 gap-px border-b border-border bg-border sm:grid-cols-6 lg:grid-cols-9"
    >
      {TECH_STACK.map((item, idx) => {
        const waveDelay = 0.16 + ((idx % 9) + Math.floor(idx / 9)) * 0.048;
        const isPinned = pinnedId === item.id;
        const isAuto = !pinnedId && autoId === item.id;
        const isConnected = connectedSet ? connectedSet.has(item.id) : false;
        const matchesCategory =
          category === "all"
            ? true
            : category === "learning"
              ? Boolean(item.learning)
              : item.category === category;

        const isFilteredOut = !matchesCategory;
        const isMatchedFilter =
          category !== "all" && matchesCategory && !pinnedId;
        const isDimmed = pinnedId
          ? !isPinned && !isConnected
          : isFilteredOut;

        return (
          <button
            key={item.id}
            type="button"
            disabled={isFilteredOut}
            tabIndex={isFilteredOut ? -1 : 0}
            data-pinned={isPinned ? "true" : undefined}
            data-auto={isAuto ? "true" : undefined}
            data-connected={isConnected ? "true" : undefined}
            data-matched={isMatchedFilter ? "true" : undefined}
            aria-pressed={isPinned}
            onMouseEnter={() => {
              if (!isFilteredOut) onInspect(item.id);
            }}
            onFocus={() => {
              if (!isFilteredOut) onInspect(item.id);
            }}
            onBlur={() => onInspect(null)}
            onClick={() => {
              if (!isFilteredOut) onTogglePin(item.id);
            }}
            className={`tech-tile group relative flex aspect-square flex-col items-center justify-center bg-bg px-2 text-center focus:outline-none focus-visible:z-10 ${
              isFilteredOut
                ? "pointer-events-none cursor-default"
                : "cursor-pointer"
            }`}
          >
            {/* Recessed hover/pinned card — smooth 1:1 notched SVG for learning tiles */}
            {item.learning ? (
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="tech-tile-bg pointer-events-none absolute inset-1.5 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)] overflow-visible"
              >
                <path
                  d="M8 0H44Q50 0 50 6V10Q50 16 56 16H94Q100 16 100 22V92Q100 100 92 100H8Q0 100 0 92V8Q0 0 8 0Z"
                  fill="var(--surface)"
                  stroke={isPinned ? "var(--border-strong)" : "none"}
                  strokeWidth={isPinned ? 1 : 0}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : (
              <span
                aria-hidden="true"
                className={`tech-tile-bg pointer-events-none absolute inset-1.5 rounded-lg ${
                  isPinned
                    ? "border border-border-strong bg-surface"
                    : "bg-surface"
                }`}
              />
            )}

            {item.learning && (
              <span
                className={`pointer-events-none absolute right-2 top-1.5 z-20 font-mono text-[10px] font-medium leading-none tracking-tight transition-[opacity,color] duration-150 ${
                  isDimmed
                    ? "opacity-25 text-text-secondary"
                    : isPinned || isAuto
                      ? "text-text opacity-100"
                      : "text-text-secondary opacity-100 group-hover:text-text"
                }`}
              >
                learning
              </span>
            )}

            <span
              className={`tech-tile-body relative z-10 flex h-full w-full flex-col items-center justify-center ${
                isDimmed ? "opacity-15" : "opacity-100"
              }`}
            >
              <motion.span
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 12, scale: 0.9 }
                }
                animate={
                  revealed || shouldReduceMotion
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 12, scale: 0.9 }
                }
                transition={{
                  duration: 0.58,
                  delay: waveDelay,
                  ease: EASE_OUT,
                }}
                className="flex h-full w-full flex-col items-center justify-center"
              >
                <span className="tech-tile-icon flex h-8 w-8 items-center justify-center">
                  <TechLogo id={item.id} name={item.name} />
                </span>

                {/* Letter-by-letter vertical slot-reveal on hover/pin/auto — matches EditorialText */}
                <span className="pointer-events-none absolute inset-x-1.5 bottom-3 flex justify-center overflow-hidden font-mono text-[11px] leading-[1.3] text-text">
                  <span className="sr-only">{item.name}</span>
                  <span aria-hidden="true" className="inline-flex">
                    {Array.from(item.name).map((char, charIdx) => (
                      <span
                        key={`${charIdx}-${char}`}
                        style={{
                          transitionDelay: `${charIdx * (item.name.length > 10 ? 14 : 22)}ms`,
                        }}
                        className="inline-block translate-y-[125%] opacity-0 transition-[transform,opacity] duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-data-[auto=true]:translate-y-0 group-data-[auto=true]:opacity-100 group-data-[pinned=true]:translate-y-0 group-data-[pinned=true]:opacity-100 motion-reduce:transition-none"
                      >
                        {char === " " ? "\u00A0" : char}
                      </span>
                    ))}
                  </span>
                </span>
              </motion.span>
            </span>
          </button>
        );
      })}
    </div>
  );
});
