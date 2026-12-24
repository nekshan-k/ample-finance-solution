type Hints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };

/** The poster stays on reduced motion, data saver, slow networks, weak devices or no real WebGL. */
export function canRender3D(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Hints;
  if (nav.connection?.saveData || /(^|-)(2g|3g)$/.test(nav.connection?.effectiveType ?? "")) return false;
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 4) return false;
  // failIfMajorPerformanceCaveat rejects software renderers.
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}
