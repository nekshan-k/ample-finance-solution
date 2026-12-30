"use client";

import { useId } from "react";

export function RangeField({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="font-display text-lg font-bold tabular-nums text-link">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  );
}

export function NumberField({
  label,
  value,
  placeholder,
  step,
  onChange,
}: {
  label: string;
  value: number;
  placeholder: number;
  step?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="number"
        inputMode="decimal"
        autoComplete="off"
        step={step}
        placeholder={`e.g. ${placeholder}…`}
        value={value || ""}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="field tabular-nums"
      />
    </div>
  );
}

export function ResultRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between gap-4 py-1">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export function Headline({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-night p-6 text-night-on" aria-live="polite">
      <p className="text-sm text-night-on/75">{label}</p>
      <p className="mt-1 break-words font-display text-3xl font-bold tabular-nums text-gold sm:text-4xl">{value}</p>
    </div>
  );
}

/** Two-part bar; only transform animates. */
export function SplitBar({ first }: { first: number }) {
  const share = Math.min(100, Math.max(0, first)) / 100;
  return (
    <div aria-hidden="true" className="relative h-3 overflow-hidden rounded-full bg-gold">
      <div className="absolute inset-0 origin-left bg-teal transition-transform duration-base ease-out" style={{ transform: `scaleX(${share})` }} />
    </div>
  );
}
