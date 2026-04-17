'use client';

import dynamic from "next/dynamic";
import { useRef } from "react";
import { Layout } from "@/app/components/layout/Layout";
import { HeroSection } from "./homeComponent/HeroSection";
import { useScrollReveal } from "@/app/hooks/useScrollReveal";

const FeaturesSection = dynamic(() => import("./homeComponent/FeaturesSection").then(mod => ({ default: mod.FeaturesSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const UnifiedSolutionsTabsSection = dynamic(() => import("./homeComponent/UnifiedSolutionsTabsSection").then(mod => ({ default: mod.UnifiedSolutionsTabsSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const CalculatorsSection = dynamic(() => import("./homeComponent/CalculatorsSection").then(mod => ({ default: mod.CalculatorsSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const TestimonialsSection = dynamic(() => import("./homeComponent/TestimonialsSection").then(mod => ({ default: mod.TestimonialsSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const AppDownloadSection = dynamic(() => import("./homeComponent/AppDownloadSection").then(mod => ({ default: mod.AppDownloadSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

export function HomeContent() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const unifiedSectionRef = useRef<HTMLDivElement>(null);
  const calculatorsRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const appDownloadRef = useRef<HTMLDivElement>(null);

  useScrollReveal(heroRef, { triggerOnce: false, threshold: 0.2 });
  useScrollReveal(unifiedSectionRef, { triggerOnce: false, threshold: 0.15 });
  useScrollReveal(calculatorsRef, { triggerOnce: false, threshold: 0.15 });
  useScrollReveal(appDownloadRef, { triggerOnce: false, threshold: 0.15 });
  useScrollReveal([featuresRef, testimonialsRef]);

  return (
    <Layout>
      <div ref={heroRef} className="scroll-reveal">
        <HeroSection />
      </div>
      <div ref={featuresRef} className="scroll-reveal">
        <FeaturesSection />
      </div>
      <div ref={unifiedSectionRef} className="scroll-reveal-scale">
        <UnifiedSolutionsTabsSection />
      </div>
      <div ref={calculatorsRef} className="scroll-reveal">
        <CalculatorsSection />
      </div>
      <div ref={testimonialsRef} className="scroll-reveal-right">
        <TestimonialsSection />
      </div>
      <div ref={appDownloadRef} className="scroll-reveal-scale">
        <AppDownloadSection />
      </div>
    </Layout>
  );
}
