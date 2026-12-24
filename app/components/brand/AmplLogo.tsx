import { forwardRef, type SVGProps } from 'react';
import { cn } from '@/app/lib/utils';

/**
 * Vector trace of the AMPL Wealth Management logo (source: public/AmplLogo/Ampl Logo Green.png).
 * Coordinates are kept in the source image's pixel space; each variant crops with its own viewBox.
 * Paths are exported so motion code (intro stroke-draw, footer wordmark) can animate them individually.
 */

export const LOGO_PATHS = {
  ring: 'M1247,1078.5a180.5,180.5 0 1,0 361,0a180.5,180.5 0 1,0 -361,0Z M1264,1078.5a163.5,163.5 0 1,0 327,0a163.5,163.5 0 1,0 -327,0Z',
  bowl: 'M1407,983C1366,983 1342,1025 1342,1079C1342,1133 1366,1176 1406,1176C1432,1176 1450,1160 1456,1140V1020C1450,1000 1432,983 1407,983Z M1371,1078a40,72 0 1,0 80,0a40,72 0 1,0 -80,0Z',
  bars: 'M1460,983H1488V1175H1460Z M1417,1049H1525V1073H1417Z M1417,1085H1525V1103H1417Z',
  A: 'M1759,936H1809L1920,1223H1868L1839,1145H1726L1698,1223H1670L1770,968Z M1782,1001L1830,1121H1734Z',
  M: 'M1940,936H1995L2110,1099L2224,936H2259V1223H2211V997L2111,1141H2083L1990,1007V1223H1963V968Z',
  P: 'M2331,936H2425C2485,936 2524,972 2524,1025C2524,1076 2484,1112 2420,1112H2380V1223H2331Z M2380,959H2425C2455,959 2474,985 2474,1025C2474,1065 2455,1091 2425,1091H2380Z',
  L: 'M2575,936H2624V1199H2747V1223H2575Z',
  /** "WEALTH MANAGEMENT" — single-line strokes, rendered with stroke-width 8.6 */
  tagline:
    'M1665,1300L1678.5,1350L1695,1300L1711.5,1350L1724.5,1300M1786,1304.3H1757.3V1345.7H1787M1757.3,1324H1785M1812,1350L1832.5,1300L1852.5,1350M1818,1334.5H1847M1884,1300V1345.7H1910M1921,1304.3H1960M1940.5,1304.3V1350M1987,1300V1350M2020,1300V1350M1987,1323.5H2020M2090,1350V1300L2113,1346L2136,1300V1350M2168,1350L2188,1300L2208,1350M2173,1334.5H2203M2239.5,1350V1300L2275,1350V1300M2307,1350L2327,1300L2347,1350M2312,1334.5H2342M2410.5,1311A18.75,23 0 1,0 2412.75,1325.5H2398M2478,1304.3H2449.3V1345.7H2479M2449.3,1324H2476M2508.5,1350V1300L2531.5,1346L2555,1300V1350M2620,1304.3H2591.3V1345.7H2621M2591.3,1324H2618M2651,1350V1300L2687,1350V1300M2714,1304.3H2753M2733,1304.3V1350',
} as const;

export const MARK_KEYS = ['ring', 'bowl', 'bars'] as const;
export const WORD_KEYS = ['A', 'M', 'P', 'L'] as const;

const VIEWBOX = {
  lockup: '1236 888 1528 474',
  horizontal: '1236 888 1528 350',
  mark: '1240 892 375 375',
  wordmark: '1664 930 1090 300',
} as const;

export type AmplLogoVariant = keyof typeof VIEWBOX;

export interface AmplLogoProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** lockup = mark + AMPL + tagline; horizontal = mark + AMPL; mark = monogram; wordmark = AMPL */
  variant?: AmplLogoVariant;
  /** Accessible name. Pass an empty string when the logo is decorative (e.g. inside a labelled link). */
  title?: string;
}

export const AmplLogo = forwardRef<SVGSVGElement, AmplLogoProps>(function AmplLogo(
  { variant = 'horizontal', title = 'AMPL Wealth Management', className, ...props },
  ref,
) {
  const showMark = variant !== 'wordmark';
  const showWord = variant !== 'mark';
  const showTagline = variant === 'lockup';
  const decorative = title === '';

  return (
    <svg
      ref={ref}
      viewBox={VIEWBOX[variant]}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
      className={cn('block h-auto', className)}
      {...props}
    >
      {showMark &&
        MARK_KEYS.map((k) => <path key={k} data-logo-part={k} fillRule="evenodd" d={LOGO_PATHS[k]} />)}
      {showWord &&
        WORD_KEYS.map((k) => <path key={k} data-logo-part={k} fillRule="evenodd" d={LOGO_PATHS[k]} />)}
      {showTagline && (
        <path
          data-logo-part="tagline"
          d={LOGO_PATHS.tagline}
          fill="none"
          stroke="currentColor"
          strokeWidth={8.6}
          strokeMiterlimit={2}
        />
      )}
    </svg>
  );
});
