export const SCENES = 5;
/** Share of the way between two chapters spent holding, before and after the eased move. */
const HOLD_START = 0.2;
const HOLD_END = 0.15;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const overshoot = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Scroll progress (0..1) to scene position (0..4): hold, then ease to the next. */
export function stageAt(progress: number) {
  const u = clamp(progress) * (SCENES - 1);
  const i = Math.min(SCENES - 2, Math.floor(u));
  return i + ease(clamp((u - i - HOLD_START) / (1 - HOLD_START - HOLD_END)));
}
