'use client';

import { ArrowRight, Shield, TrendingUp, Home } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Reveal } from "@/app/components/motion/Reveal";
import { SplitTextReveal } from "@/app/components/motion/SplitTextReveal";
import { Parallax } from "@/app/components/motion/Parallax";
import { TiltCard } from "@/app/components/motion/TiltCard";

const products = [
  {
    name: "Loans",
    icon: Home,
    href: "/pages/loans",
    color: "from-brand-700 to-brand-500",
  },
  {
    name: "Investments",
    icon: TrendingUp,
    href: "/pages/products/mutual-funds",
    color: "from-gold-600 to-gold-400",
  },
  {
    name: "Insurance",
    icon: Shield,
    href: "/pages/products/insurance",
    color: "from-ink-900 to-ink-700 dark:from-ink-700 dark:to-ink-800 dark:ring-1 dark:ring-gold-400/40",
  },
];

/**
 * Hero. All text is server-rendered and visible without JS. On a full load the intro covers the
 * page, so the headline/cards are hidden on hydration and choreographed in as the intro reveals.
 */
export function HeroSection() {
  return (
    <section className="hero-bg hero-bg--home flex items-start overflow-hidden pt-28 pb-16 sm:pt-32 lg:min-h-[100svh] lg:items-center lg:pb-24">
      <div className="container-content">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <Reveal effect="fade" delay={0.05}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-4 py-2 text-xs font-medium text-highlight sm:text-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-600" />
                </span>
                <span>
                  <span className="shimmer-text font-semibold">AMPL-ify</span> your financial trajectory
                </span>
              </div>
            </Reveal>

            <SplitTextReveal as="h1" className="heading-h1 mb-6" delay={0.1}>
              One platform for your{" "}
              <span className="gradient-text">savings, investments</span>{" "}
              and{" "}
              <span className="gradient-text">protection</span>
            </SplitTextReveal>

            <Reveal effect="rise" delay={0.45} distance={20}>
              <p className="text-lead mx-auto mb-8 max-w-xl lg:mx-0">
                Structure, allocate, and optimise your money through a unified financial system designed for long-term growth and stability.
              </p>
            </Reveal>

            <Reveal stagger={0.08} delay={0.55} distance={28} className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
              {products.map((product) => (
                <Link key={product.name} href={product.href} className="group block rounded-token-md focus-visible:outline-offset-4">
                  <TiltCard max={7} glare className="surface-card h-full overflow-hidden p-4 text-center transition-shadow duration-base hover:shadow-token-float sm:p-6">
                    <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-token-sm bg-gradient-to-br ${product.color} shadow-token-sm transition-transform duration-slow ease-in-out-smooth group-hover:-translate-y-1 group-hover:rotate-[-6deg] sm:h-14 sm:w-14`}>
                      <product.icon className="h-6 w-6 text-white sm:h-7 sm:w-7" />
                    </div>
                    <h3 className="heading-h4 text-sm font-semibold text-foreground transition-colors group-hover:text-highlight sm:text-lg">
                      {product.name}
                    </h3>
                  </TiltCard>
                </Link>
              ))}
            </Reveal>

            <Reveal effect="rise" delay={0.75} distance={16} className="flex justify-center lg:justify-start">
              <Button variant="hero" size="lg" asChild>
                <Link href="/pages/products">
                  Explore all Products <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </Reveal>
          </div>

          <Reveal effect="scale" delay={0.3} duration={1.2} distance={48} className="relative">
            <Parallax speed={-40} mouse={14}>
              <TiltCard max={5} className="relative mx-auto max-w-[640px]">
                <Image
                  src="/HomePage/Hero image.png"
                  alt="AMPL hero image"
                  width={1280}
                  height={960}
                  priority
                  sizes="(min-width: 1024px) 640px, 92vw"
                  className="h-auto w-full object-contain drop-shadow-[0_30px_40px_rgba(2,19,19,0.18)]"
                />
              </TiltCard>
            </Parallax>
          </Reveal>
        </div>
      </div>

      {/* Scroll cue (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="text-caption uppercase tracking-[0.2em] text-muted-foreground">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-foreground/15">
          <span className="scroll-cue-dot absolute inset-x-0 top-0 h-1/2 bg-highlight" />
        </span>
      </div>
    </section>
  );
}
