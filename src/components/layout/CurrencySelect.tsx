"use client";

import { cn } from "@/lib/cn";
import { currencies, setCurrency, useCurrencyCode } from "@/lib/useCurrency";

export function CurrencySelect({ className }: { className?: string }) {
  const code = useCurrencyCode();
  return (
    <select
      aria-label="Currency"
      value={code}
      onChange={(e) => setCurrency(e.target.value)}
      className={cn("h-11 rounded-full border bg-surface px-3 text-sm font-semibold text-text", className)}
    >
      {currencies.map((c) => (
        <option key={c.code} value={c.code}>
          {c.symbol} {c.code}
        </option>
      ))}
    </select>
  );
}
