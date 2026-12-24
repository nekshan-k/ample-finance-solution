'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { CountUp } from '@/app/components/motion/CountUp';
import { useCurrency } from '@/app/context/CurrencyContext';
import { convertCurrency, formatCurrencyByCode } from '@/app/lib/currency';
import { cn } from '@/app/lib/utils';

const RATES = [8, 10, 12];
const MONTHLY = { min: 1000, max: 100000, step: 1000 };
const YEARS = { min: 3, max: 30, step: 1 };

/** Future value of a monthly SIP paid at the start of each month (same formula as the SIP calculator page). */
function sipValue(monthly: number, ratePct: number, years: number) {
  const r = ratePct / 1200;
  const n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

const fillOf = (v: number, { min, max }: { min: number; max: number }) => `${((v - min) / (max - min)) * 100}%`;

/** Working SIP estimate for the hero: every figure is computed from the two sliders and the rate. */
export function SipPlanner() {
  const { currency } = useCurrency();
  const [monthly, setMonthly] = useState(10000);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(10);
  const [fx, setFx] = useState(1);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    convertCurrency(1, 'INR', currency).then((r) => !cancelled && setFx(r));
    return () => {
      cancelled = true;
    };
  }, [currency]);

  const points = useMemo(
    () =>
      Array.from({ length: years + 1 }, (_, y) => ({
        year: y,
        invested: monthly * 12 * y,
        value: y === 0 ? 0 : sipValue(monthly, rate, y),
      })),
    [monthly, rate, years],
  );

  const end = points[years];
  const money = (inr: number, decimals = 1) => {
    const v = inr * fx;
    return formatCurrencyByCode(v, currency, currency === 'INR' ? 'hi' : 'en-US', currency === 'INR' && v >= 100000 ? decimals : 0);
  };

  // Chart space is 0–100 on both axes; 8% headroom so the end marker is never clipped.
  const x = (y: number) => (y / years) * 100;
  const yOf = (v: number) => 100 - (v / end.value) * 92;
  const line = (key: 'value' | 'invested') => points.map((p, i) => `${i ? 'L' : 'M'}${x(p.year)},${yOf(p[key])}`).join(' ');
  const active = hover === null ? null : points[Math.min(hover, years)];

  const pick = (clientX: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setHover(Math.round(Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * years));
  };

  return (
    <div className="planner relative rounded-[28px] border bg-card p-5 text-left text-card-foreground sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold tracking-normal">SIP planner</h2>
        <div role="radiogroup" aria-label="Assumed yearly return" className="flex rounded-full bg-secondary p-1">
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={rate === r}
              onClick={() => setRate(r)}
              className={cn(
                'tabular h-8 rounded-full px-3 text-[13px] font-semibold transition-colors duration-base',
                rate === r ? 'bg-card text-foreground shadow-token-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {r}%
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">Estimated value in {years} years</p>
      <p className="mt-1 font-display text-[2.5rem] font-bold leading-none tracking-tight sm:text-[3.25rem]">
        <CountUp value={end.value} format={(n) => money(n, 2)} fromZeroOnView={false} />
      </p>

      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {[
          { label: 'With returns', v: end.value, color: 'var(--series-value)' },
          { label: 'You invest', v: end.invested, color: 'var(--series-invested)' },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
            <dt className="text-muted-foreground">{s.label}</dt>
            <dd className="tabular font-semibold">{money(s.v)}</dd>
          </div>
        ))}
      </dl>

      <div
        className="relative mt-4 h-[150px] cursor-crosshair touch-pan-y rounded-lg sm:h-[180px]"
        tabIndex={0}
        role="img"
        aria-label={`Growth over ${years} years: ${money(end.invested)} invested, estimated value ${money(end.value)}. Use left and right arrow keys to read each year.`}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
        onPointerLeave={() => setHover(null)}
        onFocus={() => setHover((h) => h ?? years)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          setHover((h) => Math.min(years, Math.max(0, (h ?? years) + d)));
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="planner-draw absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id="planner-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--series-value)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--series-value)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[25, 50, 75, 100].map((g) => (
            <line key={g} x1="0" x2="100" y1={g} y2={g} stroke="hsl(var(--border))" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${line('value')} L100,100 L0,100 Z`} fill="url(#planner-fill)" />
          <path d={line('invested')} fill="none" stroke="var(--series-invested)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={line('value')} fill="none" stroke="var(--series-value)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {active && <span aria-hidden="true" className="absolute inset-y-0 w-px bg-foreground/30" style={{ left: `${x(active.year)}%` }} />}
        {(['value', 'invested'] as const).map((k) => {
          const p = active ?? end;
          return (
            <span
              key={k}
              aria-hidden="true"
              className="planner-dot absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
              style={{ left: `${x(p.year)}%`, top: `${yOf(p[k])}%`, background: `var(--series-${k})` }}
            />
          );
        })}
        {active && (
          <div
            className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-xl border bg-popover px-3 py-2 text-xs shadow-token-float"
            style={active.year > years / 2 ? { right: `calc(${100 - x(active.year)}% + 12px)` } : { left: `calc(${x(active.year)}% + 12px)` }}
          >
            <p className="mb-1 text-muted-foreground">Year {active.year}</p>
            {(['value', 'invested'] as const).map((k) => (
              <p key={k} className="flex items-center gap-2">
                <span className="h-0.5 w-3 rounded-full" style={{ background: `var(--series-${k})` }} />
                <span className="tabular font-semibold">{money(active[k])}</span>
                <span className="text-muted-foreground">{k === 'value' ? 'with returns' : 'invested'}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="tabular mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Today</span>
        <span>Year {years}</span>
      </div>

      <table className="sr-only">
        <caption>Estimated SIP growth by year</caption>
        <thead>
          <tr><th>Year</th><th>Invested</th><th>With returns</th></tr>
        </thead>
        <tbody>
          {points.slice(1).map((p) => (
            <tr key={p.year}><td>{p.year}</td><td>{money(p.invested)}</td><td>{money(p.value)}</td></tr>
          ))}
        </tbody>
      </table>

      <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="flex justify-between">
            <span className="text-muted-foreground">Monthly</span>
            <span className="tabular font-semibold">{money(monthly)}</span>
          </span>
          <input type="range" className="range" {...MONTHLY} value={monthly} aria-valuetext={money(monthly)}
            onChange={(e) => setMonthly(+e.target.value)} style={{ ['--fill' as string]: fillOf(monthly, MONTHLY) }} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="flex justify-between">
            <span className="text-muted-foreground">Duration</span>
            <span className="tabular font-semibold">{years} years</span>
          </span>
          <input type="range" className="range" {...YEARS} value={years} aria-valuetext={`${years} years`}
            onChange={(e) => setYears(+e.target.value)} style={{ ['--fill' as string]: fillOf(years, YEARS) }} />
        </label>
      </div>

      <Button asChild size="lg" variant="secondary" className="mt-5 w-full">
        <Link href="/pages/products/mutual-funds">
          See mutual funds <ArrowRight />
        </Link>
      </Button>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Illustration at an assumed {rate}% a year. Returns are not guaranteed; mutual funds are subject to market risk.
      </p>
    </div>
  );
}
