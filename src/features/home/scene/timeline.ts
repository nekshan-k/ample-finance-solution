export const SCENES = 5;
/** Fraction of each segment spent holding before the eased move to the next scene. */
const HOLD = 0.35;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const overshoot = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Scroll progress (0..1) to scene position (0..4): hold, then ease to the next. */
export function stageAt(progress: number) {
  const u = clamp(progress) * SCENES;
  const i = Math.min(SCENES - 1, Math.floor(u));
  return i === SCENES - 1 ? i : i + ease(clamp((u - i - HOLD) / (1 - HOLD)));
}

export const progressOf = (scene: number) => (scene + 0.15) / SCENES;
