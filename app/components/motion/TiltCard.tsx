'use client';

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { useFinePointer, useReducedMotion } from '@/app/lib/motion/hooks';
import { cn } from '@/app/lib/utils';

interface TiltCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Max rotation in degrees. */
  max?: number;
  /** Lift towards the viewer on hover, px. */
  lift?: number;
  /** Soft light that follows the cursor. */
  glare?: boolean;
}

/**
 * 3D hover tilt. Writes --tilt-x / --tilt-y (0–100%) so children can react (icon micro-motion,
 * glare). Mouse/trackpad only; disabled for reduced motion.
 */
export function TiltCard({ children, max = 8, lift = 0, glare = false, className, style, ...rest }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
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
      gsap.set(el, { transformPerspective: 900, transformStyle: 'preserve-3d' });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      const z = gsap.quickTo(el, 'z', { duration: 0.5, ease: 'power3.out' });

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 2 * max);
        rx(-(py - 0.5) * 2 * max);
        z(lift);
        el.style.setProperty('--tilt-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--tilt-y', `${(py * 100).toFixed(1)}%`);
      };
      const onEnter = () => el.setAttribute('data-tilting', '');
      const onLeave = () => {
        el.removeAttribute('data-tilting');
        rx(0);
        ry(0);
        z(0);
      };

      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanup = () => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'transform,transformPerspective,transformStyle' });
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [enabled, max, lift]);

  return (
    <div ref={ref} className={cn('group/tilt relative', className)} style={style} {...rest}>
      {children}
      {glare && enabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-base group-data-[tilting]/tilt:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at var(--tilt-x, 50%) var(--tilt-y, 50%), rgb(255 255 255 / 0.18), transparent 45%)',
          }}
        />
      )}
    </div>
  );
}
