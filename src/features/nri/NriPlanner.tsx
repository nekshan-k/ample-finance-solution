"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { CITIES, INDIA_PATH, MAP, MUMBAI } from "./mapData";

type City = (typeof CITIES)[number];
const INDIA_ZONE = "Asia/Kolkata";

/* Toronto and New York sit close together, so their names go opposite ways. */
const LABEL_SIDE: Record<City["id"], "above" | "below"> = {
  toronto: "above",
  newyork: "below",
  london: "above",
  dubai: "above",
  singapore: "below",
  sydney: "above",
};

const route = (c: City) => {
  const lift = Math.hypot(c.x - MUMBAI.x, c.y - MUMBAI.y) * 0.32;
  return `M${c.x} ${c.y} Q${(c.x + MUMBAI.x) / 2} ${Math.min(c.y, MUMBAI.y) - lift} ${MUMBAI.x} ${MUMBAI.y}`;
};

/* The clock is read only in the browser; the server renders placeholders. */
const everyHalfMinute = (tick: () => void) => {
  const id = window.setInterval(tick, 5000);
  return () => window.clearInterval(id);
};
const never = () => () => {};

/** Minutes that `zone` is ahead of UTC at this moment, daylight saving included. */
function offsetOf(zone: string, now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(now)
      .map((p) => [p.type, Number(p.value)]),
  );
  return Math.round((Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - now.getTime()) / 60000);
}

const clockIn = (zone: string, now: Date) => new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);

function gap(minutes: number) {
  const h = Math.floor(Math.abs(minutes) / 60);
  const m = Math.abs(minutes) % 60;
  return `${h} h${m ? ` ${m} min` : ""} ${minutes < 0 ? "behind" : "ahead"}`;
}

const at = (x: number, y: number): CSSProperties => ({ left: `${(x / MAP.width) * 100}%`, top: `${(y / MAP.height) * 100}%` });

/** Pick where you live: the route to India lights up, with both local times. */
export function NriPlanner() {
  const [picked, setPicked] = useState<City["id"] | null>(null);
  // start on the visitor's own city when it is one of these
  const homeZone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
  const minute = useSyncExternalStore(everyHalfMinute, () => Math.floor(Date.now() / 60000), () => 0);
  const city = CITIES.find((c) => c.id === picked) ?? CITIES.find((c) => c.zone === homeZone) ?? CITIES[2];
  const now = minute ? new Date() : null;

  // on a phone the map zooms to fit the chosen route
  const spanX = Math.abs(city.x - MUMBAI.x) + 150;
  const spanY = Math.abs(city.y - MUMBAI.y) + 170;
  const zoom = Math.max(1, Math.min(MAP.width / spanX, 750 / spanY, 2.6));
  const camera = {
    "--zoom": zoom.toFixed(3),
    "--cx": `${(((city.x + MUMBAI.x) / 2 / MAP.width) * 100).toFixed(2)}%`,
    "--cy": `${(((city.y + MUMBAI.y) / 2 - 20) / MAP.height) * 100}%`,
  } as CSSProperties;

  return (
    <div>
      <div role="group" aria-label="Where do you live?" className="flex flex-wrap gap-2">
        {CITIES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === city.id}
            onClick={() => setPicked(c.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors duration-fast",
              c.id === city.id ? "border-transparent bg-action text-action-on" : "text-muted hover:border-link hover:text-link",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="nri-map mt-5">
        <div className="nri-camera" style={camera}>
          <div aria-hidden="true" className="nri-land" />
          <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} role="img" aria-label={`World map with a route from ${city.name} to Mumbai, India`} className="relative block w-full">
            <path d={INDIA_PATH} className="nri-india" />
            {CITIES.map((c) => (
              <path key={c.id} d={route(c)} className="nri-route" data-on={c.id === city.id || undefined} />
            ))}
            {CITIES.map((c) => (
              <circle key={c.id} cx={c.x} cy={c.y} r={c.id === city.id ? 5 : 3} className="nri-city" data-on={c.id === city.id || undefined} />
            ))}
            <circle cx={MUMBAI.x} cy={MUMBAI.y} r="5" className="nri-mumbai" />
            <circle cx={MUMBAI.x} cy={MUMBAI.y} r="5" className="nri-ping" />
            {/* a gold pulse travelling home; restarts from the new city when it changes */}
            <circle key={city.id} r="4.5" className="nri-dot">
              <animateMotion dur="2.6s" repeatCount="indefinite" path={route(city)} />
            </circle>
          </svg>
          {CITIES.map((c) => (
            <span key={c.id} aria-hidden="true" className="nri-label" data-side={LABEL_SIDE[c.id]} data-on={c.id === city.id || undefined} data-edge={c.x > MAP.width * 0.9 || undefined} style={at(c.x, c.y)}>
              {c.name}
            </span>
          ))}
          <span aria-hidden="true" className="nri-label" data-side="below" data-home="" style={at(MUMBAI.x, MUMBAI.y)}>
            Mumbai
          </span>
        </div>
      </div>

      <dl className="mt-5 grid gap-px overflow-hidden rounded-md border bg-line/20 sm:grid-cols-3">
        {[
          [`Time in ${city.name}`, now ? clockIn(city.zone, now) : "–"],
          ["Time in India", now ? clockIn(INDIA_ZONE, now) : "–"],
          ["India is", now ? gap(offsetOf(INDIA_ZONE, now) - offsetOf(city.zone, now)) : "–"],
        ].map(([label, value]) => (
          <div key={label} className="bg-bg px-5 py-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 font-display text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
