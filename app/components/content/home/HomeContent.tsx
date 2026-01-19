'use client';

import dynamic from "next/dynamic";
import { useRef } from "react";
import { Layout } from "@/app/components/layout/Layout";
import { HeroSection } from "./homeComponent/HeroSection";
import { useScrollReveal } from "@/app/hooks/useScrollReveal";

const FeaturesSection = dynamic(() => import("./homeComponent/FeaturesSection").then(mod => ({ default: mod.FeaturesSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

const TestimonialsSection = dynamic(() => import("./homeComponent/TestimonialsSection").then(mod => ({ default: mod.TestimonialsSection })), {
  loading: () => <div className="py-20 animate-pulse" />,
});

export function HomeContent() {
  const featuresRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);

  useScrollReveal([featuresRef, testimonialsRef]);

  return (
    <Layout>
      <HeroSection />
      <div ref={featuresRef} className="scroll-reveal">
        <FeaturesSection />
      </div>
      <div ref={testimonialsRef} className="scroll-reveal-right">
        <TestimonialsSection />
      </div>
    </Layout>
  );
}
