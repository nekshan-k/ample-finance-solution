'use client';

import { Layout } from '@/app/components/layout/Layout';
import { Background } from './daylight/Background';
import { Scene } from './daylight/Scene';
import { Rail } from './daylight/Rail';
import { Hero } from './daylight/Hero';
import { Protect, Grow, Achieve } from './daylight/ChaptersTop';
import { Prove, Process, Faq, Act } from './daylight/ChaptersBottom';

/**
 * AMPL Wealth home — the "Daylight Section" long-scroll.
 * A cross-section of the financial house a household builds over a lifetime; a
 * shaft of gold daylight travels down it as you scroll, lighting one chapter at
 * a time: Protect → Grow → Achieve → Prove → Act. CSS-first motion (Scene).
 */
export function HomeContent() {
  return (
    <Layout>
      <div className="dl">
        <Background />
        <Rail />
        <Scene />
        <Hero />
        <Protect />
        <Grow />
        <Achieve />
        <Prove />
        <Process />
        <Faq />
        <Act />
      </div>
    </Layout>
  );
}
