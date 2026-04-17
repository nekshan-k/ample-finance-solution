'use client';

import { 
  TrendingUp, 
  Shield, 
  PieChart, 
  Clock, 
  CreditCard,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useTheme } from '@/app/context/ThemeContext';

export function FeaturesSection() {
  const { useGradient } = useTheme();

  const features = [
    {
      icon: TrendingUp,
      title: "Unified Financial View",
      desc: "See your savings, investments, and protection in one connected view",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: Shield,
      title: "Risk & Protection Balance",
      desc: "Protect your wealth with the right coverage in place",
      color: "bg-success/10 text-success",
    },
    {
      icon: PieChart,
      title: "Continuous Optimisation",
      desc: "Monitor and refine your financial decisions over time",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: CreditCard,
      title: "Goal-Based Investing",
      desc: "Investment strategies built around defined financial objectives",
      color: "bg-success/10 text-success",
    },
    {
      icon: Clock,
      title: "Insights & Adjustments",
      desc: "Get insights and make informed financial decisions over time",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: ArrowRight,
      title: "Aligned Credit Decisions",
      desc: "Borrow in line with your overall financial strategy",
      color: "bg-success/10 text-success",
    },
  ];

  return (
    <section className="relative py-12 sm:py-16 bg-gradient-to-b from-secondary/60 via-background to-secondary/30 overflow-hidden">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-8 left-0 w-64 h-64 bg-primary/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-success/8 rounded-full blur-3xl" />
      </div>
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16 overflow-hidden">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide mb-4 border border-primary/20">
             One connected system
          </span>
          <h2 className="heading-h2 mb-4 break-words overflow-hidden">
            Built as a <span className={useGradient ? 'gradient-text' : 'solid-text'}>unified financial system</span>
          </h2>
          <p className="text-lg text-muted-foreground break-words overflow-hidden">
            Bring together savings, investments, and protection into one structured platform designed for better financial decisions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 overflow-hidden">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative bg-card/95 rounded-2xl p-6 sm:p-7 border border-border/60 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1.5 overflow-hidden"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 via-success/40 to-primary/60 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform flex-shrink-0`}>
                <feature.icon className="w-7 h-7 flex-shrink-0" />
              </div>
              <h3 className="heading-h3 font-semibold mb-3 text-foreground break-words overflow-hidden">
                {feature.title}
              </h3>
              <p className="text-muted-foreground mb-4 break-words overflow-hidden">
                {feature.desc}
              </p>
              {/* <Link href="/pages/products" className="inline-flex items-center gap-2 text-primary font-medium text-sm hover:gap-3 transition-all whitespace-nowrap flex-shrink-0">
                Learn More <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link> */}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

