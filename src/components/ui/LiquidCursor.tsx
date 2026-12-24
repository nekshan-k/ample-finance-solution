"use client";

import { useEffect, useRef } from "react";

/** Side of the small square the drop is drawn in, and how many beads make it up. */
const BOX = 200;
const DROPS = 5;
const HEAD = 11;
/** Native cursors stay where precision matters. */
const NATIVE = "input, textarea, select, iframe, dialog, [contenteditable]";
const PRESSABLE = "a, button, summary, label, [role='button']";

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/* Beads merge into one surface; its height gives the normals that light it like water on glass. */
const FRAGMENT = `
precision highp float;
uniform vec3 uDrops[${DROPS}];
uniform float uDpr, uClear;

float surface(vec2 p) {
  float d = 1e4;
  for (int i = 0; i < ${DROPS}; i++) {
    float c = length(p - uDrops[i].xy) - uDrops[i].z;
    float h = clamp(0.5 + 0.5 * (c - d) / 7.0, 0.0, 1.0);
    d = mix(c, d, h) - 7.0 * h * (1.0 - h);
  }
  return d;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, ${BOX}.0 * uDpr - gl_FragCoord.y) / uDpr - ${BOX / 2}.0;
  float d = surface(p);
  float aa = 1.0 / uDpr;
  float R = uDrops[0].z;

  // a soft shadow, cast down and to the right
  float shade = surface(p - vec2(2.5, 4.5));
  float shadow = (1.0 - smoothstep(-4.0, 7.0, shade)) * smoothstep(-aa, aa, d) * 0.3;
  vec4 col = vec4(vec3(0.0, 0.07, 0.08) * shadow, shadow);

  if (d < aa) {
    vec2 slope = vec2(surface(p + vec2(0.7, 0.0)) - surface(p - vec2(0.7, 0.0)), surface(p + vec2(0.0, 0.7)) - surface(p - vec2(0.0, 0.7)));
    slope = slope / max(length(slope), 1e-4);
    float out_ = clamp(1.0 + d / R, 0.0, 0.985);
    vec3 n = normalize(vec3(slope * out_, sqrt(1.0 - out_ * out_)));

    // darker at the curved edge, clear in the middle
    float edge = pow(1.0 - n.z, 1.6);
    float a = (0.08 + edge * 0.62) * (1.0 - uClear * 0.55);
    vec3 c = mix(vec3(0.62, 0.9, 0.9), vec3(0.02, 0.2, 0.22), smoothstep(0.1, 0.8, edge)) * a;
    // light gathered on the far side of the drop
    float caustic = pow(max(dot(n.xy, normalize(vec2(0.55, 0.8))), 0.0), 2.0) * (1.0 - uClear * 0.6);
    c += vec3(1.0, 0.9, 0.66) * caustic * 0.75;
    a = max(a, caustic * 0.75);
    // the window reflected near the top, and a small second glint
    float shine = pow(max(dot(n, normalize(vec3(-0.45, -0.62, 0.64))), 0.0), 42.0) + pow(max(dot(n, normalize(vec3(0.3, 0.5, 0.8))), 0.0), 90.0) * 0.5;
    c += vec3(shine);
    a = max(a, clamp(shine, 0.0, 1.0));
    // a fine bright rim keeps it visible on dark backgrounds
    float rim = smoothstep(2.0, 0.6, abs(d + 1.2)) * 0.45;
    c = c * (1.0 - rim) + vec3(0.93, 0.95, 0.9) * rim;
    a = a + rim * (1.0 - a);
    col = mix(col, vec4(min(c, vec3(1.0)), a), 1.0 - smoothstep(-aa, aa, d));
  }
  gl_FragColor = col;
}`;

/**
 * A drop of water for a cursor: it stretches and trails as it moves, and swells into a clear lens over
 * anything pressable. Mouse only, and off for reduced motion or forced colours.
 */
export function LiquidCursor() {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = holder.current!;
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)").matches) return;

    const html = document.documentElement;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = `width:${BOX}px;height:${BOX}px;display:block`;
    let gl: WebGLRenderingContext | null = null;
    let uniforms: { drops: WebGLUniformLocation | null; dpr: WebGLUniformLocation | null; clear: WebGLUniformLocation | null };
    const dpr = Math.min(window.devicePixelRatio, 2);
    const points = Array.from({ length: DROPS }, () => ({ x: 0, y: 0 }));
    const data = new Float32Array(DROPS * 3);
    const target = { x: 0, y: 0 };
    let shown = false;
    let hover = false;
    let down = false;
    let head = HEAD;
    let alpha = 0;
    let frame = 0;
    let last = 0;
    let failed = false;

    /* Set up on the first mouse movement, so it costs nothing before that. */
    const start = () => {
      canvas.width = canvas.height = Math.round(BOX * dpr);
      gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
      if (!gl) return false;
      const program = gl.createProgram()!;
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      uniforms = {
        drops: gl.getUniformLocation(program, "uDrops"),
        dpr: gl.getUniformLocation(program, "uDpr"),
        clear: gl.getUniformLocation(program, "uClear"),
      };
      canvas.addEventListener("webglcontextlost", stop);
      parent.appendChild(canvas);
      return true;
    };
    /* Back to the ordinary arrow. */
    const stop = () => {
      failed = true;
      cancelAnimationFrame(frame);
      html.classList.remove("liquid-cursor");
      canvas.remove();
    };

    const tick = (now: number) => {
      frame = 0;
      if (!gl) return;
      const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 0.05);
      last = now;
      const ease = 1 - Math.exp(-15 * dt);
      const goal = hover ? 27 : down ? 8 : HEAD;
      head += (goal - head) * ease;
      alpha += ((shown ? 1 : 0) - alpha) * ease;
      let settled = Math.abs(goal - head) < 0.1 && Math.abs((shown ? 1 : 0) - alpha) < 0.01;

      // the drop sits on the pointer; only what trails behind it lags
      points[0].x = target.x;
      points[0].y = target.y;
      data.set([0, 0, head]);
      for (let i = 1; i < DROPS; i++) {
        const k = 1 - Math.exp(-(34 - i * 4.5) * dt);
        const p = points[i];
        p.x += (points[i - 1].x - p.x) * k;
        p.y += (points[i - 1].y - p.y) * k;
        // never let the tail leave the square it is drawn in
        const reach = Math.hypot(p.x - target.x, p.y - target.y);
        const max = BOX / 2 - 22;
        if (reach > max) {
          p.x = target.x + ((p.x - target.x) * max) / reach;
          p.y = target.y + ((p.y - target.y) * max) / reach;
        }
        const size = hover ? 0 : HEAD * (0.82 - i * 0.15) * Math.min(1, Math.hypot(p.x - target.x, p.y - target.y) / 14);
        data.set([p.x - target.x, p.y - target.y, size], i * 3);
        if (Math.abs(p.x - target.x) + Math.abs(p.y - target.y) > 0.4) settled = false;
      }

      parent.style.transform = `translate3d(${target.x - BOX / 2}px, ${target.y - BOX / 2}px, 0)`;
      parent.style.opacity = alpha.toFixed(2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3fv(uniforms.drops, data);
      gl.uniform1f(uniforms.dpr, dpr);
      gl.uniform1f(uniforms.clear, Math.max(0, Math.min(1, (head - HEAD) / 16)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (settled) last = 0;
      else wake();
    };
    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || failed) return;
      const at = e.target as Element;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!gl) {
        if (!start()) return stop();
        for (const p of points) Object.assign(p, target);
        html.classList.add("liquid-cursor");
      }
      shown = !at.closest(NATIVE);
      hover = Boolean(at.closest(PRESSABLE));
      wake();
    };
    const press = (e: PointerEvent) => {
      down = e.type === "pointerdown" && e.pointerType === "mouse";
      wake();
    };
    const leave = () => {
      shown = false;
      wake();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", press, { passive: true });
    html.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", press);
      html.removeEventListener("pointerleave", leave);
      html.classList.remove("liquid-cursor");
      canvas.removeEventListener("webglcontextlost", stop);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={holder} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0" />;
}
