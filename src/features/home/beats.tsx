import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { beats } from "@/content/home";

export const beatNames = beats.map((b) => b.name);

export const storyBeats = beats.map((beat, i) => {
  if (i === 0) {
    return [
      <h1 key="t">{beat.title}</h1>,
      <p key="p" className="text-lead text-muted">
        {beat.text}
      </p>,
      <div key="a" className="mt-6 flex items-end gap-5">
        <span aria-hidden="true" className="scroll-hint" />
        <a href="#services" className="link inline-flex min-h-11 items-center gap-2">
          Skip the story <ArrowDown aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>,
    ];
  }
  const last = i === beats.length - 1;
  return [
    <h2 key="t">{beat.title}</h2>,
    <p key="p" className="text-lead text-muted">
      {beat.text}
    </p>,
    <div key="a" className="mt-5">
      {last ? (
        <ButtonLink href={beat.href!}>{beat.link}</ButtonLink>
      ) : (
        <Link href={beat.href!} className="link inline-flex min-h-11 items-center gap-2">
          {beat.link} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      )}
    </div>,
  ];
});
