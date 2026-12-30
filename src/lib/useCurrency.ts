"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { formatCurrencyByCode, getExchangeRate } from "@/lib/currency";

export const currencies = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
] as const;

export type CurrencyCode = (typeof currencies)[number]["code"];

const COOKIE = "NEXT_CURRENCY";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function read(): CurrencyCode {
  const value = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`))?.[1];
  return currencies.find((c) => c.code === value)?.code ?? "INR";
}

export function setCurrency(code: string) {
  document.cookie = `${COOKIE}=${code}; path=/; max-age=31536000; SameSite=Lax`;
  listeners.forEach((l) => l());
}

export function useCurrencyCode(): CurrencyCode {
  return useSyncExternalStore<CurrencyCode>(subscribe, read, () => "INR");
}

/** Formats an INR amount in the visitor's chosen currency. */
export function useMoney(locale: string) {
  const code = useCurrencyCode();
  // Code and rate change together, so a figure never shows with the wrong symbol.
  const [fx, setFx] = useState<{ code: CurrencyCode; rate: number }>({ code: "INR", rate: 1 });

  useEffect(() => {
    let live = true;
    getExchangeRate("INR", code).then((rate) => live && setFx({ code, rate }));
    return () => {
      live = false;
    };
  }, [code]);

  return useCallback(
    (inr: number, decimals = 0) => formatCurrencyByCode(inr * fx.rate, fx.code, locale, decimals),
    [fx, locale],
  );
}
