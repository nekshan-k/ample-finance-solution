"use client";

import { useEffect, useRef } from "react";

const SEGMENTS = 14;
const HEAD = 9;
/** Native cursors stay where precision matters. */
const NATIVE = "input, textarea, select, iframe, dialog, [contenteditable]";
const PRESSABLE = "a, button, summary, label, [role='button']";

/**
 * A drop of liquid for a cursor: a glassy bead with a tail that flows after it and swells into a lens
 * over anything pressable. Mouse only, and off for reduced motion or forced colours.
 */
export function LiquidCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const html = document.documentElement;
    const points = Array.from({ length: SEGMENTS }, () => ({ x: 0, y: 0 }));
    const radii = new Float32Array(SEGMENTS);
    const target = { x: 0, y: 0 };
    let shown = false;
    let seen = false;
    let hover = false;
    let down = false;
    let head = HEAD;
    let alpha = 0;
    let frame = 0;
    let last = 0;
    let dpr = 1;
    let drawn: [number, number, number, number] | null = null;

    /* One outline for the whole drop: beads joined by their tangents, all wound the same way. */
    const silhouette = (shrink: number) => {
      ctx.beginPath();
      for (let i = 0; i < SEGMENTS; i++) {
        const p = points[i];
        const r = Math.max(0, radii[i] - shrink);
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        if (i === 0) continue;
        const q = points[i - 1];
        const s = Math.max(0, radii[i - 1] - shrink);
        const length = Math.hypot(p.x - q.x, p.y - q.y);
        if (length < 0.5) continue;
        const nx = -(p.y - q.y) / length;
        const ny = (p.x - q.x) / length;
        ctx.moveTo(q.x - nx * s, q.y - ny * s);
        ctx.lineTo(p.x - nx * r, p.y - ny * r);
        ctx.lineTo(p.x + nx * r, p.y + ny * r);
        ctx.lineTo(q.x + nx * s, q.y + ny * s);
        ctx.closePath();
      }
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min((now - last) / 1000 || 1 / 60, 0.05);
      last = now;
      const ease = 1 - Math.exp(-16 * dt);
      const goal = hover ? 24 : down ? 6 : HEAD;
      head += (goal - head) * ease;
      alpha += ((shown ? 1 : 0) - alpha) * ease;

      // the bead sits exactly on the pointer; only the tail lags
      points[0].x = target.x;
      points[0].y = target.y;
      radii[0] = head;
      let settled = Math.abs(goal - head) < 0.1 && Math.abs((shown ? 1 : 0) - alpha) < 0.01;
      for (let i = 1; i < SEGMENTS; i++) {
        const k = 1 - Math.exp(-(46 - i * 1.8) * dt);
        points[i].x += (points[i - 1].x - points[i].x) * k;
        points[i].y += (points[i - 1].y - points[i].y) * k;
        radii[i] = HEAD * 1.05 * Math.pow(1 - i / SEGMENTS, 0.6) * (hover ? 0 : 1);
        if (Math.abs(points[i].x - target.x) + Math.abs(points[i].y - target.y) > 0.4) settled = false;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (drawn) ctx.clearRect(...drawn);
      let [left, top, right, bottom] = [target.x, target.y, target.x, target.y];
      for (const p of points) {
        left = Math.min(left, p.x);
        top = Math.min(top, p.y);
        right = Math.max(right, p.x);
        bottom = Math.max(bottom, p.y);
      }
      drawn = [left - 40, top - 40, right - left + 80, bottom - top + 80];

      canvas.style.opacity = alpha.toFixed(2);
      // gold skin with a soft shadow, so it reads on light and dark
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowColor = "rgb(0 30 30 / 0.45)";
      ctx.shadowBlur = 7;
      ctx.fillStyle = "rgb(236 198 117)";
      silhouette(0);
      ctx.fill();
      // hollow it out to glass, leaving the rim
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "destination-out";
      // clearer as it grows, so the words under the lens stay readable
      ctx.fillStyle = `rgb(0 0 0 / ${Math.min(0.93, 0.7 + (head - HEAD) * 0.016)})`;
      silhouette(1.7);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgb(255 255 255 / 0.85)";
      ctx.beginPath();
      ctx.ellipse(target.x - head * 0.34, target.y - head * 0.38, head * 0.26, head * 0.15, -0.7, 0, Math.PI * 2);
      ctx.fill();
      if (head < HEAD + 4) {
        ctx.fillStyle = "rgb(236 198 117)";
        ctx.beginPath();
        ctx.arc(target.x, target.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!settled) wake();
    };
    const wake = () => {
      if (!frame) {
        frame = requestAnimationFrame(tick);
        if (performance.now() - last > 100) last = 0;
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      drawn = null;
      if (seen) wake();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const at = e.target as Element;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        seen = true;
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

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", press, { passive: true });
    html.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", press);
      html.removeEventListener("pointerleave", leave);
      html.classList.remove("liquid-cursor");
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] h-full w-full opacity-0" />;
}
