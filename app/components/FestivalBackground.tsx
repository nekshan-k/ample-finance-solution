'use client';

import { useEffect, useState } from 'react';import { DiyaIcon, RangoliIcon, ChristmasTreeIcon, SnowflakeIcon, ChristmasLightsIcon } from './icons';

const FESTIVAL_THEME: 'none' | 'diwali' | 'christmas' = 'none';

export function FestivalBackground() {
  const [particles, setParticles] = useState<Array<{ id: number; delay: number; duration: number; left: number }>>([]);

  useEffect(() => {
    if (FESTIVAL_THEME !== 'none') {
      const newParticles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        delay: Math.random() * 5,
        duration: 3 + Math.random() * 4,
        left: Math.random() * 100,
      }));
      setParticles(newParticles);
    }
  }, []);

  if (FESTIVAL_THEME === 'none') return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {FESTIVAL_THEME === 'diwali' && (
        <>
          <div className="absolute inset-0 bg-gradient-radial from-orange-500/5 via-transparent to-transparent animate-pulse" />

          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute animate-float-diya"
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            >
              <DiyaIcon className="w-8 h-8 drop-shadow-lg" />
            </div>
          ))}
          {particles.slice(0, 15).map((particle) => (
            <div
              key={`sparkle-${particle.id}`}
              className="absolute animate-sparkle"
              style={{
                left: `${particle.left}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              <div className="w-1 h-1 bg-yellow-300 rounded-full shadow-lg shadow-yellow-400/50" />
            </div>
          ))}

          <div className="absolute bottom-0 left-1/4">
            <RangoliIcon className="w-32 h-32" />
          </div>
          <div className="absolute top-20 right-1/4">
            <RangoliIcon className="w-24 h-24" />
          </div>
        </>
      )}
      {FESTIVAL_THEME === 'christmas' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-50/20 via-transparent to-blue-100/10 dark:from-blue-950/20 dark:to-blue-900/10" />
          
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute animate-snowfall text-blue-200 dark:text-blue-300"
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            >
              <SnowflakeIcon className="w-6 h-6" />
            </div>
          ))}

          {/* Christmas lights using SVG */}
          <div className="absolute top-0 left-0 right-0 h-8 flex justify-around items-center">
            {Array.from({ length: 20 }).map((_, i) => {
              const colors = ['#FF0000', '#00FF00', '#FFFF00', '#0000FF', '#FF00FF'];
              return (
                <div
                  key={i}
                  className="animate-twinkle"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <ChristmasLightsIcon className="w-4 h-6" color={colors[i % 5]} />
                </div>
              );
            })}
          </div>
          <div className="absolute bottom-10 left-10 opacity-30">
            <ChristmasTreeIcon className="w-16 h-20" />
          </div>
          
          <div className="absolute bottom-10 right-10 opacity-30">
            <ChristmasTreeIcon className="w-16 h-20" />
          </div>

          {particles.slice(0, 10).map((particle) => (
            <div
              key={`star-${particle.id}`}
              className="absolute animate-twinkle"
              style={{
                left: `${particle.left}%`,
                top: `${Math.random() * 50}%`,
                animationDelay: `${particle.delay}s`,
              }}
            >
              <span className="text-yellow-300 text-xs">⭐</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
