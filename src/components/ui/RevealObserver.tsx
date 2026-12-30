"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** One observer for every [data-reveal] on the page. */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            if (el.dataset.state === "hidden") el.dataset.state = "in";
            observer.unobserve(el);
          } else if (!el.dataset.state && entry.boundingClientRect.top > 0) {
            // Only what starts below the fold is hidden, so nothing flashes.
            el.dataset.state = "hidden";
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = () => document.querySelectorAll("[data-reveal]:not([data-state='in'])").forEach((el) => observer.observe(el));
    watch();
    // Streamed or filtered content that arrives later.
    const mutations = new MutationObserver(watch);
    mutations.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return null;
}
