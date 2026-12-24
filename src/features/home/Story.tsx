"use client";

import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { hasRealGpu, mayRender3D } from "./scene/canRender3D";
import { clamp, progressOf, stageAt } from "./scene/timeline";

const StoryCanvas = dynamic(() => import("./scene/StoryCanvas"), { ssr: false });

export function Story({ panels, posters }: { panels: ReactNode[]; posters: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const router = useRouter();
  const [load3d, setLoad3d] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [paused, setPaused] = useState(false);
  const [covered, setCovered] = useState(false);

  // One progress value for the whole story. The DOM is written only when the scene changes.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    let frame = 0;
    let top = 0;
    let distance = 1;
    const measure = () => {
      top = section.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, section.offsetHeight - (section.firstElementChild as HTMLElement).offsetHeight);
      update();
    };
    const update = () => {
      frame = 0;
      progress.current = clamp((window.scrollY - top) / distance);
      const scene = String(Math.round(stageAt(progress.current)));
      if (section.dataset.scene === scene) return;
      section.dataset.scene = scene;
      // Hidden panels do not prefetch on load; each link is warmed as its scene arrives.
      const href = section.querySelector(`[data-panel="${scene}"] a[href^="/"]`)?.getAttribute("href");
      if (href) router.prefetch(href);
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
  }, [router]);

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

  const goTo = useCallback((scene: number) => {
    const section = root.current;
    if (!section || section.dataset.scene === String(scene)) return;
    const distance = section.offsetHeight - (section.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + distance * progressOf(scene) });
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
      <div className="story-stage">
        <div className="story-visual">
          {posters}
          {load3d && (
            <div className="story-canvas" aria-hidden="true">
              <StoryCanvas progress={progress} active={onScreen && !covered} paused={paused} onReady={ready} onTooSlow={keepPoster} />
            </div>
          )}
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
        <div className="story-copy">
          {panels.map((panel, i) => (
            <div key={i} className="story-panel" data-panel={i} onFocus={() => goTo(i)}>
              {panel}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
