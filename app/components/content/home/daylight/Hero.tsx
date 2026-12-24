'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowDown, ShieldCheck, Sprout, KeyRound, BadgeCheck, DoorOpen } from 'lucide-react';
import { Reveal, Figure, Leader } from './primitives';

const stations = [
  { id: 'protect', n: 'I', label: 'Protect', note: 'the footing', icon: ShieldCheck },
  { id: 'grow', n: 'II', label: 'Grow', note: 'the compounding floors', icon: Sprout },
  { id: 'achieve', n: 'III', label: 'Achieve', note: 'the view', icon: KeyRound },
  { id: 'prove', n: 'IV', label: 'Prove', note: 'the record', icon: BadgeCheck },
  { id: 'act', n: 'V', label: 'Act', note: 'the door', icon: DoorOpen },
];

export function Hero() {
  return (
    <header className="dl-hero relative pt-24 sm:pt-28 lg:pt-28">
      <div className="dl-wrap">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          {/* ---- Left margin: the brief ---- */}
          <div className="relative z-10 max-w-xl">
            <Reveal i={0}>
              <span className="dl-kicker">AMPL Wealth — one structure</span>
            </Reveal>
            <Reveal as="h1" i={1} className="dl-display mt-5 text-[clamp(2.5rem,1.3rem+4.6vw,4.6rem)]">
              A house for
              <br />
              your whole
              <br />
              <span style={{ color: 'rgb(var(--dl-teal))' }} className="dark:[color:rgb(var(--dl-gold))]">
                financial life.
              </span>
            </Reveal>
            <Reveal i={2}>
              <p className="dl-lead mt-6 max-w-md">
                Loans, investments and insurance under one roof — structured, lit and working
                together, so your money grows and stays protected over a lifetime.
              </p>
            </Reveal>

            <Reveal i={3} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/pages/products" className="dl-btn dl-btn--primary">
                Explore products <ArrowRight aria-hidden />
              </Link>
              <a href="#process" className="dl-btn dl-btn--ghost">
                How it works <ArrowDown aria-hidden />
              </a>
            </Reveal>

            <Reveal i={4} className="mt-10 flex items-stretch gap-5 sm:gap-7">
              {[
                { v: '₹1,800 Cr', l: 'Advised & deployed' },
                { v: '40,000+', l: 'Families served' },
                { v: '98.4%', l: 'Claims settled' },
              ].map((s, idx) => (
                <div key={s.l} className="flex items-stretch gap-5 sm:gap-7">
                  {idx > 0 && <span className="dl-rule-v" aria-hidden />}
                  <div className="dl-stat">
                    <span className="dl-stat-num text-[1.5rem] sm:text-[1.8rem]">
                      <Figure value={s.v} />
                    </span>
                    <span className="dl-stat-label mt-1.5">{s.l}</span>
                  </div>
                </div>
              ))}
            </Reveal>
            <Reveal i={5}>
              <p className="dl-meta-label mt-3 normal-case tracking-normal opacity-60">Illustrative figures.</p>
            </Reveal>
          </div>

          {/* ---- Right: the hero image, large and lit by daylight ---- */}
          <Reveal effect="right" i={2} className="relative">
            <HeroStage />
          </Reveal>
        </div>

        {/* ---- The chapter table of contents ---- */}
        <Reveal i={0} className="mt-14 lg:mt-20">
          <div className="dl-rule mb-5" />
          <nav aria-label="The five chapters" className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
            {stations.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="group flex items-start gap-3">
                <span className="dl-numeral text-[2.1rem] leading-none transition-colors group-hover:[-webkit-text-stroke-color:rgb(var(--dl-gold))]">
                  {s.n}
                </span>
                <span className="flex flex-col pt-1">
                  <span className="flex items-center gap-1.5">
                    <s.icon className="h-3.5 w-3.5" style={{ color: 'rgb(var(--dl-gold))' }} aria-hidden />
                    <span className="dl-display text-sm tracking-wide">{s.label}</span>
                  </span>
                  <span className="dl-meta-label mt-1 normal-case tracking-normal">{s.note}</span>
                </span>
              </a>
            ))}
          </nav>
        </Reveal>
      </div>
    </header>
  );
}

/** The hero product shot, large, floating in a pool of gold daylight. */
function HeroStage() {
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      {/* the daylight pool behind the device */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2"
        style={{ background: 'radial-gradient(50% 50% at 52% 42%, rgb(var(--dl-room) / 0.55), transparent 70%)', filter: 'blur(16px)' }}
      />
      <div className="dl-float relative">
        <Image
          src="/HomePage/Hero image.png"
          alt="The AMPL app — one plan for loans, investments and insurance"
          width={1280}
          height={960}
          priority
          sizes="(min-width: 1024px) 600px, 92vw"
          className="h-auto w-full object-contain drop-shadow-[0_34px_60px_rgba(2,19,19,0.28)]"
        />
      </div>

      {/* leader annotations tying the shot to the story */}
      <span className="absolute left-0 top-[8%] hidden sm:inline-flex">
        <Leader node>Protect · the footing</Leader>
      </span>
      <span className="absolute right-0 top-[40%] hidden sm:inline-flex">
        <Leader node>Grow · the floors</Leader>
      </span>

      {/* the time strip: dawn → a lifetime, filling with --sun */}
      <div className="mt-6 flex items-center gap-3">
        <span className="dl-tab text-[0.68rem] tracking-[0.12em]" style={{ color: 'rgb(var(--dl-gold))' }}>DAWN</span>
        <span className="relative h-[2px] flex-1 overflow-hidden rounded-full" style={{ background: 'rgb(var(--dl-line) / 0.18)' }}>
          <span
            className="absolute inset-y-0 left-0"
            style={{ width: 'calc(16% + var(--sun, 0) * 68%)', background: 'rgb(var(--dl-gold))', transition: 'width 0.5s linear' }}
          />
        </span>
        <span className="dl-tab text-[0.68rem] tracking-[0.12em] dl-muted">A LIFETIME</span>
      </div>
    </div>
  );
}
