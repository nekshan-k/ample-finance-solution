"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { currencies, setCurrency, useCurrencyCode } from "@/lib/useCurrency";

/** Header menu for choosing the display currency. */
export function CurrencySelect({ className }: { className?: string }) {
  const code = useCurrencyCode();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = currencies.find((c) => c.code === code) ?? currencies[2];

  // Safari does not focus a clicked button, so blur alone would leave the menu open.
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const choose = (next: string) => {
    setCurrency(next);
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setOpen(false);
      trigger.current?.focus();
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setOpen(true);
    const options = [...(root.current?.querySelectorAll<HTMLButtonElement>("li button") ?? [])];
    const at = options.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    const to = at < 0 ? currencies.findIndex((c) => c.code === code) : (at + step + options.length) % options.length;
    // the list turns visible on the next frame, and only then can it take focus
    requestAnimationFrame(() => options[to]?.focus());
  };

  return (
    <div ref={root} className={cn("relative", className)} onKeyDown={onKeyDown} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-label={`Currency: ${current.name}`}
        onClick={() => setOpen(!open)}
        className={buttonClass({ variant: "secondary", size: "sm" }, "gap-1.5 pr-3")}
      >
        <span aria-hidden="true">
          {current.symbol} {current.code}
        </span>
        <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform duration-fast", open && "rotate-180")} />
      </button>
      <ul
        className={cn(
          "absolute right-0 top-full z-10 mt-2 w-56 rounded-md border bg-surface p-2 shadow-xl duration-fast ease-out",
          // visibility only fades on the way out, so the options can take focus as soon as it opens
          open ? "visible translate-y-0 opacity-100 transition-[opacity,transform]" : "invisible -translate-y-1 opacity-0 transition-[opacity,transform,visibility]",
        )}
      >
        {currencies.map((c) => (
          <li key={c.code}>
            <button
              type="button"
              aria-current={c.code === code}
              onClick={() => choose(c.code)}
              className="flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm text-text hover:bg-surface-2 hover:text-link"
            >
              <span aria-hidden="true" className="w-4 text-center font-semibold text-link">
                {c.symbol}
              </span>
              <span className="flex-1">
                <span className="font-semibold">{c.code}</span> <span className="text-muted">{c.name}</span>
              </span>
              {c.code === code && <Check aria-hidden="true" className="h-4 w-4 text-link" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The same choice as three side-by-side buttons, for the phone menu. */
export function CurrencyChoice() {
  const code = useCurrencyCode();
  return (
    <div role="group" aria-label="Currency" className="grid grid-cols-3 gap-1 rounded-full border bg-surface p-1">
      {currencies.map((c) => (
        <button
          key={c.code}
          type="button"
          aria-pressed={c.code === code}
          aria-label={c.name}
          onClick={() => setCurrency(c.code)}
          className={cn("min-h-11 rounded-full text-sm font-semibold", c.code === code ? "bg-action text-action-on" : "text-muted hover:text-text")}
        >
          {c.symbol} {c.code}
        </button>
      ))}
    </div>
  );
}
