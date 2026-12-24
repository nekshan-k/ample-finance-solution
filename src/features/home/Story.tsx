"use client";

import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { hasRealGpu, mayRender3D } from "./scene/canRender3D";
import { clamp, SCENES, stageAt } from "./scene/timeline";

const StoryCanvas = dynamic(() => import("./scene/StoryCanvas"), { ssr: false });

export function Story({ chapters, names, posters }: { chapters: ReactNode[]; names: string[]; posters: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  /** Scroll position at which each chapter reaches the reading area. */
  const anchors = useRef<number[]>([]);
  const [load3d, setLoad3d] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [paused, setPaused] = useState(false);
  const [covered, setCovered] = useState(false);

  // The page scrolls normally. Scroll position becomes one progress value, 0..1, and
  // the DOM is written only when the scene changes.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const visual = section.querySelector<HTMLElement>(".story-visual")!;
    const items = [...section.querySelectorAll<HTMLElement>(".story-chapter")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const a = anchors.current;
      const y = window.scrollY;
      let i = 0;
      while (i < a.length - 2 && y >= a[i + 1]) i++;
      progress.current = clamp((i + clamp((y - a[i]) / Math.max(1, a[i + 1] - a[i]))) / (SCENES - 1));
      const scene = String(Math.round(stageAt(progress.current)));
      if (section.dataset.scene !== scene) section.dataset.scene = scene;
    };
    const measure = () => {
      const header = parseFloat(getComputedStyle(visual).top) || 0;
      // Side by side, chapters are read below the header; stacked, below the visual too.
      const stacked = visual.offsetWidth > section.offsetWidth * 0.9;
      const readingTop = header + (stacked ? visual.offsetHeight : 0);
      anchors.current = items.map((c) => Math.max(0, c.getBoundingClientRect().top + window.scrollY - readingTop));
      update();
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    const visibility = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    visibility.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Stop rendering behind a menu or dialog, so taps there stay quick.
  useEffect(() => {
    if (!load3d) return;
    const check = () => setCovered(Boolean(document.querySelector("dialog[open]")));
    const observer = new MutationObserver(check);
    observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  }, [load3d]);

  // Fetch the 3D code only after the page has loaded and gone idle, or on first interaction.
  useEffect(() => {
    if (!mayRender3D()) return;
    let timer = 0;
    let idle = 0;
    let queued = false;
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    const load = () => hasRealGpu() && setLoad3d(true);
    // Never work inside the input handler itself.
    const start = () => {
      if (queued) return;
      queued = true;
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(load, { timeout: 2000 });
      else timer = window.setTimeout(load, 200);
    };
    const schedule = () => {
      events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
      timer = window.setTimeout(start, 2500);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      events.forEach((e) => window.removeEventListener(e, start));
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  const ready = useCallback(() => root.current?.setAttribute("data-3d", "ready"), []);

  const keepPoster = useCallback(() => {
    root.current?.removeAttribute("data-3d");
    setLoad3d(false);
  }, []);

  const toggleMotion = () => {
    document.documentElement.dataset.motion = paused ? "on" : "off";
    setPaused(!paused);
  };

  return (
    <section ref={root} className="story" data-scene="0" aria-label="Follow one rupee">
      <div className="story-visual">
        {posters}
        {load3d && (
          <div className="story-canvas" aria-hidden="true">
            <StoryCanvas progress={progress} active={onScreen && !covered} paused={paused} onReady={ready} onTooSlow={keepPoster} />
          </div>
        )}
        <ol className="story-dots">
          {names.map((name, i) => (
            <li key={name}>
              <button type="button" data-dot={i} aria-label={`Go to ${name}`} onClick={() => window.scrollTo({ top: anchors.current[i] })}>
                <span aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={toggleMotion}
          aria-pressed={paused}
          aria-label="Pause motion"
          className="absolute bottom-2 right-3 grid h-11 w-11 place-items-center rounded-full border bg-surface/80 text-muted hover:text-text motion-reduce:hidden"
        >
          {paused ? <Play aria-hidden="true" className="h-4 w-4" /> : <Pause aria-hidden="true" className="h-4 w-4" />}
        </button>
      </div>
      <div className="story-chapters">
        {chapters.map((chapter, i) => (
          <article key={names[i]} className="story-chapter">
            {chapter}
          </article>
        ))}
      </div>
    </section>
  );
}
