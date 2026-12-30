import type { ReactNode } from "react";
import { PageHero } from "@/components/ui/PageHero";
import { Draft, Section } from "@/components/ui/Section";
import { contact } from "@/content/site";

export function LegalPage({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <>
      <PageHero title={title} lead={lead} crumbs={[{ label: title }]} />
      <Section className="!pt-0">
        <div className="panel max-w-3xl space-y-4 p-6 sm:p-10">
          {children ?? (
            <>
              <Draft note="Text to be provided by AMPL Wealth" />
              <p>
                This document has not been published yet. For a copy or any question about it, write to{" "}
                <a className="link" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
                .
              </p>
            </>
          )}
        </div>
      </Section>
    </>
  );
}
