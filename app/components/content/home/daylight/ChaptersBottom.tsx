import { type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Plus, Quote, ShieldCheck, Compass, Hammer, Sun, Apple, Play } from 'lucide-react';
import { Chapter } from './Chapter';
import { Reveal, Figure, Leader } from './primitives';

/* ------------------------------------------------------------------ PROVE */
const record = [
  { v: '₹1,800 Cr', l: 'Advised & deployed' },
  { v: '40,000+', l: 'Families served' },
  { v: '30+', l: 'Regulated partners' },
  { v: '12 yrs', l: 'Average client tenure' },
];

const voices = [
  { quote: 'They set up the cover first, then the SIPs. Two years on, the home-loan transfer alone paid for the advice.', who: 'Ananya R.', where: 'Pune' },
  { quote: 'One dashboard for the loan, the funds and the family’s health plan. I stopped juggling five apps.', who: 'Imran S.', where: 'Dubai · NRI' },
  { quote: 'The claim was settled in four days. That is the whole reason I moved everything to AMPL.', who: 'Meera K.', where: 'Bengaluru' },
];

export function Prove() {
  return (
    <Chapter
      id="prove"
      numeral="IV"
      kicker="Prove · the record"
      title={<>The wall where<br />the work is kept.</>}
      lead="A structure is only as good as its record. Here are the numbers, the regulated partners we build with, and what the families inside the house actually say."
    >
      {/* numbers band */}
      <Reveal>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] lg:grid-cols-4"
          style={{ background: 'rgb(var(--dl-line) / 0.14)' }}>
          {record.map((s, i) => (
            <div key={s.l} className="bg-[rgb(var(--dl-room))] p-6 sm:p-8" style={{ ['--i' as string]: i } as CSSProperties}>
              <span className="dl-stat-num block text-[clamp(1.8rem,1.2rem+1.6vw,2.6rem)]" style={{ color: 'rgb(var(--dl-teal))' }}>
                <Figure value={s.v} />
              </span>
              <span className="dl-stat-label mt-2 block">{s.l}</span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* partners */}
      <Reveal className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5">
        <span className="dl-meta-label">Built with regulated partners</span>
        <span className="flex items-center gap-8 opacity-80">
          <Image src="/footer/amfi.svg" alt="AMFI registered" width={92} height={34} className="h-8 w-auto object-contain dark:brightness-0 dark:invert" />
          <Image src="/footer/mutual.svg" alt="Mutual Funds Sahi Hai" width={92} height={34} className="h-8 w-auto object-contain dark:brightness-0 dark:invert" />
        </span>
      </Reveal>

      {/* illustrative voices */}
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {voices.map((v, i) => (
          <Reveal key={v.who} i={i} className="dl-room-card flex flex-col gap-5 rounded-[2px] p-6">
            <Quote className="h-6 w-6" style={{ color: 'rgb(var(--dl-gold))' }} aria-hidden />
            <p className="flex-1 text-[0.98rem] leading-relaxed">{v.quote}</p>
            <div className="flex items-center justify-between">
              <span className="dl-display text-sm tracking-wide">{v.who}</span>
              <span className="dl-meta-label">{v.where}</span>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-5">
        <span className="dl-meta-label normal-case tracking-normal opacity-70">Illustrative voices — to be replaced with consented client quotes.</span>
      </Reveal>
    </Chapter>
  );
}

/* ---------------------------------------------------------------- PROCESS */
const steps = [
  { icon: Compass, t: 'Draw the plan', d: 'We map your income, goals and the people who depend on you — the brief for the whole structure.' },
  { icon: ShieldCheck, t: 'Pour the footing', d: 'Protection goes in first: health, life and the cover sized to your family, not a target.' },
  { icon: Hammer, t: 'Build the floors', d: 'SIPs, loans and deposits set up and automated — one plan, one app, working together.' },
  { icon: Sun, t: 'Keep it lit', d: 'We review as life changes — a raise, a baby, a move — and adjust the structure with you.' },
];

export function Process() {
  return (
    <Chapter
      id="process"
      numeral="—"
      kicker="How it works"
      title={<>Four moves, and<br />the house stands.</>}
      lead="No jargon, no twelve-step funnel. The way we build is the same for everyone — only the dimensions change."
      className="dl-poche"
    >
      <div className="dl-shaft" aria-hidden />
      <div className="relative grid gap-px overflow-hidden rounded-[2px] sm:grid-cols-2 lg:grid-cols-4"
        style={{ background: 'rgb(255 255 255 / 0.08)' }}>
        {steps.map((s, i) => (
          <Reveal key={s.t} i={i} className="relative flex flex-col gap-5 p-7 sm:p-8" style={{ background: 'rgb(var(--dl-poche))' }}>
            <div className="flex items-center justify-between">
              <s.icon className="h-7 w-7" style={{ color: 'rgb(var(--dl-gold))' }} aria-hidden />
              <span className="dl-tab text-sm" style={{ color: 'rgb(255 255 255 / 0.4)' }}>0{i + 1}</span>
            </div>
            <div>
              <h3 className="dl-display text-lg tracking-wide">{s.t}</h3>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'rgb(255 255 255 / 0.68)' }}>{s.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Chapter>
  );
}

/* -------------------------------------------------------------------- FAQ */
const faqs = [
  { q: 'Is AMPL one company or a marketplace?', a: 'One platform. You deal with AMPL, and behind it we place your money with regulated partners — AMFI-registered funds, licensed insurers and RBI-regulated lenders — so you get choice without juggling five relationships.' },
  { q: 'What does it cost to use AMPL?', a: 'Opening an account, the calculators and the planning are free. Where a product carries a fee or commission, it is disclosed before you commit — never buried.' },
  { q: 'Can NRIs use AMPL?', a: 'Yes. NRIs invest, insure and manage India-side loans through the same app, with the paperwork and repatriation handled for you.' },
  { q: 'Is my money and data safe?', a: 'Your investments sit with regulated custodians in your own name, never pooled with ours. Data is encrypted in transit and at rest, and we never sell it.' },
  { q: 'Do I have to move everything at once?', a: 'No. Most families start with one floor — usually protection or a single SIP — and add the rest as trust builds. The structure grows at your pace.' },
];

export function Faq() {
  return (
    <Chapter
      id="faq"
      numeral="—"
      kicker="Before you ask"
      title={<>The questions<br />everyone asks.</>}
    >
      <div className="mx-auto max-w-3xl">
        {faqs.map((f, i) => (
          <Reveal key={f.q} i={i}>
            <details className="dl-acc group" style={{ borderTop: '1px solid rgb(var(--dl-line) / 0.16)' }}>
              <summary className="flex items-center justify-between gap-6 py-5">
                <span className="dl-display text-[1.05rem] tracking-wide">{f.q}</span>
                <Plus className="dl-acc-sign h-5 w-5 flex-none" style={{ color: 'rgb(var(--dl-teal))' }} aria-hidden />
              </summary>
              <div className="dl-acc-body">
                <div className="dl-acc-inner">
                  <p className="dl-muted pb-6 pr-10 leading-relaxed">{f.a}</p>
                </div>
              </div>
            </details>
          </Reveal>
        ))}
      </div>
    </Chapter>
  );
}

/* -------------------------------------------------------------------- ACT */
const APP_URL = 'https://AMPLfinance.app/download';

export function Act() {
  return (
    <section id="act" data-chapter="act" className="dl-section" style={{ paddingBottom: 'clamp(2.5rem, 1.5rem + 3vw, 4rem)' }}>
      <div className="dl-wrap">
        <div className="dl-poche relative overflow-hidden rounded-[3px]">
          <div className="dl-shaft" aria-hidden />
          <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:p-16">
            <div className="max-w-xl">
              <Reveal>
                <span className="dl-kicker" style={{ color: 'rgb(var(--dl-gold))' }}>Act · the door</span>
              </Reveal>
              <Reveal as="h2" i={1} className="dl-display mt-5 text-[clamp(2.2rem,1.4rem+3vw,4rem)]" style={{ color: 'rgb(var(--dl-on-poche))' }}>
                Step inside the
                <br />house you built.
              </Reveal>
              <Reveal i={2}>
                <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed" style={{ color: 'rgb(255 255 255 / 0.72)' }}>
                  Open the app, set the first floor — protection or a single SIP — and watch the daylight
                  move through the rest over the years.
                </p>
              </Reveal>
              <Reveal i={3} className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/pages/products" className="dl-btn dl-btn--primary">
                  Get started <ArrowRight aria-hidden />
                </Link>
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="dl-btn dl-btn--onpoche">
                  <Apple aria-hidden /> App Store
                </a>
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="dl-btn dl-btn--onpoche">
                  <Play aria-hidden /> Google Play
                </a>
              </Reveal>
              <Reveal i={4} className="mt-8 flex items-center gap-3">
                <span className="dl-rule-v" style={{ background: 'rgb(255 255 255 / 0.2)' }} aria-hidden />
                <span className="dl-tab text-sm" style={{ color: 'rgb(255 255 255 / 0.6)' }}>
                  Rated <span style={{ color: 'rgb(var(--dl-gold))' }}>4.8 / 5</span> by 12,000+ households
                </span>
              </Reveal>
            </div>

            <Reveal effect="right" className="relative mx-auto w-full max-w-[22rem]">
              <Image
                src="/HomePage/PhoneGetApp.png"
                alt="The AMPL mobile app"
                width={560}
                height={760}
                sizes="(min-width: 1024px) 22rem, 70vw"
                className="relative h-auto w-full object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.5)]"
              />
              <span className="absolute right-0 top-6 hidden sm:inline-flex">
                <Leader node>One app · every floor</Leader>
              </span>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
