import { LOGO_PATHS, MARK_KEYS, WORD_KEYS } from "./AmplLogo";

/* The logo as a stencil: the liquid only shows where the logo is. */
const stencil = [
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='1236 888 1528 474' preserveAspectRatio='none'>",
  ...[...MARK_KEYS, ...WORD_KEYS].map((k) => `<path fill-rule='evenodd' d='${LOGO_PATHS[k]}'/>`),
  `<path fill='none' stroke='#000' stroke-width='8.6' stroke-miterlimit='2' d='${LOGO_PATHS.tagline}'/>`,
  "</svg>",
].join("");
const mask = `url("data:image/svg+xml,${encodeURIComponent(stencil)}")`;

/**
 * Opening logo reveal: liquid gold rises inside the logo, then the screen lifts away like a tide
 * to show the sea. CSS only (styles in motion.css), so it runs before any script and clears itself.
 */
export function LogoIntro() {
  return (
    <div aria-hidden="true" className="logo-intro">
      <div className="logo-intro-tide" data-layer="back" />
      <div className="logo-intro-tide">
        <div className="logo-intro-logo" style={{ maskImage: mask, WebkitMaskImage: mask }}>
          {["back", "front"].map((layer) => (
            <div key={layer} className="logo-intro-rise" data-layer={layer}>
              <div className="logo-intro-wave" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
