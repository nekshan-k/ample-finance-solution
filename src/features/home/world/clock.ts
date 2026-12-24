/** The story has five beats. Everything in the world is a function of the stage, 0..4. */
export const BEATS = 5;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const overshoot = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
/** How far `s` has got through the window from..to, 0..1. */
export const range = (s: number, from: number, to: number) => clamp((s - from) / (to - from));

/** Scroll progress (0..1) to stage: a brief rest at each beat, then a gently eased move. */
export function stageAt(progress: number) {
  const u = clamp(progress) * (BEATS - 1);
  const i = Math.min(BEATS - 2, Math.floor(u));
  const t = clamp((u - i - 0.04) / 0.92);
  return i + t + (smooth(t) - t) * 0.65;
}

/** Updated once per frame by the rig and read by every part of the world. */
export type Clock = { progress: number; s: number; t: number; dt: number };

/* Island outline and ground height, shared by the island, the water and everything placed on it. */
export const coast = (angle: number) => 6 * (1 + 0.1 * Math.sin(3 * angle + 0.6) + 0.06 * Math.sin(5 * angle + 2));

export function groundAt(x: number, z: number) {
  const q = Math.hypot(x, z) / coast(Math.atan2(z, x));
  const bumps = 0.08 * Math.sin(x * 1.7 + z * 0.9) * Math.cos(z * 1.3 - x * 0.6);
  // a level garden, a gentle beach, then the drop into the sea
  return 0.62 + bumps * (1 - range(q, 0.7, 0.9)) - smooth(range(q, 0.56, 0.9)) * 0.46 - smooth(range(q, 0.9, 1.2)) * 0.7;
}

/** Deterministic random, so the world is the same on every visit. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
