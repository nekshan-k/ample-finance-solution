import { type ComponentType } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, Activity, Car, Home,
  LineChart, PiggyBank, Landmark, CandlestickChart, Layers,
  User, Briefcase, Building2 } from 'lucide-react';
import { Chapter } from './Chapter';
import { Reveal, Figure, Leader } from './primitives';
import { SipProof } from './SipProof';
import { EmiProof } from './EmiProof';

type Product = { name: string; promise: string; href: string; icon: ComponentType<{ className?: string }> };

function ProductRows({ items }: { items: Product[] }) {
  return (
    <ul>
      {items.map((p, idx) => (
        <li key={p.name} style={{ borderTop: '1px solid rgb(var(--dl-line) / 0.14)' }}>
          <Reveal i={idx}>
            <Link
              href={p.href}
              className="group flex items-center gap-4 py-4 transition-[gap] duration-300 hover:gap-5"
            >
              <span
                className="grid h-10 w-10 flex-none place-items-center rounded-full transition-colors"
                style={{ boxShadow: 'inset 0 0 0 1px rgb(var(--dl-line) / 0.22)' }}
              >
                <p.icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="dl-display block text-[0.95rem] tracking-wide">{p.name}</span>
                <span className="dl-muted mt-0.5 block text-sm">{p.promise}</span>
              </span>
              <ArrowUpRight
                className="h-5 w-5 flex-none opacity-40 transition-all group-hover:opacity-100"
                style={{ color: 'rgb(var(--dl-teal))' }}
                aria-hidden
              />
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/** A reused product image, framed as a plate in the poché wall with an annotation. */
function Plate({ src, alt, note }: { src: string; alt: string; note: string }) {
  return (
    <Reveal effect="right" className="dl-poche relative flex items-center justify-center rounded-[2px] p-8 sm:p-10">
      <div className="dl-shaft" aria-hidden />
      <Image
        src={src}
        alt={alt}
        width={560}
        height={560}
        sizes="(min-width: 1024px) 34rem, 80vw"
        className="relative h-auto w-full max-w-[22rem] object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,0.45)]"
      />
      <span className="absolute left-6 top-6">
        <Leader node>{note}</Leader>
      </span>
    </Reveal>
  );
}

/* ---------------------------------------------------------------- PROTECT */
const insurance: Product[] = [
  { name: 'Life insurance', promise: 'Replace an income the family counts on.', href: '/pages/products/insurance', icon: Heart },
  { name: 'Health insurance', promise: 'A hospital bill never becomes a loan.', href: '/pages/products/insurance', icon: Activity },
  { name: 'ULIP', promise: 'Protection and market growth in one plan.', href: '/pages/products/insurance', icon: Layers },
  { name: 'Motor insurance', promise: 'Cover for the car, settled fast.', href: '/pages/products/insurance', icon: Car },
  { name: 'Home insurance', promise: 'The roof itself, insured.', href: '/pages/products/insurance', icon: Home },
];

export function Protect() {
  return (
    <Chapter
      id="protect"
      numeral="I"
      kicker="Protect · the footing"
      title={<>Pour the footing<br />before you build up.</>}
      lead="Every structure starts below ground. Insurance is the part no one sees until the day it holds everything up — so we settle it first, sized to the family, not to a sales target."
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div>
          <Reveal className="mb-8 flex flex-wrap items-stretch gap-x-8 gap-y-5">
            {[
              { v: '₹2 Cr', l: 'Typical cover placed' },
              { v: '98.4%', l: 'Claims settled' },
              { v: '< 7 days', l: 'Median settlement' },
            ].map((s, i) => (
              <div key={s.l} className="flex items-stretch gap-8">
                {i > 0 && <span className="dl-rule-v" aria-hidden />}
                <div className="dl-stat">
                  <span className="dl-stat-num text-2xl"><Figure value={s.v} /></span>
                  <span className="dl-stat-label mt-1.5">{s.l}</span>
                </div>
              </div>
            ))}
          </Reveal>
          <ProductRows items={insurance} />
          <Reveal className="mt-7">
            <Link href="/pages/products/insurance" className="dl-link">
              See every policy <ArrowUpRight aria-hidden />
            </Link>
          </Reveal>
        </div>
        <Plate src="/HomePage/Insurrance.png" alt="AMPL insurance plans" note="Protect · the footing" />
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------- GROW */
const investments: Product[] = [
  { name: 'Mutual funds', promise: 'A monthly SIP that compounds while you sleep.', href: '/pages/products/mutual-funds', icon: LineChart },
  { name: 'Direct equity', promise: 'Own the businesses you believe in.', href: '/pages/products/direct-equity', icon: CandlestickChart },
  { name: 'Fixed deposit', promise: 'A floor of certainty under the portfolio.', href: '/pages/products/fixed-deposit', icon: PiggyBank },
  { name: 'Retirement (NPS)', promise: 'Fund the decades after the pay-cheque stops.', href: '/pages/products/retirement-planning', icon: Landmark },
  { name: 'Bonds & ETF', promise: 'Steady yield, spread wide.', href: '/pages/products/bonds-etf', icon: Layers },
];

export function Grow() {
  return (
    <Chapter
      id="grow"
      numeral="II"
      kicker="Grow · the compounding floors"
      title={<>Add a floor<br />every single month.</>}
      lead="This is where daylight does its work. A disciplined SIP turns small, regular deposits into storeys of wealth — move the sliders and watch the top floor rise."
    >
      <Reveal effect="clip" className="mb-12">
        <SipProof />
      </Reveal>

      <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <Plate src="/HomePage/Investment.png" alt="AMPL investment products" note="Grow · the floors" />
        <div>
          <ProductRows items={investments} />
          <Reveal className="mt-7">
            <Link href="/pages/products/mutual-funds" className="dl-link">
              Explore investments <ArrowUpRight aria-hidden />
            </Link>
          </Reveal>
        </div>
      </div>
    </Chapter>
  );
}

/* ---------------------------------------------------------------- ACHIEVE */
const loans: Product[] = [
  { name: 'Home loan', promise: 'The keys, years sooner than saving alone.', href: '/pages/products/loans', icon: Home },
  { name: 'Personal loan', promise: 'A bridge across a short gap.', href: '/pages/products/loans', icon: User },
  { name: 'Car loan', promise: 'Drive it home this month.', href: '/pages/products/loans', icon: Car },
  { name: 'Business loan', promise: 'Working capital that keeps pace.', href: '/pages/products/loans', icon: Briefcase },
  { name: 'Commercial property', promise: 'Buy the premises you rent today.', href: '/pages/products/loans', icon: Building2 },
];

export function Achieve() {
  return (
    <Chapter
      id="achieve"
      numeral="III"
      kicker="Achieve · the view"
      title={<>Reach the floor<br />with the view.</>}
      lead="A loan, used well, buys time — the home, the premises, the move — long before savings could. We compare the market so you climb on the cheapest rate, and a balance transfer can cut what you already owe."
    >
      <Reveal effect="clip" className="mb-12">
        <EmiProof />
      </Reveal>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div>
          <ProductRows items={loans} />
          <Reveal className="mt-7">
            <Link href="/pages/products/loans" className="dl-link">
              Compare every loan <ArrowUpRight aria-hidden />
            </Link>
          </Reveal>
        </div>
        <Plate src="/HomePage/home_loan.png" alt="AMPL home and property loans" note="Achieve · the view" />
      </div>
    </Chapter>
  );
}
