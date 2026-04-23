'use client';

import Link from 'next/link';
import { ArrowRight, Building2, ChevronRight, CircleDollarSign, HeartHandshake, LayoutPanelTop, LineChart, ShieldPlus } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { useTheme } from '@/app/context/ThemeContext';

const solutionPoints = [
  {
    icon: Building2,
    label: 'Buy property in India with structured financing options',
  },
  {
    icon: LineChart,
    label: 'Invest in India from abroad with compliant instruments',
  },
  {
    icon: ShieldPlus,
    label: 'Secure your family with the right insurance solutions',
  },
  {
    icon: LayoutPanelTop,
    label: 'Manage multiple financial products in one place',
  },
  {
    icon: CircleDollarSign,
    label: 'Plan long-term wealth with a balanced approach',
  },
];

export function NRISolutionsSection() {
  const { useGradient } = useTheme();

  return (
    <section id="nri-solutions-overview" className="relative overflow-hidden py-20 sm:py-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_left,_rgba(13,148,136,0.08),_transparent_34%),radial-gradient(circle_at_right,_rgba(34,197,94,0.08),_transparent_28%)]" />

      <div className="container mx-auto px-4">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="rounded-[2rem] border border-border/60 bg-card/90 p-8 shadow-soft backdrop-blur-sm sm:p-10">
            <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              Solutions across your India-linked goals
            </span>
            <h2 className="heading-h2 mt-5 text-balance">
              Solutions designed for your needs <span className={useGradient ? 'gradient-text' : 'solid-text'}>as an NRI</span>
            </h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground">
              From investing and property financing to protection and planning, access solutions aligned to your financial goals in India.
            </p>

            <div className="mt-8 rounded-[1.5rem] border border-primary/10 bg-primary/5 p-6">
              <div className="flex items-start gap-4">
                <div className={`mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${useGradient ? 'gradient-primary text-primary-foreground' : 'solid-primary text-primary-foreground'}`}>
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <p className="text-base leading-7 text-foreground">
                  AMPL is your one platform to manage all these financial needs with clarity and control.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button variant="hero" size="lg" asChild>
                <Link href="/pages/contact">
                  Speak to an NRI Advisor <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {solutionPoints.map((point, index) => (
              <div
                key={point.label}
                className="group flex items-center gap-4 rounded-[1.5rem] border border-border/60 bg-card/90 px-5 py-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card sm:px-6"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${index % 2 === 0 ? 'bg-primary/10 text-primary' : 'bg-success/10 text-success'}`}>
                  <point.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold leading-7 text-foreground sm:text-lg">{point.label}</h3>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}