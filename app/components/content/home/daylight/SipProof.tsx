'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { TrendingUp } from 'lucide-react';

const fmtFull = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n));
const fmtShort = (n: number) => {
  if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
  if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
  return fmtFull(n);
};

function Slider({
  label, value, min, max, step, suffix, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number; suffix: string;
  onChange: (v: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-7">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <span className="dl-meta-label">{label}</span>
        <span className="dl-tab text-lg font-extrabold" style={{ color: 'rgb(var(--dl-teal))' }}>
          {suffix === '₹' ? fmtFull(value) : `${value}${suffix}`}
        </span>
      </div>
      <input
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{ ['--fill' as string]: `${fill}%` } as CSSProperties}
        aria-label={label}
      />
    </div>
  );
}

/** A compact, world-native SIP projection — the proof beside the Grow claim. */
export function SipProof() {
  const [monthly, setMonthly] = useState(25000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(15);

  const { futureValue, invested, returns, investedPct } = useMemo(() => {
    const r = rate / 12 / 100;
    const n = years * 12;
    const fv = r === 0 ? monthly * n : monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const inv = monthly * n;
    return {
      futureValue: fv,
      invested: inv,
      returns: fv - inv,
      investedPct: (inv / fv) * 100,
    };
  }, [monthly, rate, years]);

  return (
    <div className="dl-room-card grid gap-0 rounded-[2px] lg:grid-cols-[1.05fr_1fr]">
      {/* controls */}
      <div className="p-6 sm:p-8">
        <span className="dl-kicker">Monthly SIP · projection</span>
        <div className="mt-6">
          <Slider label="You invest / month" value={monthly} min={1000} max={200000} step={1000} suffix="₹" onChange={setMonthly} />
          <Slider label="Expected return" value={rate} min={1} max={24} step={0.5} suffix="% p.a." onChange={setRate} />
          <Slider label="For a period of" value={years} min={1} max={40} step={1} suffix=" yrs" onChange={setYears} />
        </div>
      </div>

      {/* result — the poché room the daylight falls into */}
      <div className="dl-poche relative flex flex-col justify-between gap-6 p-6 sm:p-8">
        <div className="dl-shaft" aria-hidden />
        <div className="relative">
          <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.6)' }}>
            Projected value
          </span>
          <div className="dl-tab mt-2 text-[clamp(2rem,1.2rem+2.4vw,3rem)] font-extrabold leading-none" style={{ color: 'rgb(var(--dl-gold))' }}>
            {fmtShort(futureValue)}
          </div>
          <p className="dl-tab mt-2 text-xs" style={{ color: 'rgb(255 255 255 / 0.55)' }}>
            {fmtFull(futureValue)}
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <div>
            <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.55)' }}>You put in</span>
            <p className="dl-tab mt-1 text-lg font-bold" style={{ color: 'rgb(var(--dl-on-poche))' }}>{fmtShort(invested)}</p>
          </div>
          <div>
            <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.55)' }}>It earns</span>
            <p className="dl-tab mt-1 text-lg font-bold" style={{ color: 'rgb(var(--dl-gold))' }}>{fmtShort(returns)}</p>
          </div>
        </div>

        {/* invested vs returns, as a mortar/gold bar */}
        <div className="relative">
          <div className="flex h-2 overflow-hidden rounded-full" style={{ background: 'rgb(255 255 255 / 0.12)' }}>
            <span style={{ width: `${investedPct}%`, background: 'rgb(255 255 255 / 0.4)', transition: 'width 0.4s var(--dl-ease)' }} />
            <span style={{ width: `${100 - investedPct}%`, background: 'rgb(var(--dl-gold))', transition: 'width 0.4s var(--dl-ease)' }} />
          </div>
          <div className="mt-3 flex items-center gap-2 text-[0.68rem]" style={{ color: 'rgb(255 255 255 / 0.55)' }}>
            <TrendingUp className="h-3.5 w-3.5" style={{ color: 'rgb(var(--dl-gold))' }} aria-hidden />
            <span className="dl-tab">Growth is {(100 - investedPct).toFixed(0)}% of the final figure</span>
          </div>
        </div>
      </div>
    </div>
  );
}
