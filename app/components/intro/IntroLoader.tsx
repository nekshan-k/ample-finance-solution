import { LOGO_PATHS, MARK_KEYS, WORD_KEYS } from '@/app/components/brand/AmplLogo';

/**
 * Logo cut-out intro — plays on every full page load / reload (not on client-side navigation,
 * because the root layout persists).
 *
 * One server-rendered SVG in the logo's original colours (gold on teal), animated purely with CSS
 * keyframes (app/styles/motion.css), so it starts on the very first paint without waiting for JS.
 * The page underneath is already rendered (LCP/SEO unaffected); the overlay never takes pointer
 * events.
 *
 *   0.00–0.60s  gold outline of the full lockup draws on the logo teal
 *   0.40–0.75s  gold fills in → the original logo
 *   0.80s       the logo becomes a cut-out window
 *   0.82–1.70s  3-colour split dive: teal, gold and deep-teal cut-out layers zoom through the "L"
 *               one after another, so every letter opens with gold and deep rims onto the page
 *   1.05s       `ampl:intro-reveal` fires → hero choreography starts
 *
 * The zoom scales SVG groups (not a bitmap layer), so the browser re-draws the vectors every frame
 * and the cut edges stay sharp all the way through. Mobile runs the same timeline at 0.8×.
 */

const KEYS = [...MARK_KEYS, ...WORD_KEYS] as const;
/** Frames the lockup with breathing room; `meet` keeps it centred on any aspect ratio. */
const VIEWBOX = '700 380 2600 1462';
const COVER = { x: -20000, y: -20000, width: 44000, height: 44000 };
/** Cover rect + every logo shape in one even-odd path (no SVG masks: cheaper and always paints). */
const CUTOUT = `M${COVER.x},${COVER.y}h${COVER.width}v${COVER.height}h-${COVER.width}Z ` + KEYS.map((k) => LOGO_PATHS[k]).join(" ");

/** Reveal/done timings in ms (desktop); mobile is scaled by 0.8 in the bootstrap script. */
const REVEAL_MS = 1050;
const DONE_MS = 1750;

/** Inline (blocking, tiny) script: phase attribute + reveal event, before first paint. */
export const introBootstrapScript = `(function(){try{var d=document.documentElement,m=window.matchMedia;if(m('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='done';return}var k=m('(max-width: 767px)').matches?0.8:1;d.dataset.intro='playing';setTimeout(function(){d.dataset.intro='revealing';window.dispatchEvent(new Event('ampl:intro-reveal'))},${REVEAL_MS}*k);setTimeout(function(){d.dataset.intro='done'},${DONE_MS}*k)}catch(e){}})();`;

const LAYERS = ['deep', 'gold', 'teal'] as const; // bottom → top

export function IntroLoader() {
  return (
    <div className="ampl-intro" aria-hidden="true">
      <svg className="ampl-intro__stage" viewBox={VIEWBOX} preserveAspectRatio="xMidYMid meet" overflow="visible">
        <defs>
          <linearGradient id="ai-gold" gradientUnits="userSpaceOnUse" x1="1236" y1="900" x2="2764" y2="1360">
            <stop className="ai-stop-1" offset="0" />
            <stop className="ai-stop-2" offset="0.45" />
            <stop className="ai-stop-3" offset="0.75" />
            <stop className="ai-stop-1" offset="1" />
          </linearGradient>
        </defs>

        {/* 3-colour cut-out layers; each dives through the "L" slightly after the one above it */}
        {LAYERS.map((l) => (
          <g key={l} className={`ai-layer ai-layer--${l}`}>
            {/* even-odd: the screen-sized rect minus the logo shapes = a logo-shaped window */}
            <path className={`ai-fill--${l}`} d={CUTOUT} fillRule="evenodd" />
          </g>
        ))}

        {/* Drawing stage: solid logo-teal panel (removed when the cut-out layers take over) */}
        <rect {...COVER} className="ai-fill--teal ai-stage" />

        {/* The gold lockup draws itself, then rides the first cut and dissolves into the rims */}
        <g className="ai-layer ai-layer--logo">
          <g className="ai-logo">
            {KEYS.map((k, i) => (
              <path
                key={k}
                d={LOGO_PATHS[k]}
                fillRule="evenodd"
                pathLength={1}
                style={{ animationDelay: `calc(${(i * 0.03).toFixed(2)}s * var(--intro-k)), calc(0.4s * var(--intro-k))` }}
              />
            ))}
          </g>
        </g>
        <g>
          <path className="ai-tagline" d={LOGO_PATHS.tagline} pathLength={1} />
        </g>
      </svg>
    </div>
  );
}
