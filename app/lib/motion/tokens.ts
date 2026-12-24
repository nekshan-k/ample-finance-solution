/**
 * Motion tokens — mirror of the CSS custom properties in app/styles/tokens.css.
 * Use these from GSAP / Motion so JS and CSS animations share one vocabulary.
 */

/** Cubic-bezier control points (Motion `ease` arrays). */
export const EASE = {
  outExpo: [0.16, 1, 0.3, 1],
  outQuart: [0.25, 1, 0.5, 1],
  inOut: [0.65, 0, 0.35, 1],
  inOutSoft: [0.45, 0, 0.15, 1],
  spring: [0.34, 1.56, 0.64, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** GSAP built-in equivalents (no CustomEase plugin needed). */
export const GSAP_EASE = {
  outExpo: 'expo.out',
  outQuart: 'quart.out',
  inOut: 'power2.inOut',
  spring: 'back.out(1.6)',
} as const;

/** Seconds. */
export const DURATION = {
  instant: 0.12,
  fast: 0.2,
  base: 0.4,
  slow: 0.6,
  slower: 0.9,
  slowest: 1.2,
} as const;

/** Seconds between staggered children. */
export const STAGGER = {
  tight: 0.04,
  base: 0.06,
  loose: 0.08,
} as const;

/** Travel distances in px for entrances. */
export const DISTANCE = {
  sm: 16,
  md: 32,
  lg: 64,
} as const;

/** Mobile: shorter durations and half the travel. */
export const MOBILE_SCALE = { duration: 0.7, distance: 0.5 } as const;

export const MOBILE_QUERY = '(max-width: 767px)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
