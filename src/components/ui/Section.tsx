import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

export function Section({
  id,
  title,
  lead,
  draft,
  className,
  children,
}: {
  id?: string;
  title?: ReactNode;
  lead?: ReactNode;
  /** Marks newly written or unverified content that the owner must confirm. */
  draft?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("py-section", className)}>
      <div className="container-page">
        {title && (
          <Reveal variant="wipe" className="mb-10 max-w-2xl">
            <h2>{title}</h2>
            {lead && <p className="mt-4 text-lead text-muted">{lead}</p>}
            {draft && <Draft className="mt-4" />}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export function Draft({ className, note = "Draft content, to be confirmed by AMPL Wealth" }: { className?: string; note?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2 rounded-sm border border-dashed border-accent/60 px-3 py-1 text-xs font-semibold text-accent", className)}>
      {note}
    </p>
  );
}
