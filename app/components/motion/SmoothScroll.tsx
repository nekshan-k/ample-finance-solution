'use client';

import { useEffect, useRef } from 'react';
import 'lenis/dist/lenis.css';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { loadGsap } from '@/app/lib/motion/gsap';
import { markSoftNavigation } from '@/app/lib/motion/entrance';
import { FINE_POINTER_QUERY, MOBILE_QUERY, REDUCED_MOTION_QUERY } from '@/app/lib/motion/tokens';

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

/**
 * Lenis smooth scrolling — desktop with a fine pointer only (never on touch, never with reduced
 * motion). Driven by GSAP's ticker so ScrollTrigger stays perfectly in sync. Loaded on idle.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const firstPath = useRef(true);

  useEffect(() => {
    const ok =
      window.matchMedia(FINE_POINTER_QUERY).matches &&
      !window.matchMedia(MOBILE_QUERY).matches &&
      !window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (!ok) return;

    let cancelled = false;
    let teardown = () => {};

    const start = () =>
      Promise.all([import('lenis'), loadGsap()]).then(([{ default: LenisCtor }, { gsap, ScrollTrigger }]) => {
        if (cancelled) return;
        const lenis = new LenisCtor({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: -88 }, autoRaf: false });
        lenisInstance = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        teardown = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          lenisInstance = null;
        };
      });

    const hasIdle = typeof window.requestIdleCallback === 'function';
    const id = hasIdle ? window.requestIdleCallback(() => void start()) : window.setTimeout(() => void start(), 200);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      teardown();
    };
  }, []);

  // New route → start at the top, and re-measure triggers once the new page has laid out.
  useEffect(() => {
    if (firstPath.current) firstPath.current = false;
    else markSoftNavigation();
    lenisInstance?.scrollTo(0, { immediate: true, force: true });
    const t = window.setTimeout(() => {
      loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    }, 120);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}
