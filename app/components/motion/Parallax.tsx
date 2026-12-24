'use client';

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { isMobileViewport, prefersReducedMotion } from '@/app/lib/motion/hooks';

interface ParallaxProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Scroll depth: px of travel across the viewport. Negative = moves against scroll. */
  speed?: number;
  /** Mouse-follow depth in px (desktop pointer only). 0 = off. */
  mouse?: number;
}

/** Depth layer: scroll-scrubbed Y offset and optional mouse parallax. Halved on mobile, off for reduced motion. */
export function Parallax({ children, speed = 60, mouse = 0, ...rest }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let cancelled = false;
    let ctx: gsap.Context | undefined;
    let removeMouse = () => {};

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const mobile = isMobileViewport();
      const travel = mobile ? speed * 0.5 : speed;

      ctx = gsap.context(() => {
        if (travel) {
          gsap.fromTo(
            el,
            { y: -travel },
            {
              y: travel,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            },
          );
        }
      }, el);

      if (mouse && !mobile && window.matchMedia('(pointer: fine)').matches) {
        const inner = el.firstElementChild as HTMLElement | null;
        if (!inner) return;
        const xTo = gsap.quickTo(inner, 'x', { duration: 1.2, ease: 'power3.out' });
        const yTo = gsap.quickTo(inner, 'y', { duration: 1.2, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          xTo(((e.clientX / window.innerWidth) - 0.5) * 2 * mouse);
          yTo(((e.clientY / window.innerHeight) - 0.5) * 2 * mouse);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        removeMouse = () => {
          window.removeEventListener('pointermove', onMove);
          gsap.killTweensOf(inner);
          gsap.set(inner, { clearProps: 'transform' });
        };
      }
    });

    return () => {
      cancelled = true;
      removeMouse();
      ctx?.revert();
    };
  }, [speed, mouse]);

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}
