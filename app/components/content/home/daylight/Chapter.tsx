import { type ReactNode } from 'react';
import { Reveal } from './primitives';

type ChapterProps = {
  id: string;
  numeral: string;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** One storey of the house: a chapter the daylight beam lights as you reach it. */
export function Chapter({ id, numeral, kicker, title, lead, children, className = '' }: ChapterProps) {
  return (
    <section id={id} data-chapter={id} className={`dl-section ${className}`}>
      <div className="dl-wrap">
        <div className="relative">
          {/* ghosted storey numeral in the margin */}
          <span
            aria-hidden
            className="dl-numeral pointer-events-none absolute -top-6 right-0 select-none text-[clamp(4rem,10vw,9rem)] sm:-top-10"
          >
            {numeral}
          </span>

          <header className="relative max-w-2xl">
            <Reveal i={0}>
              <span className="dl-kicker">{kicker}</span>
            </Reveal>
            <Reveal as="h2" i={1} className="dl-display mt-5 text-[clamp(2rem,1.2rem+3vw,3.75rem)]">
              {title}
            </Reveal>
            {lead && (
              <Reveal i={2}>
                <p className="dl-lead mt-5">{lead}</p>
              </Reveal>
            )}
          </header>

          <div className="mt-12">{children}</div>
        </div>
      </div>
    </section>
  );
}
