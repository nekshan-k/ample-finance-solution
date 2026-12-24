'use client';

import { useEffect, useRef, type ElementType, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { planEntrance } from '@/app/lib/motion/entrance';
import { isMobileViewport, prefersReducedMotion, whenIntroReveals } from '@/app/lib/motion/hooks';
import { DURATION, GSAP_EASE, MOBILE_SCALE } from '@/app/lib/motion/tokens';

type SplitTextRevealProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  /** Unit that slides up out of its mask. */
  by?: 'words' | 'lines' | 'chars';
  delay?: number;
  stagger?: number;
  start?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'children'>;

/**
 * Masked staggered text reveal (GSAP SplitText). The server-rendered text stays intact and
 * visible; splitting happens client-side only when the text is going to animate.
 * SplitText sets aria-label on the element and aria-hidden on the pieces, so screen readers
 * still read the sentence as a whole.
 */
export function SplitTextReveal<T extends ElementType = 'h2'>({
  as,
  children,
  by = 'words',
  delay = 0,
  stagger,
  start = 'top 85%',
  ...rest
}: SplitTextRevealProps<T>) {
  const Tag = (as ?? 'h2') as ElementType;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let ctx: gsap.Context | undefined;

    Promise.all([loadGsap(), document.fonts?.ready]).then(([{ gsap, ScrollTrigger, SplitText }]) => {
      if (cancelled) return;
      const plan = planEntrance(el);
      if (plan === 'skip') return;

      // Run inside the context: directly while its callback is executing, via ctx.add() afterwards.
      const run = (fn: () => unknown) => (ctx ? ctx.add(fn) : fn());

      ctx = gsap.context(() => {
        if (prefersReducedMotion()) {
          gsap.set(el, { opacity: 0 });
          const fade = () => gsap.to(el, { opacity: 1, duration: DURATION.base, delay, clearProps: 'opacity' });
          if (plan === 'scroll') ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => run(fade) });
          else if (plan === 'intro') whenIntroReveals().then(() => !cancelled && run(fade));
          else fade();
          return;
        }

        const mobile = isMobileViewport();
        const split = SplitText.create(el, {
          type: by === 'chars' ? 'words,chars' : by,
          mask: by === 'chars' ? 'words' : by,
          wordsClass: 'split-word',
          linesClass: 'split-line',
        });
        const pieces = by === 'lines' ? split.lines : by === 'chars' ? split.chars : split.words;

        // Keep gradient-highlighted words painted after they are wrapped.
        el.querySelectorAll<HTMLElement>('.gradient-text .split-word').forEach((w) => w.classList.add('gradient-text'));

        gsap.set(pieces, { yPercent: 115 });

        const tween = () =>
            gsap.to(pieces, {
              yPercent: 0,
              duration: (by === 'lines' ? DURATION.slowest : 1.05) * (mobile ? MOBILE_SCALE.duration : 1),
              delay,
              ease: GSAP_EASE.inOut,
              stagger: stagger ?? (by === 'chars' ? 0.02 : by === 'lines' ? 0.1 : 0.055),
              onComplete: () => split.revert(),
            });

        if (plan === 'scroll') ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => run(tween) });
        else if (plan === 'intro') whenIntroReveals().then(() => !cancelled && run(tween));
        else tween(); // synchronous inside the context callback
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
