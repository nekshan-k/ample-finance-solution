'use client';

import { useEffect } from 'react';

/**
 * The single motion engine for the Daylight home. CSS-first and cheap:
 *  - one IntersectionObserver reveals every [data-reveal] (adds .is-in, which
 *    also fires the odometer figures and clip reveals),
 *  - one rAF-throttled scroll handler writes --sun (0→1) on the .dl root so the
 *    gold beam tracks the scroll, and marks the active chapter on the rail.
 * No GSAP, no Lenis. Honors prefers-reduced-motion (reveals still show; the beam
 * simply snaps). Mount once inside the .dl root.
 */
export function Scene() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.dl');
    if (!root) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Reveals ----------------------------------------------------------
    const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add('is-in');
              io?.unobserve(e.target);
            }
          }
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
      );
      revealEls.forEach((el) => io!.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-in'));
    }

    // --- Sun position + active chapter + story scene ---------------------
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    const dots = Array.from(document.querySelectorAll<HTMLElement>('[data-rail-target]'));
    const sceneLayers = Array.from(document.querySelectorAll<HTMLElement>('.dl-scene'));
    // which photographic scene each chapter belongs to
    const sceneOf: Record<string, number> = {
      protect: 0, grow: 1, achieve: 2, prove: 3, process: 3, faq: 4, act: 4,
    };
    let ticking = false;
    let lastActive = '';
    let lastScene = -1;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight || 1;
      const doc = document.documentElement;
      const max = Math.max(1, (doc.scrollHeight || 0) - vh);
      const sun = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty('--sun', sun.toFixed(4));

      // active chapter = the one whose centre is nearest the viewport middle
      let best = '';
      let bestDist = Infinity;
      const mid = vh / 2;
      for (const c of chapters) {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = c.dataset.chapter || '';
        }
      }
      if (best !== lastActive) {
        lastActive = best;
        for (const d of dots) {
          d.setAttribute('data-active', String(d.dataset.railTarget === best));
        }
        const scene = sceneOf[best] ?? 0;
        if (scene !== lastScene) {
          lastScene = scene;
          for (const layer of sceneLayers) {
            // toggle .is-active: fades the scene in and (re)starts its Ken-Burns
            // zoom, so the backdrop visibly moves and changes as you scroll.
            layer.classList.toggle('is-active', Number(layer.dataset.scene) === scene);
          }
        }
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    if (!reduce) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
    } else {
      // still set a representative sun + active state once
      update();
    }

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return null;
}
