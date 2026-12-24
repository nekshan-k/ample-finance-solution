'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { useFinePointer, useReducedMotion } from '@/app/lib/motion/hooks';
import { cn } from '@/app/lib/utils';

interface MagneticProps {
  children: ReactNode;
  /** 0–1: how far the element follows the cursor. */
  strength?: number;
  /** Extra hit area around the element, in px. */
  padding?: number;
  className?: string;
}

/** Cursor-follow ("magnetic") wrapper for non-button elements (Button is magnetic on its own). Mouse/trackpad only; off for reduced motion. */
export function Magnetic({ children, strength = 0.35, padding = 24, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let cleanup = () => {};
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const inner = el.firstElementChild as HTMLElement | null;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
      const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3.out' }) : null;

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * strength);
        yTo(dy * strength);
        ixTo?.(dx * strength * 0.35);
        iyTo?.(dy * strength * 0.35);
      };
      const onLeave = () => {
        gsap.to([el, inner].filter(Boolean), { x: 0, y: 0, duration: 0.6, ease: 'power2.inOut' });
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanup = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        gsap.killTweensOf([el, inner].filter(Boolean));
        gsap.set([el, inner].filter(Boolean), { clearProps: 'transform' });
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [enabled, strength]);

  return (
    <span
      ref={ref}
      className={cn('inline-block will-change-transform', className)}
      style={enabled ? { padding, margin: -padding } : undefined}
    >
      {children}
    </span>
  );
}
