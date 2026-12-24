import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export type TitledText = { title: string; text: string };

/** A real sequence, so it is numbered. */
export function Steps({ items }: { items: TitledText[] }) {
  return (
    <Reveal as="ol" variant="flip" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((step, i) => (
        <li key={step.title} className="panel p-6">
          <span aria-hidden="true" className="mb-5 grid h-10 w-10 place-items-center rounded-full bg-gold font-display text-lg font-bold text-night">
            {i + 1}
          </span>
          <h3 className="text-lg">{step.title}</h3>
          <p className="mt-2 text-muted">{step.text}</p>
        </li>
      ))}
    </Reveal>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <Reveal as="ul" variant="tick" className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check aria-hidden="true" className="mt-1 h-5 w-5 flex-none text-link" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </Reveal>
  );
}

export function Tips({ items }: { items: TitledText[] }) {
  return (
    <Reveal as="ul" variant="stack" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((tip) => (
        <li key={tip.title} className="border-t-2 border-gold pt-4">
          <h3 className="text-lg">{tip.title}</h3>
          <p className="mt-2 text-muted">{tip.text}</p>
        </li>
      ))}
    </Reveal>
  );
}

export function Stats({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="flex flex-col-reverse border-l-2 border-gold pl-4">
          <dt className="text-sm text-muted">{s.label}</dt>
          <dd className="break-words font-display text-2xl font-bold tabular-nums sm:text-3xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CtaBand({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="py-section">
      <div className="container-page">
        <Reveal variant="zoom">
          <div className="relative overflow-hidden rounded-lg bg-night px-6 py-12 text-night-on sm:px-12">
            <div aria-hidden="true" className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgb(var(--gold)/0.35),transparent)]" />
            <div className="relative max-w-2xl">
              <h2>{title}</h2>
              <p className="mt-4 text-lead text-night-on/80">{text}</p>
              <div className="mt-8 flex flex-wrap gap-3">{children}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
