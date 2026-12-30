type Hints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };

/** Cheap checks: the poster stays on reduced motion, data saver, slow networks and weak devices. */
export function mayRender3D(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Hints;
  if (nav.connection?.saveData || /(^|-)(2g|3g)$/.test(nav.connection?.effectiveType ?? "")) return false;
  return (nav.deviceMemory ?? 8) > 2 && (nav.hardwareConcurrency ?? 8) > 4;
}

/** Real WebGL only. Creating a context can take ~100 ms, so call this when idle, never during hydration. */
export function hasRealGpu(): boolean {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // Some software renderers pass the caveat check, so also read the renderer's name.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}
