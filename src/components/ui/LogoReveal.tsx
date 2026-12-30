"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "dark" | "beam" | "emblem" | "letters" | "tagline" | "hero" | "done";

const TIMING: [Phase, number][] = [
  ["beam", 100],
  ["emblem", 1500],
  ["letters", 3000],
  ["tagline", 4500],
  ["hero", 6000],
  ["done", 8200],
];

export function LogoReveal() {
  const [phase, setPhase] = useState<Phase>("dark");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const startRef = useRef(0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const timers = TIMING.map(([p, ms]) =>
      setTimeout(() => {
        setPhase(p);
        if (p === "done") document.body.style.overflow = "";
      }, ms)
    );
    return () => {
      timers.forEach(clearTimeout);
      document.body.style.overflow = "";
    };
  }, []);

  /* ── Canvas: particles, lens flare, light beam, floor reflection ── */
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w: number, h: number;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cvs.width = w * dpr;
      cvs.height = h * dpr;
      cvs.style.width = w + "px";
      cvs.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // particles
    const particles: {
      x: number; y: number; vx: number; vy: number;
      life: number; maxLife: number; size: number; delay: number;
    }[] = [];
    for (let i = 0; i < 80; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.15 + Math.random() * 0.6;
      particles.push({
        x: 0, y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.1,
        life: 0,
        maxLife: 120 + Math.random() * 200,
        size: 0.5 + Math.random() * 2,
        delay: Math.random() * 180,
      });
    }

    startRef.current = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startRef.current) / 1000;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.46;

      // ── Reflective floor ──
      if (elapsed > 0.8) {
        const floorY = h * 0.62;
        const floorAlpha = Math.min(1, (elapsed - 0.8) / 1.5) * 0.25;
        const grad = ctx.createLinearGradient(cx - 200, floorY, cx + 200, floorY);
        grad.addColorStop(0, `rgba(214,183,123,0)`);
        grad.addColorStop(0.3, `rgba(214,183,123,${floorAlpha})`);
        grad.addColorStop(0.5, `rgba(214,183,123,${floorAlpha * 1.5})`);
        grad.addColorStop(0.7, `rgba(214,183,123,${floorAlpha})`);
        grad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, floorY, w, 2);

        // reflection glow
        const rGrad = ctx.createRadialGradient(cx, floorY + 10, 0, cx, floorY + 60, 180);
        rGrad.addColorStop(0, `rgba(214,183,123,${floorAlpha * 0.6})`);
        rGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(cx - 200, floorY, 400, 120);
      }

      // ── Horizontal light beam ──
      if (elapsed > 0.1 && elapsed < 7) {
        const beamProgress = Math.min(1, (elapsed - 0.1) / 1.2);
        const beamWidth = w * 0.8 * beamProgress;
        const beamAlpha = elapsed > 5.5 ? Math.max(0, 1 - (elapsed - 5.5) / 1.5) : Math.min(0.7, beamProgress);
        const bGrad = ctx.createLinearGradient(cx - beamWidth / 2, cy, cx + beamWidth / 2, cy);
        bGrad.addColorStop(0, `rgba(214,183,123,0)`);
        bGrad.addColorStop(0.2, `rgba(214,183,123,${beamAlpha * 0.3})`);
        bGrad.addColorStop(0.5, `rgba(245,240,230,${beamAlpha})`);
        bGrad.addColorStop(0.8, `rgba(214,183,123,${beamAlpha * 0.3})`);
        bGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = bGrad;
        ctx.fillRect(cx - beamWidth / 2, cy - 1.5, beamWidth, 3);

        // beam glow
        const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, beamWidth * 0.3);
        bgGrad.addColorStop(0, `rgba(214,183,123,${beamAlpha * 0.15})`);
        bgGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(cx - beamWidth / 2, cy - 60, beamWidth, 120);
      }

      // ── Central light point + lens flare ──
      if (elapsed > 0.3 && elapsed < 7) {
        const ptAlpha = elapsed > 5.5 ? Math.max(0, 1 - (elapsed - 5.5) / 1.5) : Math.min(1, (elapsed - 0.3) / 0.8);
        // bright core
        const coreSize = 3 + Math.sin(elapsed * 2) * 0.5;
        const cGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 8);
        cGrad.addColorStop(0, `rgba(255,250,235,${ptAlpha})`);
        cGrad.addColorStop(0.15, `rgba(214,183,123,${ptAlpha * 0.8})`);
        cGrad.addColorStop(0.5, `rgba(214,183,123,${ptAlpha * 0.2})`);
        cGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreSize * 8, 0, Math.PI * 2);
        ctx.fill();

        // lens flare streaks
        ctx.save();
        ctx.globalAlpha = ptAlpha * 0.4;
        ctx.strokeStyle = "rgba(214,183,123,0.3)";
        ctx.lineWidth = 1;
        for (let a = 0; a < 6; a++) {
          const angle = (a * Math.PI) / 3 + elapsed * 0.15;
          const len = 20 + Math.sin(elapsed * 1.5 + a) * 8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * 5, cy + Math.sin(angle) * 5);
          ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
          ctx.stroke();
        }
        ctx.restore();

        // anamorphic flare (horizontal)
        if (elapsed > 0.5) {
          const flareW = Math.min(1, (elapsed - 0.5) / 1) * 300;
          const fGrad = ctx.createLinearGradient(cx - flareW, cy, cx + flareW, cy);
          fGrad.addColorStop(0, `rgba(214,183,123,0)`);
          fGrad.addColorStop(0.4, `rgba(180,160,120,${ptAlpha * 0.08})`);
          fGrad.addColorStop(0.5, `rgba(214,183,123,${ptAlpha * 0.15})`);
          fGrad.addColorStop(0.6, `rgba(180,160,120,${ptAlpha * 0.08})`);
          fGrad.addColorStop(1, `rgba(214,183,123,0)`);
          ctx.fillStyle = fGrad;
          ctx.fillRect(cx - flareW, cy - 20, flareW * 2, 40);
        }
      }

      // ── Light trail from emblem to letters ──
      if (elapsed > 2.8 && elapsed < 5) {
        const trailProgress = Math.min(1, (elapsed - 2.8) / 1.2);
        const trailAlpha = elapsed > 4.2 ? Math.max(0, 1 - (elapsed - 4.2) / 0.8) : Math.min(0.8, trailProgress);
        const startX = cx - 120;
        const endX = cx + 200;
        const trailX = startX + (endX - startX) * trailProgress;
        const tGrad = ctx.createRadialGradient(trailX, cy, 0, trailX, cy, 30);
        tGrad.addColorStop(0, `rgba(255,250,235,${trailAlpha})`);
        tGrad.addColorStop(0.3, `rgba(214,183,123,${trailAlpha * 0.5})`);
        tGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = tGrad;
        ctx.beginPath();
        ctx.arc(trailX, cy, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── Golden sweep across logo ──
      if (elapsed > 4.8 && elapsed < 6.5) {
        const sweepProgress = (elapsed - 4.8) / 1.5;
        const sweepX = (cx - 300) + 600 * sweepProgress;
        const sGrad = ctx.createLinearGradient(sweepX - 40, 0, sweepX + 40, 0);
        sGrad.addColorStop(0, `rgba(214,183,123,0)`);
        sGrad.addColorStop(0.5, `rgba(255,250,235,0.3)`);
        sGrad.addColorStop(1, `rgba(214,183,123,0)`);
        ctx.fillStyle = sGrad;
        ctx.fillRect(sweepX - 40, cy - 100, 80, 200);
      }

      // ── Floating particles ──
      if (elapsed > 0.5) {
        const pAlpha = elapsed > 7 ? Math.max(0, 1 - (elapsed - 7) / 1) : 1;
        for (const p of particles) {
          if (elapsed * 60 < p.delay) continue;
          if (p.life === 0) {
            p.x = cx + (Math.random() - 0.5) * 300;
            p.y = cy + (Math.random() - 0.5) * 200;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.life++;
          if (p.life > p.maxLife) {
            p.x = cx + (Math.random() - 0.5) * 300;
            p.y = cy + (Math.random() - 0.5) * 200;
            p.life = 0;
          }
          const t = p.life / p.maxLife;
          const a = (t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1) * pAlpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(214,183,123,${a * 0.5})`;
          ctx.fill();
        }
      }

      if (elapsed < 8.5) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div className="lr" data-phase={phase} aria-hidden="true">
      <div className="lr-bg" />
      <canvas ref={canvasRef} className="lr-canvas" />

      <div className="lr-logo">
        {/* Stroke-draw version */}
        <svg viewBox="1200 870 1600 520" className="lr-svg lr-svg--stroke">
          {/* Outer ring */}
          <circle cx="1427.5" cy="1078.5" r="180" fill="none" stroke="url(#goldGrad)" strokeWidth="3" className="lr-p lr-p--ring" />
          <circle cx="1427.5" cy="1078.5" r="163" fill="none" stroke="url(#goldGrad)" strokeWidth="2" className="lr-p lr-p--ring2" opacity="0.6" />

          {/* Emblem interior */}
          <path d="M1407,983C1366,983 1342,1025 1342,1079C1342,1133 1366,1176 1406,1176C1432,1176 1450,1160 1456,1140V1020C1450,1000 1432,983 1407,983Z" fill="none" stroke="url(#goldGrad)" strokeWidth="2.5" className="lr-p lr-p--em1" />
          <path d="M1460,983H1488V1175H1460Z" fill="none" stroke="url(#goldGrad)" strokeWidth="2" className="lr-p lr-p--em2" />
          <path d="M1417,1049H1525V1073H1417Z" fill="none" stroke="url(#goldGrad)" strokeWidth="2" className="lr-p lr-p--em3" />
          <path d="M1417,1085H1525V1103H1417Z" fill="none" stroke="url(#goldGrad)" strokeWidth="2" className="lr-p lr-p--em4" />

          {/* A */}
          <path d="M1759,936H1809L1920,1223H1868L1839,1145H1726L1698,1223H1670L1770,968Z" fill="none" stroke="url(#ivoryGrad)" strokeWidth="3" className="lr-p lr-p--la" />
          {/* M */}
          <path d="M1940,936H1995L2110,1099L2224,936H2259V1223H2211V997L2111,1141H2083L1990,1007V1223H1963V968Z" fill="none" stroke="url(#ivoryGrad)" strokeWidth="3" className="lr-p lr-p--lm" />
          {/* P */}
          <path d="M2331,936H2425C2485,936 2524,972 2524,1025C2524,1076 2484,1112 2420,1112H2380V1223H2331Z" fill="none" stroke="url(#ivoryGrad)" strokeWidth="3" className="lr-p lr-p--lp" />
          {/* L */}
          <path d="M2575,936H2624V1199H2747V1223H2575Z" fill="none" stroke="url(#ivoryGrad)" strokeWidth="3" className="lr-p lr-p--ll" />

          {/* Tagline */}
          <g fill="none" stroke="rgb(168,181,198)" strokeWidth="5" className="lr-p lr-p--tag">
            <path d="M1665,1300L1678.5,1350L1695,1300L1711.5,1350L1724.5,1300M1786,1304.3H1757.3V1345.7H1787M1757.3,1324H1785M1812,1350L1832.5,1300L1852.5,1350M1818,1334.5H1847M1884,1300V1345.7H1910M1921,1304.3H1960M1940.5,1304.3V1350M1987,1300V1350M2020,1300V1350M1987,1323.5H2020M2090,1350V1300L2113,1346L2136,1300V1350M2168,1350L2188,1300L2208,1350M2173,1334.5H2203M2239.5,1350V1300L2275,1350V1300M2307,1350L2327,1300L2347,1350M2312,1334.5H2342M2410.5,1311A18.75,23 0 1,0 2412.75,1325.5H2398M2478,1304.3H2449.3V1345.7H2479M2449.3,1324H2476M2508.5,1350V1300L2531.5,1346L2555,1300V1350M2620,1304.3H2591.3V1345.7H2621M2591.3,1324H2618M2651,1350V1300L2687,1350V1300M2714,1304.3H2753M2733,1304.3V1350" />
          </g>

          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c9a84c" />
              <stop offset="40%" stopColor="#d6b77b" />
              <stop offset="60%" stopColor="#f0dca0" />
              <stop offset="100%" stopColor="#c9a84c" />
            </linearGradient>
            <linearGradient id="ivoryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e8dcc8" />
              <stop offset="50%" stopColor="#f5f0e6" />
              <stop offset="100%" stopColor="#e8dcc8" />
            </linearGradient>
          </defs>
        </svg>

        {/* Solid filled version */}
        <svg viewBox="1200 870 1600 520" className="lr-svg lr-svg--solid">
          <defs>
            <linearGradient id="goldFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b89640" />
              <stop offset="30%" stopColor="#d6b77b" />
              <stop offset="50%" stopColor="#f0dca0" />
              <stop offset="70%" stopColor="#d6b77b" />
              <stop offset="100%" stopColor="#b89640" />
            </linearGradient>
            <linearGradient id="ivoryFill" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ddd5c4" />
              <stop offset="30%" stopColor="#f5f0e6" />
              <stop offset="70%" stopColor="#f5f0e6" />
              <stop offset="100%" stopColor="#ddd5c4" />
            </linearGradient>
          </defs>
          <path fillRule="evenodd" d="M1247,1078.5a180.5,180.5 0 1,0 361,0a180.5,180.5 0 1,0 -361,0Z M1264,1078.5a163.5,163.5 0 1,0 327,0a163.5,163.5 0 1,0 -327,0Z" fill="url(#goldFill)" />
          <path fillRule="evenodd" d="M1407,983C1366,983 1342,1025 1342,1079C1342,1133 1366,1176 1406,1176C1432,1176 1450,1160 1456,1140V1020C1450,1000 1432,983 1407,983Z M1371,1078a40,72 0 1,0 80,0a40,72 0 1,0 -80,0Z" fill="url(#goldFill)" />
          <path d="M1460,983H1488V1175H1460Z M1417,1049H1525V1073H1417Z M1417,1085H1525V1103H1417Z" fill="url(#goldFill)" />
          <path fillRule="evenodd" d="M1759,936H1809L1920,1223H1868L1839,1145H1726L1698,1223H1670L1770,968Z M1782,1001L1830,1121H1734Z" fill="url(#ivoryFill)" />
          <path d="M1940,936H1995L2110,1099L2224,936H2259V1223H2211V997L2111,1141H2083L1990,1007V1223H1963V968Z" fill="url(#ivoryFill)" />
          <path fillRule="evenodd" d="M2331,936H2425C2485,936 2524,972 2524,1025C2524,1076 2484,1112 2420,1112H2380V1223H2331Z M2380,959H2425C2455,959 2474,985 2474,1025C2474,1065 2455,1091 2425,1091H2380Z" fill="url(#ivoryFill)" />
          <path d="M2575,936H2624V1199H2747V1223H2575Z" fill="url(#ivoryFill)" />
          <g fill="none" stroke="rgb(168,181,198)" strokeWidth="8.6" strokeMiterlimit={2}>
            <path d="M1665,1300L1678.5,1350L1695,1300L1711.5,1350L1724.5,1300M1786,1304.3H1757.3V1345.7H1787M1757.3,1324H1785M1812,1350L1832.5,1300L1852.5,1350M1818,1334.5H1847M1884,1300V1345.7H1910M1921,1304.3H1960M1940.5,1304.3V1350M1987,1300V1350M2020,1300V1350M1987,1323.5H2020M2090,1350V1300L2113,1346L2136,1300V1350M2168,1350L2188,1300L2208,1350M2173,1334.5H2203M2239.5,1350V1300L2275,1350V1300M2307,1350L2327,1300L2347,1350M2312,1334.5H2342M2410.5,1311A18.75,23 0 1,0 2412.75,1325.5H2398M2478,1304.3H2449.3V1345.7H2479M2449.3,1324H2476M2508.5,1350V1300L2531.5,1346L2555,1300V1350M2620,1304.3H2591.3V1345.7H2621M2591.3,1324H2618M2651,1350V1300L2687,1350V1300M2714,1304.3H2753M2733,1304.3V1350" />
          </g>
        </svg>
      </div>
    </div>
  );
}
