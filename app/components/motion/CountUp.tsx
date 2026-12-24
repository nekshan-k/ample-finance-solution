'use client';

import { useEffect, useRef } from 'react';
import { loadGsap } from '@/app/lib/motion/gsap';
import { prefersReducedMotion } from '@/app/lib/motion/hooks';
import { cn } from '@/app/lib/utils';

interface CountUpProps {
  value: number;
  format?: (n: number) => string;
  /** Seconds. */
  duration?: number;
  /** Count from 0 the first time it scrolls into view (otherwise only animates value changes). */
  fromZeroOnView?: boolean;
  className?: string;
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString('en-IN');

/**
 * Animated number with tabular figures. The final value is server-rendered and always present
 * for assistive tech (visually hidden copy); the animated digits are aria-hidden.
 */
export function CountUp({ value, format = defaultFormat, duration = 0.9, fromZeroOnView = true, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const current = useRef({ v: value });
  const seen = useRef(false);
  const formatRef = useRef(format);
  formatRef.current = format;

  // Value changes (e.g. slider input) tween from the currently displayed number.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || (!seen.current && fromZeroOnView)) {
      current.current.v = value;
      el.textContent = formatRef.current(value);
      return;
    }
    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      gsap.to(current.current, {
        v: value,
        duration: duration * 0.6,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => {
          el.textContent = formatRef.current(current.current.v);
        },
      });
    });
    return () => {
      cancelled = true;
    };
  }, [value, duration, fromZeroOnView]);

  // First time in view: count up from zero.
  useEffect(() => {
    const el = ref.current;
    if (!el || !fromZeroOnView || prefersReducedMotion()) {
      seen.current = true;
      return;
    }
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 90%',
          once: true,
          onEnter: () => {
            seen.current = true;
            const target = { v: 0 };
            gsap.to(target, {
              v: current.current.v,
              duration,
              ease: 'power2.inOut',
              onUpdate: () => {
                el.textContent = formatRef.current(target.v);
              },
            });
          },
        });
      });
    });
    return () => {
      cancelled = true;
      seen.current = true;
      ctx?.revert();
    };
  }, [duration, fromZeroOnView]);

  const final = format(value);
  return (
    <span className={cn('tabular', className)}>
      <span ref={ref} aria-hidden="true">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
