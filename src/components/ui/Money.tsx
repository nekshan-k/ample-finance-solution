"use client";

import { useMoney } from "@/lib/useCurrency";

/** A rupee amount shown in the currency the visitor picked. */
export function Money({ inr, locale, decimals = 0 }: { inr: number; locale: string; decimals?: number }) {
  const money = useMoney(locale);
  return <>{money(inr, decimals)}</>;
}
