'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { KeyRound } from 'lucide-react';

const fmtFull = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n));
const fmtShort = (n: number) => {
  if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
  if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
  return fmtFull(n);
};

function Slider({
  label, value, min, max, step, display, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number; display: string;
  onChange: (v: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-7">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <span className="dl-meta-label">{label}</span>
        <span className="dl-tab text-lg font-extrabold" style={{ color: 'rgb(var(--dl-teal))' }}>{display}</span>
      </div>
      <input
        type="range" className="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{ ['--fill' as string]: `${fill}%` } as CSSProperties}
        aria-label={label}
      />
    </div>
  );
}

/** A compact EMI calculator — the proof beside the Achieve claim. */
export function EmiProof() {
  const [amount, setAmount] = useState(5000000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const { emi, totalInterest, totalPayment, principalPct } = useMemo(() => {
    const r = rate / 12 / 100;
    const n = years * 12;
    const e = r === 0 ? amount / n : (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = e * n;
    return {
      emi: e,
      totalInterest: total - amount,
      totalPayment: total,
      principalPct: (amount / total) * 100,
    };
  }, [amount, rate, years]);

  return (
    <div className="dl-room-card grid gap-0 rounded-[2px] lg:grid-cols-[1.05fr_1fr]">
      <div className="p-6 sm:p-8">
        <span className="dl-kicker">Home loan · the climb</span>
        <div className="mt-6">
          <Slider label="Loan amount" value={amount} min={500000} max={30000000} step={100000} display={fmtShort(amount)} onChange={setAmount} />
          <Slider label="Interest rate" value={rate} min={6} max={16} step={0.1} display={`${rate.toFixed(1)}%`} onChange={setRate} />
          <Slider label="Tenure" value={years} min={1} max={30} step={1} display={`${years} yrs`} onChange={setYears} />
        </div>
      </div>

      <div className="dl-poche relative flex flex-col justify-between gap-6 p-6 sm:p-8">
        <div className="dl-shaft" aria-hidden />
        <div className="relative">
          <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.6)' }}>Monthly EMI</span>
          <div className="dl-tab mt-2 text-[clamp(2rem,1.2rem+2.4vw,3rem)] font-extrabold leading-none" style={{ color: 'rgb(var(--dl-gold))' }}>
            {fmtFull(emi)}
          </div>
          <p className="dl-tab mt-2 text-xs" style={{ color: 'rgb(255 255 255 / 0.55)' }}>
            over {years} years · {fmtShort(totalPayment)} in all
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <div>
            <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.55)' }}>Principal</span>
            <p className="dl-tab mt-1 text-lg font-bold" style={{ color: 'rgb(var(--dl-on-poche))' }}>{fmtShort(amount)}</p>
          </div>
          <div>
            <span className="dl-meta-label" style={{ color: 'rgb(255 255 255 / 0.55)' }}>Interest</span>
            <p className="dl-tab mt-1 text-lg font-bold" style={{ color: 'rgb(var(--dl-gold))' }}>{fmtShort(totalInterest)}</p>
          </div>
        </div>

        <div className="relative">
          <div className="flex h-2 overflow-hidden rounded-full" style={{ background: 'rgb(255 255 255 / 0.12)' }}>
            <span style={{ width: `${principalPct}%`, background: 'rgb(255 255 255 / 0.4)', transition: 'width 0.4s var(--dl-ease)' }} />
            <span style={{ width: `${100 - principalPct}%`, background: 'rgb(var(--dl-gold))', transition: 'width 0.4s var(--dl-ease)' }} />
          </div>
          <div className="mt-3 flex items-center gap-2 text-[0.68rem]" style={{ color: 'rgb(255 255 255 / 0.55)' }}>
            <KeyRound className="h-3.5 w-3.5" style={{ color: 'rgb(var(--dl-gold))' }} aria-hidden />
            <span className="dl-tab">A balance transfer through AMPL can trim the interest side</span>
          </div>
        </div>
      </div>
    </div>
  );
}
