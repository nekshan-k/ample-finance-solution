import { Plus } from "lucide-react";
import { Reveal } from "./Reveal";

export type FaqItem = { q: string; a: string };

/** Native disclosure: keyboard support and no JavaScript. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <Reveal variant="unfold" className="max-w-3xl space-y-3">
      {items.map((item) => (
        <details key={item.q} className="panel group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <Plus aria-hidden="true" className="h-5 w-5 flex-none text-link transition-transform duration-fast group-open:rotate-45" />
          </summary>
          <p className="px-5 pb-5 text-muted">{item.a}</p>
        </details>
      ))}
    </Reveal>
  );
}
