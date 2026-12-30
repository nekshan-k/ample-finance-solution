"use client";

import { useEffect, useRef, type ReactNode } from "react";

const BEATS = 6;
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

const SCENE_IMAGES = [
  "/story/scene-global.jpg",
  "/story/scene-india.jpg",
  "/story/scene-loans.jpg",
  "/story/scene-investments.jpg",
  "/story/scene-insurance.jpg",
  "/story/scene-finale.jpg",
];

// each scene has a unique Ken Burns direction: [panX, panY, zoomStart, zoomEnd]
const SCENE_MOTION: [number, number, number, number][] = [
  [-15, -8, 1.08, 1.18],   // scene 0: slow drift right + down, zoom in
  [10, -5, 1.12, 1.05],    // scene 1: drift left + down, zoom out
  [-8, 10, 1.05, 1.15],    // scene 2: drift right + up, zoom in
  [12, 6, 1.1, 1.02],      // scene 3: drift left + up, zoom out
  [-10, -10, 1.06, 1.14],  // scene 4: drift right + down, zoom in
  [0, -6, 1.15, 1.0],      // scene 5: drift down, zoom out (reveal)
];

export function Story({ beats, names }: { beats: ReactNode[]; names: string[] }) {
  const root = useRef<HTMLElement>(null);
  const anchors = useRef<number[]>([]);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const items = [...section.querySelectorAll<HTMLElement>(".beat")];
    const copies = items.map((b) => b.firstElementChild as HTMLElement);
    const bgs = [...section.querySelectorAll<HTMLElement>(".story-bg")];
    const html = document.documentElement;
    let centres: number[] = [];
    let focus = 0;
    let end = 0;
    let frame = 0;
    let currentBeat = 0;

    // mouse parallax
    let mx = 0, my = 0, tx = 0, ty = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const a = anchors.current;
      if (!a.length) return;
      let i = 0;
      while (i < a.length - 2 && y >= a[i + 1]) i++;
      const frac = clamp((y - a[i]) / Math.max(1, a[i + 1] - a[i]));
      const rawBeat = i + frac;

      // smooth mouse
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      // set beat for CSS stack reveal
      const newBeat = Math.max(0, Math.min(BEATS - 1, frac > 0.5 ? i + 1 : i));
      if (newBeat !== currentBeat) {
        currentBeat = newBeat;
        section.dataset.beat = String(newBeat);
      }
      html.toggleAttribute("data-past-story", y > end);

      // ── SCROLL-DRIVEN KEN BURNS per scene ──
      // Each visible image gets a unique slow pan + zoom driven by overall scroll progress
      bgs.forEach((bg, n) => {
        // how far through this scene's scroll range (0→1)
        const sceneProgress = clamp(rawBeat - n + 0.5);
        const [panX, panY, zoomStart, zoomEnd] = SCENE_MOTION[n];

        // interpolate zoom and pan based on scroll through this scene
        const zoom = zoomStart + (zoomEnd - zoomStart) * sceneProgress;
        const px = panX * sceneProgress;
        const py = panY * sceneProgress;

        // mouse parallax (stronger on active scene)
        const isTop = n === currentBeat;
        const mouseWeight = isTop ? 1 : 0.3;
        const mouseX = mx * -10 * mouseWeight;
        const mouseY = my * -6 * mouseWeight;

        bg.style.transform = `scale(${zoom.toFixed(4)}) translate(${(px + mouseX).toFixed(1)}px, ${(py + mouseY).toFixed(1)}px)`;
      });

      // text visibility
      const height = window.innerHeight;
      const narrow = window.innerWidth < 1024;
      copies.forEach((copy, n) => {
        const offset = (centres[n] - y - focus) / height;
        const reach = narrow && offset < 0 ? 0.04 : 0.14;
        const opacity = n === copies.length - 1 && offset < 0 ? 1 : 1 - clamp((Math.abs(offset) - reach) / (narrow ? 0.18 : 0.22));
        copy.style.opacity = opacity.toFixed(3);
        items[n].toggleAttribute("data-on", opacity > 0.35 || items[n].hasAttribute("data-on"));
      });
    };

    const measure = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      centres = copies.map((c) => c.getBoundingClientRect().top + window.scrollY + c.offsetHeight / 2);
      focus = centres[0] - Math.max(0, top);
      anchors.current = centres.map((c) => c - focus);
      end = top + section.offsetHeight - 80;
      update();
    };

    // continuous RAF for smooth mouse + scroll-driven motion
    let raf = 0;
    const tick = () => { update(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);

    const resize = new ResizeObserver(measure);
    resize.observe(section);
    measure();
    section.setAttribute("data-live", "");
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("pointermove", onPointer);
      html.removeAttribute("data-past-story");
    };
  }, []);

  return (
    <section ref={root} className="story on-world" data-beat="0" aria-label="AMPL Wealth story">
      <div className="story-world">
        <div className="story-bgs" aria-hidden="true">
          {SCENE_IMAGES.map((src, i) => (
            <div key={i} className="story-bg" data-scene={i} style={{ backgroundImage: `url(${src})` }} />
          ))}
        </div>
        <div className="story-particles" aria-hidden="true" />
        <div aria-hidden="true" className="story-scrim" />
        <ol className="story-dots">
          {names.map((name, i) => (
            <li key={name}>
              <button type="button" data-dot={i} aria-label={`Go to ${name}`} onClick={() => window.scrollTo({ top: anchors.current[i] })}>
                <span aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="story-beats">
        {beats.map((beat, i) => (
          <article key={names[i]} className="beat" data-on={i === 0 ? "" : undefined}>
            <div className="beat-copy">{beat}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
