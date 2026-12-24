'use client';

import { useEffect, useRef, type ElementType, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { planEntrance } from '@/app/lib/motion/entrance';
import { isMobileViewport, prefersReducedMotion, whenIntroReveals } from '@/app/lib/motion/hooks';
import { DISTANCE, DURATION, GSAP_EASE, MOBILE_SCALE, STAGGER } from '@/app/lib/motion/tokens';

export type RevealEffect = 'rise' | 'fade' | 'scale' | 'clip' | 'slide-left' | 'slide-right';

type RevealProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  /** Animate direct children one after another instead of the wrapper as a whole. */
  stagger?: boolean | number;
  effect?: RevealEffect;
  delay?: number;
  duration?: number;
  /** Travel in px (rise/slide). */
  distance?: number;
  /** ScrollTrigger start, e.g. "top 85%". */
  start?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'children'>;

function fromVars(effect: RevealEffect, distance: number, reduced: boolean): gsap.TweenVars {
  if (reduced) return { opacity: 0 };
  switch (effect) {
    case 'fade':
      return { opacity: 0 };
    case 'scale':
      return { opacity: 0, scale: 0.94, y: distance * 0.5 };
    case 'clip':
      return { clipPath: 'inset(0% 0% 100% 0% round 24px)', y: distance * 0.5 };
    case 'slide-left':
      return { opacity: 0, x: -distance };
    case 'slide-right':
      return { opacity: 0, x: distance };
    case 'rise':
    default:
      return { opacity: 0, y: distance };
  }
}

function toVars(effect: RevealEffect): gsap.TweenVars {
  return effect === 'clip'
    ? { clipPath: 'inset(0% 0% 0% 0% round 24px)', y: 0 }
    : { opacity: 1, x: 0, y: 0, scale: 1 };
}

/** Fade/rise (and friends) on scroll-into-view, optionally staggering children. */
export function Reveal<T extends ElementType = 'div'>({
  as,
  children,
  stagger = false,
  effect = 'rise',
  delay = 0,
  duration = DURATION.slower,
  distance = DISTANCE.md,
  start = 'top 88%',
  ...rest
}: RevealProps<T>) {
  const Tag = (as ?? 'div') as ElementType;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let ctx: gsap.Context | undefined;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const plan = planEntrance(el);
      if (plan === 'skip') return;

      ctx = gsap.context(() => {
        const reduced = prefersReducedMotion();
        const mobile = isMobileViewport();
        const k = mobile ? MOBILE_SCALE : { duration: 1, distance: 1 };
        const targets = stagger ? Array.from(el.children) : [el];
        if (!targets.length) return;

        gsap.set(targets, fromVars(effect, distance * k.distance, reduced));

        const tween = () =>
          gsap.to(targets, {
            ...toVars(effect),
            duration: reduced ? DURATION.base : duration * k.duration,
            delay,
            ease: GSAP_EASE.inOut,
            stagger: stagger ? (typeof stagger === 'number' ? stagger : STAGGER.loose) : 0,
            clearProps: 'opacity,transform,clipPath',
          });
        // Later (async) starts must be registered on the context so they are reverted on unmount.
        // (Synchronous calls inside the context callback are recorded automatically.)
        const playLater = () => (ctx ? ctx.add(tween) : tween());

        if (plan === 'scroll') {
          ScrollTrigger.create({ trigger: el, start, once: true, onEnter: playLater });
        } else if (plan === 'intro') {
          whenIntroReveals().then(() => !cancelled && playLater());
        } else {
          tween(); // synchronous: already inside the context callback (ctx is not assigned yet)
        }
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
