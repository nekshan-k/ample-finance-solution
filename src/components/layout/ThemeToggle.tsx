"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

/** Same storage keys as before. The icon follows the .dark class, so there is no hydration state. */
export function ThemeToggle({ className }: { className?: string }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      const saved = localStorage.getItem("themePreference");
      if (saved !== "light" && saved !== "dark") document.documentElement.classList.toggle("dark", media.matches);
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("themePreference", dark ? "dark" : "light");
    localStorage.setItem("isDarkMode", String(dark));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className={cn("grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text", className)}
    >
      <Sun aria-hidden="true" className="hidden h-5 w-5 dark:block" />
      <Moon aria-hidden="true" className="h-5 w-5 dark:hidden" />
    </button>
  );
}
