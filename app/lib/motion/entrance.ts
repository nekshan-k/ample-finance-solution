'use client';

import { getIntroPhase } from './hooks';

/**
 * How should an element make its entrance, decided once at mount?
 *  - 'scroll' : below the fold → hide now, animate when scrolled into view
 *  - 'intro'  : visible but still covered by the intro → hide now, animate on reveal
 *  - 'now'    : visible after a client-side navigation → animate immediately
 *  - 'skip'   : already on screen and uncovered → never hide visible content
 *
 * This is what keeps server-rendered content visible (SEO, LCP, no-JS) while still letting
 * everything animate in.
 */
export type EntrancePlan = 'scroll' | 'intro' | 'now' | 'skip';

let softNavigation = false;
/** Called by the route-transition layer after the first client-side navigation. */
export function markSoftNavigation() {
  softNavigation = true;
}

export function planEntrance(el: Element): EntrancePlan {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (rect.top >= vh * 0.92) return 'scroll';
  if (rect.bottom <= 0) return 'skip';
  if (getIntroPhase() === 'playing') return 'intro';
  return softNavigation ? 'now' : 'skip';
}
