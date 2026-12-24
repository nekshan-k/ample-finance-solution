'use client';

import { useState } from 'react';

export function StyleguideSlider() {
  const [value, setValue] = useState(25000);
  const min = 500;
  const max = 100000;
  const fill = `${((value - min) / (max - min)) * 100}%`;

  return (
    <label className="grid gap-2">
      <span className="flex justify-between text-sm font-medium">
        <span>Monthly investment</span>
        <span className="tabular font-semibold text-highlight">₹{value.toLocaleString('en-IN')}</span>
      </span>
      <input
        type="range"
        className="range"
        min={min}
        max={max}
        step={500}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{ ['--fill' as string]: fill }}
      />
    </label>
  );
}
