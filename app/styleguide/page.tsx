import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { AmplLogo } from '@/app/components/brand/AmplLogo';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { StyleguideSlider } from './StyleguideSlider';

/** Internal design-system reference. Never served in production builds. */
export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
};

const palette: Array<{ name: string; varName: string; hex: string; dark?: boolean }> = [
  { name: 'ink-950', varName: '--ink-950', hex: '#021313', dark: true },
  { name: 'ink-900', varName: '--ink-900', hex: '#05201F', dark: true },
  { name: 'ink-800', varName: '--ink-800', hex: '#092E2C', dark: true },
  { name: 'brand-700 · anchor', varName: '--brand-700', hex: '#005454', dark: true },
  { name: 'brand-600 · logo', varName: '--brand-600', hex: '#006969', dark: true },
  { name: 'brand-500', varName: '--brand-500', hex: '#0A807A', dark: true },
  { name: 'gold-400 · accent', varName: '--gold-400', hex: '#D4B367' },
  { name: 'gold-300', varName: '--gold-300', hex: '#E8CF8A' },
  { name: 'gold-100', varName: '--gold-100', hex: '#F5EBD2' },
  { name: 'mist', varName: '--mist', hex: '#F3F7F6' },
  { name: 'paper', varName: '--paper', hex: '#FFFFFF' },
  { name: 'stone-600 · text-2', varName: '--stone-600', hex: '#536663', dark: true },
];

const typeScale = [
  { cls: 'text-display', label: 'Display · 44→96', sample: 'AMPL-ify your money' },
  { cls: 'heading-h1', label: 'H1 · 36→72', sample: 'One platform for your savings' },
  { cls: 'heading-h2', label: 'H2 · 32→60', sample: 'Built as a unified system' },
  { cls: 'heading-h3', label: 'H3 · 22→32', sample: 'Discover loans that work for you' },
  { cls: 'heading-h4', label: 'H4 · 18→22', sample: 'Goal-Based Investing' },
  { cls: 'text-lead', label: 'Lead · 17→21', sample: 'Structure, allocate, and optimise your money.' },
  { cls: 'text-body', label: 'Body · 16→17', sample: 'Monitor and refine your financial decisions over time.' },
];

function Swatch({ name, varName, hex, dark }: (typeof palette)[number]) {
  return (
    <div className="overflow-hidden rounded-token-sm border">
      <div className="h-20" style={{ background: `rgb(var(${varName}))` }} />
      <div className="bg-card p-3 text-sm">
        <div className="font-semibold">{name}</div>
        <div className="tabular text-muted-foreground">{hex}</div>
        <div className="text-caption text-muted-foreground">{dark ? 'white text' : 'ink text'}</div>
      </div>
    </div>
  );
}

function ComponentRow() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="surface-card p-6">
        <p className="eyebrow mb-4">Buttons</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="hero" size="lg">
            Explore all Products <ArrowRight />
          </Button>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
        </div>
      </div>
      <div className="surface-card p-6">
        <p className="eyebrow mb-4">Inputs & slider</p>
        <div className="grid gap-4">
          <Input placeholder="Full name" aria-label="Full name" />
          <StyleguideSlider />
        </div>
      </div>
    </div>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main>
      <section data-tone="light" className="section-sm">
        <div className="container-content">
          <p className="eyebrow mb-4">AMPL design system · v1</p>
          <h1 className="text-display mb-6">Tokens &amp; components</h1>
          <p className="text-lead max-w-prose">
            Internal reference. Light sections carry clarity; ink sections carry the premium moments.
          </p>
        </div>
      </section>

      <section data-tone="mist" className="section-sm">
        <div className="container-content">
          <h2 className="heading-h3 mb-8">Logo (traced vector)</h2>
          <div className="grid items-center gap-8 md:grid-cols-[2fr_1fr_1.5fr]">
            <div className="surface-card p-8 text-brand-600 dark:text-gold-400">
              <AmplLogo variant="lockup" className="w-full" />
            </div>
            <div className="surface-card p-8 text-brand-600 dark:text-gold-400">
              <AmplLogo variant="mark" className="mx-auto w-32" />
            </div>
            <div className="rounded-token-md bg-ink-950 p-8 text-gold-400">
              <AmplLogo variant="horizontal" className="w-full" />
            </div>
          </div>
        </div>
      </section>

      <section data-tone="light" className="section-sm">
        <div className="container-content">
          <h2 className="heading-h3 mb-8">Palette</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {palette.map((p) => (
              <Swatch key={p.name} {...p} />
            ))}
          </div>
        </div>
      </section>

      <section data-tone="light" className="section-sm">
        <div className="container-content">
          <h2 className="heading-h3 mb-8">Type scale — Bricolage Grotesque / Inter</h2>
          <div className="divide-y">
            {typeScale.map((t) => (
              <div key={t.cls} className="grid gap-2 py-6 md:grid-cols-[180px_1fr] md:items-baseline">
                <span className="text-caption text-muted-foreground">{t.label}</span>
                <span className={t.cls}>{t.sample}</span>
              </div>
            ))}
            <div className="grid gap-2 py-6 md:grid-cols-[180px_1fr] md:items-baseline">
              <span className="text-caption text-muted-foreground">Money · tabular</span>
              <span className="tabular font-display text-h2 font-bold">₹ 1,18,40,215.00</span>
            </div>
          </div>
        </div>
      </section>

      <section data-tone="light" className="section-sm">
        <div className="container-content">
          <h2 className="heading-h3 mb-8">Components on light</h2>
          <ComponentRow />
        </div>
      </section>

      <section data-tone="dark" className="section">
        <div className="container-content">
          <p className="eyebrow mb-4">Premium · ink section</p>
          <h2 className="heading-h2 mb-8">
            Components on <span className="gradient-text">dark</span>
          </h2>
          <ComponentRow />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {['Unified Financial View', 'Risk & Protection Balance', 'Continuous Optimisation'].map((t) => (
              <div key={t} className="surface-glass p-6">
                <h3 className="heading-h4 mb-2">{t}</h3>
                <p className="text-sm text-muted-foreground">Glass card with gradient hairline border.</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
