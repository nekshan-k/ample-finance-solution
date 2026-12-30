/** The story has six scenes. Everything in the world is a function of the stage, 0..5. */
export const BEATS = 6;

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
