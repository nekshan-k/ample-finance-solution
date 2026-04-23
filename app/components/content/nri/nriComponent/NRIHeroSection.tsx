'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ComposableMap,
  Geographies,
  Geography,
  Graticule,
  Line,
  Marker,
  Sphere,
  ZoomableGroup,
} from 'react-simple-maps';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { useTheme } from '@/app/context/ThemeContext';
import worldAtlas from 'world-atlas/countries-110m.json';

const connectionPoints = [
  { city: 'London', coordinates: [-0.1276, 51.5072], delay: 0 },
  { city: 'Amsterdam', coordinates: [4.9041, 52.3676], delay: 0.45 },
  { city: 'Toronto', coordinates: [-79.3832, 43.6532], delay: 0.6 },
  { city: 'Dubai', coordinates: [55.2708, 25.2048], delay: 0.9 },
  { city: 'Singapore', coordinates: [103.8198, 1.3521], delay: 1.2 },
  { city: 'Sydney', coordinates: [151.2093, -33.8688], delay: 1.35 },
  { city: 'Delhi', coordinates: [77.1025, 28.7041], delay: 1.5 },
  { city: 'Bengaluru', coordinates: [77.5946, 12.9716], delay: 1.65 },
  { city: 'Mumbai', coordinates: [72.8777, 19.076], delay: 1.8, primary: true },
];

const indiaCoordinates = [72.8777, 19.076];

function NRIGlobalMap({ isDarkMode }: { isDarkMode: boolean }) {
  const [zoom, setZoom] = useState(1);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const labelClassName = isDarkMode
    ? 'border-white/10 bg-slate-900/55 text-white/80'
    : 'border-slate-200/70 bg-white/90 text-slate-600';

  const sphereFill = 'transparent';
  const sphereStroke = 'transparent';
  const graticuleStroke = isDarkMode ? 'rgba(255,255,255,0.07)' : 'rgba(148,163,184,0.16)';
  const countryFill = isDarkMode ? 'rgba(51,65,85,0.86)' : 'rgba(226,232,240,0.92)';
  const countryHoverFill = isDarkMode ? 'rgba(71,85,105,0.95)' : 'rgba(203,213,225,0.96)';
  const countryStroke = isDarkMode ? 'rgba(148,163,184,0.2)' : 'rgba(148,163,184,0.3)';
  const indiaFill = isDarkMode ? 'rgba(45,212,191,0.95)' : 'rgba(13,148,136,0.88)';
  const indiaStroke = isDarkMode ? 'rgba(153,246,228,0.7)' : 'rgba(15,118,110,0.46)';
  const handleWheelZoom = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.12 : -0.12;
    setZoom((currentZoom) => Math.max(1, Math.min(1.85, Number((currentZoom + delta).toFixed(2)))));
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-[760px] lg:h-full lg:min-h-[640px] lg:max-w-none"
      onWheel={handleWheelZoom}
    >
      <div className="relative aspect-[16/10] min-h-[250px] overflow-hidden sm:min-h-[320px] md:min-h-[420px] lg:h-full lg:min-h-[640px] lg:aspect-auto">

        <ComposableMap
          width={920}
          height={560}
          projection="geoNaturalEarth1"
          projectionConfig={{ scale: 205, center: [28, 20] }}
          className="relative z-10 h-full w-full"
        >
          <defs>
            <linearGradient id="nri-route" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(14,165,233,0.08)" />
              <stop offset="35%" stopColor="rgba(56,189,248,0.75)" />
              <stop offset="70%" stopColor="rgba(45,212,191,0.92)" />
              <stop offset="100%" stopColor="rgba(74,222,128,0.98)" />
            </linearGradient>
            <filter id="map-glow">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ZoomableGroup
            center={[28, 20]}
            zoom={zoom}
            minZoom={1}
            maxZoom={1.85}
            filterZoomEvent={(event) => Boolean(event?.type === 'wheel')}
          >
            <Sphere fill={sphereFill} stroke={sphereStroke} strokeWidth={0.8} />
            <Graticule stroke={graticuleStroke} strokeWidth={0.5} />

            <Geographies geography={worldAtlas as never}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const isIndia = geo.properties?.name === 'India';

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: {
                          fill: isIndia ? indiaFill : countryFill,
                          stroke: isIndia ? indiaStroke : countryStroke,
                          strokeWidth: isIndia ? 0.9 : 0.45,
                          outline: 'none',
                        },
                        hover: {
                          fill: isIndia ? indiaFill : countryHoverFill,
                          stroke: isIndia ? indiaStroke : countryStroke,
                          strokeWidth: isIndia ? 0.9 : 0.45,
                          outline: 'none',
                        },
                        pressed: {
                          fill: isIndia ? indiaFill : countryHoverFill,
                          stroke: isIndia ? indiaStroke : countryStroke,
                          strokeWidth: isIndia ? 0.9 : 0.45,
                          outline: 'none',
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {connectionPoints
              .filter((point) => !point.primary)
              .map((point) => (
                <Line
                  key={`${point.city}-line`}
                  from={point.coordinates as [number, number]}
                  to={indiaCoordinates as [number, number]}
                  stroke="url(#nri-route)"
                  strokeWidth={point.city === 'Sydney' || point.city === 'Toronto' || point.city === 'New York' ? 2.2 : 2.8}
                  strokeLinecap="round"
                  strokeDasharray={point.city === 'Delhi' || point.city === 'Bengaluru' ? '4 7' : '6 8'}
                  className="animate-[dash_10s_linear_infinite]"
                  style={{ filter: 'url(#map-glow)', opacity: point.city === 'Delhi' || point.city === 'Bengaluru' ? 0.7 : 0.92 }}
                />
              ))}

            {connectionPoints.map((point) => (
              <Marker key={point.city} coordinates={point.coordinates as [number, number]}>
                <g
                  filter="url(#map-glow)"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredCity(point.city)}
                  onMouseLeave={() => setHoveredCity((currentCity) => (currentCity === point.city ? null : currentCity))}
                >
                  {hoveredCity === point.city && (
                    <g transform="translate(0 -28)">
                      <rect
                        x={-(point.city.length * 3.7 + 14)}
                        y="-18"
                        width={point.city.length * 7.4 + 28}
                        height="24"
                        rx="12"
                        fill={isDarkMode ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.96)'}
                        stroke={isDarkMode ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.35)'}
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        y="-2"
                        fontSize="11"
                        fontWeight="700"
                        fill={isDarkMode ? 'rgba(248,250,252,0.96)' : 'rgba(51,65,85,0.96)'}
                        style={{ letterSpacing: '0.08em' }}
                      >
                        {point.city}
                      </text>
                    </g>
                  )}
                  <circle
                    r={point.primary ? 6.2 : 4.6}
                    fill={point.primary ? 'rgba(74,222,128,0.96)' : 'rgba(56,189,248,0.95)'}
                    className={point.primary ? 'animate-pulse' : 'animate-pulse-slow'}
                    style={{ animationDelay: `${point.delay}s` }}
                  />
                  <circle
                    r={point.primary ? 13 : 8.8}
                    fill="none"
                    stroke={point.primary ? 'rgba(74,222,128,0.38)' : 'rgba(56,189,248,0.22)'}
                    strokeWidth={1.25}
                    className="animate-ping"
                    style={{ animationDelay: `${point.delay}s` }}
                  />
                  <circle
                    r={point.primary ? 2.4 : 1.8}
                    fill={isDarkMode ? 'rgba(255,255,255,0.96)' : 'rgba(248,250,252,0.98)'}
                  />
                  <title>{point.city}</title>
                </g>
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>

      </div>
    </motion.div>
  );
}

export function NRIHeroSection() {
  const { isDarkMode } = useTheme();

  return (
    <section className="relative overflow-hidden pb-14 pt-24 sm:pb-16 sm:pt-28 md:pb-20 md:pt-32 lg:min-h-screen lg:pt-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(13,148,136,0.12),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.1),_transparent_32%),linear-gradient(180deg,rgba(240,253,250,0.8),rgba(248,250,252,0.92))] dark:bg-[radial-gradient(circle_at_top_left,_rgba(13,148,136,0.18),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.16),_transparent_32%),linear-gradient(180deg,rgba(2,6,23,0.96),rgba(15,23,42,0.98))]" />
      <div className="absolute -left-24 top-20 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-float" />
      <div className="absolute -right-20 bottom-10 -z-10 h-80 w-80 rounded-full bg-success/10 blur-3xl animate-float-delayed" />

      <div className="container mx-auto px-4">
        <div className="grid gap-8 md:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-10">
          <div className="text-center lg:flex lg:flex-col lg:justify-center lg:text-left">

            <h1 className="heading-h1 mx-auto max-w-[12ch] text-balance lg:mx-0 lg:max-w-4xl">
              Financial Solutions for NRIs, Managing Money Across Borders.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:mt-6 sm:text-base md:text-lg lg:mx-0 lg:max-w-2xl">
              Access loans, investments, and insurance in India through a unified platform designed for global users.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
              <Button variant="hero" size="lg" asChild>
                <Link href="#nri-solutions-overview">
                  Explore NRI solutions <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative px-1 sm:px-3 md:px-6 lg:h-full lg:px-0 lg:flex lg:items-stretch">
            <NRIGlobalMap isDarkMode={isDarkMode} />
          </div>
        </div>
      </div>
    </section>
  );
}