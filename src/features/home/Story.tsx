"use client";

import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { canRender3D } from "./scene/canRender3D";
import { clamp, progressOf, stageAt } from "./scene/timeline";

const StoryCanvas = dynamic(() => import("./scene/StoryCanvas"), { ssr: false });

export function Story({ panels, posters }: { panels: ReactNode[]; posters: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [load3d, setLoad3d] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [paused, setPaused] = useState(false);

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
      if (section.dataset.scene !== scene) section.dataset.scene = scene;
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

  // Fetch the 3D code only after the page has loaded and gone idle.
  useEffect(() => {
    if (!canRender3D()) return;
    let timer = 0;
    let idle = 0;
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    const start = () => setLoad3d(true);
    const schedule = () => {
      events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(start, { timeout: 2000 });
        else start();
      }, 2500);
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
              <StoryCanvas progress={progress} active={onScreen} paused={paused} onReady={ready} />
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
