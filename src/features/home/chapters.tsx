import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import type { TitledText } from "@/components/ui/blocks";
import { Reveal, type RevealVariant } from "@/components/ui/Reveal";
import { story } from "@/content/home";

type Product = {
  title: string;
  text: string;
  items: TitledText[];
  link: { label: string; href: string };
  tool: { label: string; href: string };
};

/** Loans, investments, insurance: the same shape, each with its own entrance. */
function ProductChapter({ chapter, variant }: { chapter: Product; variant: RevealVariant }) {
  return (
    <>
      <Reveal variant="wipe">
        <h2>{chapter.title}</h2>
        <p className="mt-4 text-lead text-muted">{chapter.text}</p>
      </Reveal>
      <Reveal as="ul" variant={variant} className="mt-6 space-y-2">
        {chapter.items.map((item) => (
          <li key={item.title} className="panel border-l-2 !border-l-gold px-4 py-3">
            <h3 className="text-base">{item.title}</h3>
            <p className="text-sm text-muted">{item.text}</p>
          </li>
        ))}
      </Reveal>
      <div className="mt-4 flex flex-wrap items-center gap-x-6">
        <Link href={chapter.link.href} className="link inline-flex min-h-11 items-center gap-2">
          {chapter.link.label} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
        <Link href={chapter.tool.href} className="link inline-flex min-h-11 items-center">
          {chapter.tool.label}
        </Link>
      </div>
    </>
  );
}

export const storyChapters = [
  <div key="start">
    <h1 className="text-display">{story.start.title}</h1>
    <p className="mt-4 max-w-md text-lead text-muted">{story.start.text}</p>
    <ul className="mt-6 flex flex-wrap gap-2">
      {story.start.jobs.map((job) => (
        <li key={job} className="rounded-full border border-accent/40 px-4 py-1.5 text-sm font-semibold">
          {job}
        </li>
      ))}
    </ul>
    <a href="#products" className="link mt-4 inline-flex min-h-11 items-center gap-2">
      Skip to products <ArrowDown aria-hidden="true" className="h-4 w-4" />
    </a>
  </div>,
  <ProductChapter key="loans" chapter={story.loans} variant="tick" />,
  <ProductChapter key="invest" chapter={story.invest} variant="flip" />,
  <ProductChapter key="protect" chapter={story.protect} variant="zoom" />,
  <div key="finale">
    <Reveal variant="wipe">
      <h2>{story.finale.title}</h2>
      <p className="mt-4 text-lead text-muted">{story.finale.text}</p>
    </Reveal>
    <Reveal as="ol" variant="stack" className="mt-6 space-y-4">
      {story.finale.steps.map((step, i) => (
        <li key={step.title} className="flex gap-4">
          <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-full bg-gold font-display font-bold text-night">
            {i + 1}
          </span>
          <span>
            <strong className="block">{step.title}</strong>
            <span className="text-sm text-muted">{step.text}</span>
          </span>
        </li>
      ))}
    </Reveal>
    <ButtonLink href={story.finale.cta.href} className="mt-8">
      {story.finale.cta.label}
    </ButtonLink>
  </div>,
];
