import Link from "next/link";
import type { ReactNode } from "react";
import { Draft } from "./Section";

export function PageHero({
  title,
  lead,
  crumbs,
  actions,
  aside,
  draft,
}: {
  title: string;
  lead: ReactNode;
  crumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
  aside?: ReactNode;
  draft?: boolean;
}) {
  return (
    <section className="pb-10 pt-8 sm:pt-12 lg:pb-16">
      <div className="container-page">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              {[{ label: "Home", href: "/" }, ...crumbs].map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.href ? (
                    <Link href={c.href} className="py-2 hover:text-link">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-text">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className={aside ? "grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]" : undefined}>
          <div className="max-w-3xl">
            <h1>
              <span className="headline-mask">
                <span>{title}</span>
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lead text-muted">{lead}</p>
            {draft && <Draft className="mt-4" />}
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}
