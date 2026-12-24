'use client';

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { FINE_POINTER_QUERY, MOBILE_QUERY, REDUCED_MOTION_QUERY } from './tokens';

/** useLayoutEffect on the client, no-op warning-free on the server. */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  };
}

function useMediaQuery(query: string, serverValue: boolean): boolean {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** True when the user asked the OS to reduce motion. Server assumes reduced (safest). */
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY, true);
export const useIsMobile = () => useMediaQuery(MOBILE_QUERY, false);
/** Mouse/trackpad users — gate hover-only effects (magnetic, tilt) on this. */
export const useFinePointer = () => useMediaQuery(FINE_POINTER_QUERY, false);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
export const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

/* ------------------------------------------------------------------------
   Intro coordination. The intro overlay is pure CSS and timed by an inline
   <head> script (see IntroLoader). Components that want to choreograph with
   it call `whenIntroReveals()`.
   ------------------------------------------------------------------------ */

export type IntroPhase = 'playing' | 'revealing' | 'done';

export function getIntroPhase(): IntroPhase {
  if (typeof document === 'undefined') return 'done';
  const v = document.documentElement.dataset.intro;
  return v === 'playing' || v === 'revealing' ? v : 'done';
}

/** Resolves when the page is uncovered (immediately if the intro is not running). */
export function whenIntroReveals(): Promise<void> {
  if (getIntroPhase() !== 'playing') return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener('ampl:intro-reveal', () => resolve(), { once: true });
    // Safety net — never wait longer than the intro itself.
    window.setTimeout(resolve, 2000);
  });
}

/** True until mounted on the client (handy to avoid hydration mismatch). */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
