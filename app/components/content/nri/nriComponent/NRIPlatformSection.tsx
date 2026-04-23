'use client';

import { FileCheck2, Globe, LockKeyhole } from 'lucide-react';
import { useTheme } from '@/app/context/ThemeContext';

const capabilities = [
  {
    icon: FileCheck2,
    title: 'NRI-compliant solutions',
    description: 'Products and processes aligned with regulatory requirements for NRIs',
  },
  {
    icon: Globe,
    title: 'Cross-border financial access',
    description: 'Access and control your financial products in India from anywhere in the world',
  },
  {
    icon: LockKeyhole,
    title: 'Secure and reliable platform',
    description: 'Built with strong data protection and trusted financial partnerships',
  },
];

export function NRIPlatformSection() {
  const { useGradient } = useTheme();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/55 via-background to-background py-20 sm:py-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-0 top-20 h-72 w-72 rounded-full bg-primary/6 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-success/8 blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            Structured for global access
          </span>
          <h2 className="heading-h2 mt-5 text-balance">
            Built for NRIs managing <span className={useGradient ? 'gradient-text' : 'solid-text'}>finances in India</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Access and manage your financial commitments in India through a structured platform designed for clarity, compliance, and control.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {capabilities.map((item, index) => (
            <div
              key={item.title}
              className="group relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/95 p-7 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card"
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/0 via-primary/70 to-success/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${useGradient ? 'gradient-primary text-primary-foreground' : 'solid-primary text-primary-foreground'}`}>
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="heading-h3 text-foreground">{item.title}</h3>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}