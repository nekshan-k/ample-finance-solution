/* Static art for each scene: shown before the 3D loads, and instead of it on weak devices. */
import type { ReactNode } from "react";

const gold = "rgb(var(--gold))";
const teal = "rgb(var(--teal))";
const aqua = "rgb(var(--aqua))";
const night = "rgb(var(--night))";

function Coin({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
      <circle r="100" fill={gold} />
      <circle r="82" fill="none" stroke={night} strokeOpacity=".35" strokeWidth="7" />
      <path d="M-35 -50H35M-35 -22H35M-30 -50C32 -50 32 6 -30 6L22 58" fill="none" stroke={night} strokeWidth="12" strokeLinejoin="round" />
    </g>
  );
}

function Home() {
  return (
    <g>
      <path d="M90 170V300H310V170" fill={aqua} fillOpacity=".18" stroke={aqua} strokeWidth="3" />
      <path d="M70 180L200 80L330 180Z" fill={teal} stroke={gold} strokeWidth="4" />
      <rect x="140" y="220" width="46" height="80" fill={gold} />
      <rect x="220" y="210" width="50" height="40" fill={gold} fillOpacity=".8" />
      <path d="M60 300H340" stroke={teal} strokeWidth="12" />
    </g>
  );
}

function Chart() {
  return (
    <g>
      {[60, 95, 130, 185, 240].map((h, i) => (
        <rect key={h} x={70 + i * 55} y={310 - h} width="34" height={h} rx="4" fill={i % 2 ? aqua : teal} />
      ))}
      <path d="M60 265C120 250 150 220 200 195S290 90 345 48" fill="none" stroke={gold} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

function Family() {
  const person = (x: number, s: number, fill: string) => (
    <g transform={`translate(${x} ${280 - 110 * s}) scale(${s})`} fill={fill}>
      <circle cy="-4" r="22" />
      <path d="M-28 110V52a28 28 0 0 1 56 0v58Z" />
    </g>
  );
  return (
    <g>
      {person(150, 1, teal)}
      {person(225, 0.92, aqua)}
      {person(188, 0.62, gold)}
      {person(262, 0.55, teal)}
      <path d="M200 45C240 70 285 80 325 80V180C325 260 265 310 200 335C135 310 75 260 75 180V80C115 80 160 70 200 45Z" fill={gold} fillOpacity=".14" stroke={gold} strokeWidth="5" />
    </g>
  );
}

function Poster({ scene, children }: { scene: number; children: ReactNode }) {
  return (
    <svg className="story-poster" data-poster={scene} viewBox="0 0 400 360" aria-hidden="true">
      {children}
    </svg>
  );
}

export function Posters() {
  return (
    <>
      <Poster scene={0}>
        <ellipse cx="200" cy="180" rx="180" ry="62" fill="none" stroke={aqua} strokeOpacity=".5" transform="rotate(-16 200 180)" />
        <Coin x={200} y={180} r={108} />
        <Coin x={40} y={228} r={18} />
        <Coin x={352} y={118} r={22} />
        <Coin x={300} y={270} r={13} />
      </Poster>
      <Poster scene={1}>
        <Home />
        <Coin x={335} y={280} r={34} />
      </Poster>
      <Poster scene={2}>
        <Chart />
        <Coin x={345} y={48} r={30} />
      </Poster>
      <Poster scene={3}>
        <Family />
        <Coin x={200} y={105} r={32} />
      </Poster>
      <Poster scene={4}>
        <ellipse cx="200" cy="180" rx="150" ry="120" fill="none" stroke={aqua} strokeOpacity=".5" />
        <Coin x={200} y={180} r={70} />
        <g transform="translate(130 -5) scale(.35)">
          <Home />
        </g>
        <g transform="translate(-5 190) scale(.38)">
          <Chart />
        </g>
        <g transform="translate(260 190) scale(.38)">
          <Family />
        </g>
      </Poster>
    </>
  );
}
