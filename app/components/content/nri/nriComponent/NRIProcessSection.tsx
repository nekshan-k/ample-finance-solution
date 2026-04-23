'use client';

import { ClipboardList, FileBadge2, FolderSync, ScanSearch } from 'lucide-react';
import { useTheme } from '@/app/context/ThemeContext';

const steps = [
  {
    number: '01',
    title: 'Share your requirements',
    description: 'Tell us your financial needs, goals, and preferences',
    icon: ScanSearch,
  },
  {
    number: '02',
    title: 'Get tailored solutions',
    description: 'Receive options aligned to NRI regulations and your financial profile',
    icon: ClipboardList,
  },
  {
    number: '03',
    title: 'Complete the process digitally',
    description: 'Submit documents and complete formalities from anywhere',
    icon: FileBadge2,
  },
  {
    number: '04',
    title: 'Manage everything in one place',
    description: 'Track and manage your financial products through a unified platform',
    icon: FolderSync,
  },
];

export function NRIProcessSection() {
  const { useGradient } = useTheme();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background via-secondary/45 to-background py-20 sm:py-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-12 top-12 h-64 w-64 rounded-full bg-primary/6 blur-3xl" />
        <div className="absolute bottom-0 right-12 h-72 w-72 rounded-full bg-success/8 blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            A coordinated digital journey
          </span>
          <h2 className="heading-h2 mt-5">How it works</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A simple 4-step process designed to help you manage your finances anywhere from the globe.
          </p>
        </div>

        <div className="relative mt-14 grid gap-6 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className="relative rounded-[1.75rem] border border-border/60 bg-card/95 p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card sm:p-7"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <span className="text-sm font-bold tracking-[0.28em] text-primary/70">{step.number}</span>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${useGradient ? 'gradient-primary text-primary-foreground' : 'solid-primary text-primary-foreground'}`}>
                  <step.icon className="h-5 w-5" />
                </div>
              </div>
              <h3 className="heading-h3 text-foreground">{step.title}</h3>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}