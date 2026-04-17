'use client';

import Link from 'next/link';
import { ArrowRight, BarChart3, Shield, Wallet } from 'lucide-react';
import { useTheme } from '@/app/context/ThemeContext';

type CalculatorGroup = {
  title: string;
  subtitle: string;
  items: string[];
  cta: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const calculatorGroups: CalculatorGroup[] = [
  {
    title: 'Investment Calculators',
    subtitle: 'Plan returns, growth, and long-term wealth strategies',
    items: ['SIP Calculator', 'Lump Sum Calculator', 'NPS Calculator', 'ULIP Calculator'],
    cta: 'Explore investment calculators',
    href: '/pages/products/mutual-funds',
    icon: BarChart3,
  },
  {
    title: 'Insurance Calculators',
    subtitle: 'Estimate coverage, premiums, and protection needs',
    items: ['Life Insurance Calculator', 'Term Insurance Calculator', 'Health Insurance Premium Calculator', 'Motor Insurance Calculator'],
    cta: 'Explore insurance calculators',
    href: '/pages/products/insurance',
    icon: Shield,
  },
  {
    title: 'Loan Calculators',
    subtitle: 'Understand EMIs, affordability, and repayment structure',
    items: ['EMI Calculator', 'Loan Eligibility Calculator', 'Affordability Calculator'],
    cta: 'Explore loan calculators',
    href: '/pages/loans',
    icon: Wallet,
  },
];

export function CalculatorsSection() {
  const { useGradient } = useTheme();

  return (
    <section className="relative py-16 sm:py-20 bg-gradient-to-b from-secondary/10 via-background to-secondary/10 overflow-hidden">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-16 right-0 w-72 h-72 bg-primary/10 blur-3xl rounded-full" />
        <div className="absolute -bottom-20 left-0 w-72 h-72 bg-secondary/70 blur-3xl rounded-full" />
      </div>
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide mb-4 border border-primary/20">
            Calculators
          </span>
          <h2 className="heading-h2 mb-4">
            Plan better with{' '}
            <span className={useGradient ? 'gradient-text' : 'solid-text'}>smart calculators</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Use our calculators to estimate, compare, and plan your financial decisions with clarity.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-5 sm:gap-6">
          {calculatorGroups.map((group) => (
            <div
              key={group.title}
              className="group rounded-2xl bg-card/95 border border-border/60 p-5 sm:p-6 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 border border-primary/20">
                <group.icon className="w-5 h-5" />
              </div>

              <h3 className="heading-h3 mb-2">{group.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{group.subtitle}</p>

              <ul className="space-y-2 mb-6">
                {group.items.map((item) => (
                  <li key={item} className="text-sm text-foreground">
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href={group.href}
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:gap-3 transition-all"
              >
                {group.cta} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
