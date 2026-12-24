"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AmplLogo } from "@/components/brand/AmplLogo";
import { nav, type NavItem } from "@/content/site";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { AccountButton } from "@/features/auth/AccountButton";
import { cn } from "@/lib/cn";
import { stripLocale } from "@/lib/i18n";
import { CurrencySelect } from "./CurrencySelect";

const isActive = (item: NavItem, path: string) => item.href === path || item.items?.some((i) => i.href === path);

export function DesktopNav() {
  const path = stripLocale(usePathname());
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => setOpen(null), [path]);

  return (
    <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
      {nav.map((item) =>
        item.items ? (
          <div
            key={item.name}
            className="relative"
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(item.name)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
          >
            <button
              type="button"
              aria-expanded={open === item.name}
              onClick={() => setOpen(open === item.name ? null : item.name)}
              className={cn("flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold hover:text-link", isActive(item, path) ? "text-link" : "text-muted")}
            >
              {item.name}
              <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform duration-fast", open === item.name && "rotate-180")} />
            </button>
            <ul
              className={cn(
                "absolute left-0 top-full min-w-64 rounded-md border bg-surface p-2 shadow-xl transition-[opacity,transform,visibility] duration-fast ease-out",
                open === item.name ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
              )}
            >
              {item.items.map((sub) => (
                <li key={sub.name}>
                  <Link href={sub.href} onClick={() => setOpen(null)} className="block rounded-sm px-3 py-2.5 text-sm hover:bg-surface-2 hover:text-link">
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Link
            key={item.name}
            href={item.href ?? "/"}
            aria-current={item.href === path ? "page" : undefined}
            className={cn("flex min-h-11 items-center rounded-full px-3 text-sm font-semibold hover:text-link", item.href === path ? "text-link" : "text-muted")}
          >
            {item.name}
          </Link>
        ),
      )}
    </nav>
  );
}

export function MobileNav() {
  const path = stripLocale(usePathname());
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  useEffect(() => ref.current?.close(), [path]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-label="Open navigation menu"
        className="grid h-11 w-11 place-items-center rounded-full text-text"
      >
        <Menu aria-hidden="true" />
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        onClick={(e) => e.target === ref.current && close()}
        className="mobile-menu m-0 ml-auto h-dvh max-h-dvh w-[min(88vw,24rem)] max-w-none overscroll-contain border-l bg-bg p-0 text-text backdrop:bg-night/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <AmplLogo variant="lockup" title="AMPL Wealth Management" className="w-32 text-teal dark:text-gold" />
            <button type="button" onClick={close} aria-label="Close navigation menu" className="grid h-11 w-11 place-items-center rounded-full">
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Main" className="flex-1 overflow-y-auto px-5 py-2">
            {nav.map((item) =>
              item.items ? (
                <details key={item.name} className="group border-b">
                  <summary className={cn("flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold", isActive(item, path) && "text-link")}>
                    {item.name}
                    <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-open:rotate-180" />
                  </summary>
                  <ul className="pb-3 pl-3">
                    {item.items.map((sub) => (
                      <li key={sub.name}>
                        <Link href={sub.href} onClick={close} className="flex min-h-11 items-center text-sm text-muted">
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <Link
                  key={item.name}
                  href={item.href ?? "/"}
                  onClick={close}
                  aria-current={item.href === path ? "page" : undefined}
                  className={cn("flex min-h-14 items-center border-b font-semibold active:bg-surface-2", item.href === path && "text-link")}
                >
                  {item.name}
                </Link>
              ),
            )}
          </nav>
          <div className="grid gap-3 border-t p-5">
            <CurrencySelect className="w-full" />
            {/* The app and login dialogs open above this one. */}
            <GetAppButton variant="secondary">Get App</GetAppButton>
            <AccountButton />
          </div>
        </div>
      </dialog>
    </div>
  );
}
