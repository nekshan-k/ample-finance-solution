"use client";

import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { hasRealGpu, mayRender3D } from "./world/canRender3D";
import { BEATS, clamp, stageAt } from "./world/clock";

const WorldCanvas = dynamic(() => import("./world/WorldCanvas"), { ssr: false });

/**
 * A full-screen world stays behind the page while the words scroll over it.
 * Scroll position becomes one progress value, 0..1, that everything else follows.
 */
export function Story({ beats, names }: { beats: ReactNode[]; names: string[] }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const anchors = useRef<number[]>([]);
  const [load3d, setLoad3d] = useState(false);
  const [stills, setStills] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [paused, setPaused] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const items = [...section.querySelectorAll<HTMLElement>(".beat")];
    const copies = items.map((b) => b.firstElementChild as HTMLElement);
    const html = document.documentElement;
    let centres: number[] = [];
    let focus = 0;
    let end = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const a = anchors.current;
      let i = 0;
      while (i < a.length - 2 && y >= a[i + 1]) i++;
      progress.current = clamp((i + clamp((y - a[i]) / Math.max(1, a[i + 1] - a[i]))) / (BEATS - 1));
      const beat = String(Math.round(stageAt(progress.current)));
      if (section.dataset.beat !== beat) section.dataset.beat = beat;
      html.toggleAttribute("data-past-story", y > end);

      // words are clearest when level with where the first headline sat
      const height = window.innerHeight;
      const narrow = window.innerWidth < 1024;
      copies.forEach((copy, n) => {
        const offset = (centres[n] - y - focus) / height;
        // on small screens they fade before rising over the world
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
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    const visibility = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    visibility.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();
    section.setAttribute("data-live", "");
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      html.removeAttribute("data-past-story");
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

  // Fetch the 3D code after the page has loaded and gone idle, or on first interaction.
  // Where it will not run, show still pictures of the same world instead.
  useEffect(() => {
    let timer = 0;
    let idle = 0;
    let queued = false;
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    const load = () => (mayRender3D() && hasRealGpu() ? setLoad3d(true) : setStills(true));
    // never work inside the input handler itself
    const start = () => {
      if (queued) return;
      queued = true;
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(load, { timeout: 1500 });
      else timer = window.setTimeout(load, 200);
    };
    const schedule = () => {
      events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
      timer = window.setTimeout(start, 2600); // after the opening animation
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

  const keepStills = useCallback(() => {
    root.current?.removeAttribute("data-3d");
    setLoad3d(false);
    setStills(true);
  }, []);

  const toggleMotion = () => {
    document.documentElement.dataset.motion = paused ? "on" : "off";
    setPaused(!paused);
  };

  return (
    <section ref={root} className="story on-world" data-beat="0" aria-label="Follow one rupee">
      <div className="story-world">
        {/* the opening view is always there; the rest only where the 3D world will not run */}
        {names.map(
          (name, i) =>
            (stills || i === 0) && (
              <picture key={name}>
                <source media="(orientation: portrait)" srcSet={`/story/tall-${i}.webp`} />
                {/* eslint-disable-next-line @next/next/no-img-element -- art-directed by orientation */}
                <img src={`/story/wide-${i}.webp`} alt="" data-still={i} className="story-still" loading={i ? "lazy" : "eager"} decoding="async" />
              </picture>
            ),
        )}
        {load3d && (
          <div className="story-canvas" aria-hidden="true">
            <WorldCanvas progress={progress} active={onScreen && !covered} paused={paused} onReady={ready} onTooSlow={keepStills} />
          </div>
        )}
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
        {load3d && (
          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={paused}
            aria-label="Pause motion"
            className="absolute bottom-4 right-3 grid h-11 w-11 place-items-center rounded-full border bg-bg/50 text-muted hover:text-text"
          >
            {paused ? <Play aria-hidden="true" className="h-4 w-4" /> : <Pause aria-hidden="true" className="h-4 w-4" />}
          </button>
        )}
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
