'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { Layout } from '@/app/components/layout/Layout';
import { useScrollReveal } from '@/app/hooks/useScrollReveal';

const NRIHeroSection = dynamic(() => import('./nriComponent/NRIHeroSection').then((mod) => ({ default: mod.NRIHeroSection })), {
  loading: () => <div className="min-h-[420px] sm:min-h-[540px] lg:min-h-[640px] animate-pulse rounded-3xl bg-secondary/40" />,
});

const NRIPlatformSection = dynamic(() => import('./nriComponent/NRIPlatformSection').then((mod) => ({ default: mod.NRIPlatformSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const NRISolutionsSection = dynamic(() => import('./nriComponent/NRISolutionsSection').then((mod) => ({ default: mod.NRISolutionsSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const NRIProcessSection = dynamic(() => import('./nriComponent/NRIProcessSection').then((mod) => ({ default: mod.NRIProcessSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

export function NRIContent() {
  const heroRef = useRef<HTMLDivElement>(null);
  const platformRef = useRef<HTMLDivElement>(null);
  const solutionsRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);

  useScrollReveal(heroRef, { triggerOnce: false, threshold: 0.12 });
  useScrollReveal(platformRef, { triggerOnce: false, threshold: 0.12 });
  useScrollReveal(solutionsRef, { triggerOnce: false, threshold: 0.12 });
  useScrollReveal(processRef, { triggerOnce: false, threshold: 0.12 });

  return (
    <Layout>
      <div ref={heroRef} className="scroll-reveal">
        <NRIHeroSection />
      </div>
      <div ref={platformRef} className="scroll-reveal-scale">
        <NRIPlatformSection />
      </div>
      <div ref={solutionsRef} className="scroll-reveal-right">
        <NRISolutionsSection />
      </div>
      <div ref={processRef} className="scroll-reveal">
        <NRIProcessSection />
      </div>
    </Layout>
  );
}