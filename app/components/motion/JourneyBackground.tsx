'use client';

import { useEffect, useRef } from 'react';
import { REDUCED_MOTION_QUERY } from '@/app/lib/motion/tokens';
import { FRAG, SHOTS, VERT, type Frame, type Shot } from './journeyScene';

/**
 * Site-wide backdrop: scrolling flies the camera into a run of real photographs, each opening out of
 * the last, all graded to the brand colours. Dark and light each have their own set (journeyScene.ts).
 *
 * Sections can pin themselves to a moment with data-chapter="0…1" (see HomeContent); pages without
 * chapters travel evenly from top to footer. Plain WebGL, no library or video file. Photos load as
 * the camera nears them. It idles at 30fps, stops in hidden tabs, lowers its resolution on slow
 * devices and draws still frames for reduced motion. Without WebGL the CSS surfaces (.hero-bg /
 * .band) remain: they only turn transparent once <html data-journey> is set.
 */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => t * t * (3 - 2 * t);

const LEGS = SHOTS.length - 1;
/** Part of each leg spent passing from one photo to the next. */
const PASS: [number, number] = [0.28, 0.76];
/** Sections with text on the left; the others are centred. */
const TEXT_LEFT = [1, 0, 1, 0, 0];

function build(gl: WebGLRenderingContext) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.warn('Journey background disabled:', gl.getShaderInfoLog(sh));
      return null;
    }
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
}

export function JourneyBackground() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // Created here, not in JSX: a lost context can never be revived on the same element.
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:100%;display:block';
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    const prog = gl && build(gl);
    if (!gl || !prog) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const cache: Record<string, WebGLUniformLocation | null> = {};
    const u = (n: string) => (cache[n] ??= gl.getUniformLocation(prog, n));
    gl.uniform1i(u('uA'), 0);
    gl.uniform1i(u('uB'), 1);

    const root = document.documentElement;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const isDark = () => root.classList.contains('dark');
    let disposed = false;

    // Photos, fetched on demand.
    const small = Math.max(window.innerWidth, window.innerHeight * 0.8) * Math.min(window.devicePixelRatio || 1, 1.5) < 1300;
    const photos = new Map<string, WebGLTexture | null>();
    const load = (file: string) => {
      if (photos.has(file)) return;
      photos.set(file, null);
      const img = new Image();
      img.decoding = 'async';
      img.src = `/journey/${file}${small ? '-sm' : ''}.webp`;
      img.decode().then(() => {
        if (disposed) return;
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        photos.set(file, t);
        if (reduced.matches || root.dataset.journey === undefined) still();
      }, () => undefined);
    };
    /** The shot for this theme, or the other theme's while that one loads. */
    const pick = (s: Shot): (Frame & { photo: WebGLTexture }) | null => {
      const [mine, other] = isDark() ? [s.dark, s.light] : [s.light, s.dark];
      load(mine.src);
      for (const f of [mine, other]) {
        const ready = photos.get(f.src);
        if (ready) return { ...f, photo: ready };
      }
      return null;
    };

    /** Scroll positions and the moment of the journey each one shows. */
    let stops: Array<{ y: number; p: number }> = [{ y: 0, p: 0 }, { y: 1, p: 1 }];
    let quality = 1; // drops when frames come in slow: weaker devices trade sharpness for smoothness
    let cost = 0.016;
    const measure = () => {
      const area = el.clientWidth * el.clientHeight || 1;
      const k = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2e6 / area)) * quality;
      const w = Math.max(1, Math.round(el.clientWidth * k));
      const h = Math.max(1, Math.round(el.clientHeight * k));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      const vh = window.innerHeight;
      const footer = document.querySelector('footer')?.offsetHeight ?? 0;
      const end = Math.max(1, root.scrollHeight - vh - footer);
      const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]')).map((m) => {
        const r = m.getBoundingClientRect();
        // A chapter is "reached" when its section is centred (or its top is a third down, if taller).
        const y = r.top + window.scrollY + Math.min(r.height / 2, vh * 0.67) - vh / 2;
        return { y: Math.min(end, Math.max(0, y)), p: Number(m.dataset.chapter) };
      });
      const inner = marks.filter((m) => m.p > 0 && m.p < 1).sort((x, y) => x.y - y.y);
      stops = [{ y: 0, p: 0 }, ...inner, { y: end, p: 1 }];
    };
    const target = () => {
      const y = window.scrollY;
      for (let i = 1; i < stops.length; i++) {
        const s = stops[i - 1], e = stops[i];
        if (y <= e.y) return mix(s.p, e.p, clamp01((y - s.y) / Math.max(1, e.y - s.y)));
      }
      return 1;
    };

    let p = 0;
    let speed = 0;
    let dark = isDark() ? 1 : 0;
    const draw = (time: number) => {
      const at = p * LEGS;
      const i = Math.min(LEGS - 1, Math.floor(at));
      const t = at - i;
      const a = pick(SHOTS[i]);
      const b = t > 0.02 || !a ? pick(SHOTS[i + 1]) : null;
      const from = a ?? b, to = b ?? a;
      if (!from || !to) return false;
      const open = !a ? 1 : b ? ease(clamp01((t - PASS[0]) / (PASS[1] - PASS[0]))) : 0;

      const aspect = canvas.width / canvas.height;
      // Each photo arrives wide and eases to rest at its own section, then the camera gathers pace and
      // goes in as you leave. A slow drift keeps it alive while you read.
      const REST = 0.1;
      const approach = REST / (1 - PASS[0]);
      const travel = (local: number) =>
        Math.max(0, REST + approach * local) + (local > 0 ? 1.7 * local * local : 0) + 0.02 + 0.02 * Math.sin(time * 0.16);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, from.photo);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, to.photo);
      gl.uniform4f(u('uAimA'), ...from.aim, from.ground, travel(t));
      gl.uniform4f(u('uAimB'), ...to.aim, to.ground, travel(t - 1));
      gl.uniform4f(u('uToneA'), from.gamma, from.gold, from.sky ?? 0, 0);
      gl.uniform4f(u('uToneB'), to.gamma, to.gold, to.sky ?? 0, 0);
      gl.uniform1f(u('uAspect'), aspect);
      gl.uniform1f(u('uOpen'), open);
      gl.uniform1f(u('uDark'), dark);
      gl.uniform1f(u('uSpeed'), speed);
      gl.uniform1f(u('uText'), mix(TEXT_LEFT[i], TEXT_LEFT[i + 1], ease(t)));
      gl.uniform1f(u('uPhone'), 1 - clamp01((aspect - 0.8) / 0.5));
      gl.uniform1f(u('uTime'), time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.dataset.journey = '';
      return true;
    };

    let raf = 0;
    let last = 0;
    let clock = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const goal = target();
      const goalDark = isDark() ? 1 : 0;
      const moving = Math.abs(goal - p) > 0.0002 || Math.abs(goalDark - dark) > 0.004;
      if (!moving && now - last < 32) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clock += dt;
      if (moving) {
        cost = mix(cost, dt, 0.08);
        if (cost > 0.028 && quality > 0.4) {
          quality *= 0.75;
          cost = 0.016;
          measure();
        }
      }
      // Frame-rate independent smoothing: the camera glides after the scroll instead of snapping.
      const next = mix(p, goal, 1 - Math.exp(-dt * 3.2));
      speed = mix(speed, Math.min(0.09, (Math.abs(next - p) * LEGS) / Math.max(dt, 0.001) / 14), 1 - Math.exp(-dt * 8));
      p = next;
      dark = mix(dark, goalDark, 1 - Math.exp(-dt * 6));
      draw(clock);
    };
    function still() {
      p = target();
      speed = 0;
      dark = isDark() ? 1 : 0;
      draw(8);
    }

    const start = () => {
      cancelAnimationFrame(raf);
      if (document.hidden) return;
      if (reduced.matches) still();
      else raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      measure();
      if (reduced.matches) still();
    };
    // Reduced motion: no flight, only the matching still once scrolling settles.
    let settle = 0;
    const onScroll = () => {
      if (!reduced.matches) return;
      window.clearTimeout(settle);
      settle = window.setTimeout(still, 200);
    };
    const onLost = () => {
      cancelAnimationFrame(raf);
      delete root.dataset.journey;
    };

    el.appendChild(canvas);
    measure();
    p = target();
    start();

    const sizes = new ResizeObserver(onResize);
    sizes.observe(document.body);
    sizes.observe(el);
    const themes = new MutationObserver(() => reduced.matches && still());
    themes.observe(root, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', start);
    reduced.addEventListener('change', start);
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      disposed = true;
      canvas.removeEventListener('webglcontextlost', onLost);
      onLost();
      window.clearTimeout(settle);
      sizes.disconnect();
      themes.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', start);
      reduced.removeEventListener('change', start);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="journey pointer-events-none fixed inset-0 -z-10" />;
}
