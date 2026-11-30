export type CubicBezier = [number, number, number, number];

/** Primary editorial ease-out for reveals, entrances, and settles */
export const EASE_OUT: CubicBezier = [0.22, 1, 0.36, 1];

/** Crisp UI ease-out for buttons, icons, and compact overlays */
export const EASE_UI: CubicBezier = [0.23, 1, 0.32, 1];

/** iOS-style drawer curve for accordions and exits */
export const EASE_DRAWER: CubicBezier = [0.32, 0.72, 0, 1];

/** Shared springs */
export const SPRING_TAB = {
  type: "spring" as const,
  duration: 0.24,
  bounce: 0,
};

export const SPRING_GLIDE = {
  type: "spring" as const,
  duration: 0.22,
  bounce: 0,
};

export const SPRING_MODAL = {
  type: "spring" as const,
  stiffness: 360,
  damping: 28,
  mass: 0.85,
};

/** Unified scroll-reveal viewport thresholds */
export const VIEWPORT_SECTION = {
  once: true as const,
  amount: 0.25 as const,
};

export const VIEWPORT_SHORT = {
  once: true as const,
  amount: "some" as const,
};
