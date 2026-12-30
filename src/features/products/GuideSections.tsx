import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Section } from "@/components/ui/Section";
import { Checklist, CtaBand, Steps, Tips } from "@/components/ui/blocks";
import type { Guide } from "@/content/guides";

/** Who it suits, how it works, documents, tips, FAQs and a closing call. */
export function GuideSections({ guide, cta }: { guide: Guide; cta: { title: string; text: string; label: string } }) {
  return (
    <>
      <Section title="Who it suits" draft>
        <Checklist items={guide.suits} />
      </Section>
      <Section title="How it works" draft>
        <Steps items={guide.steps} />
      </Section>
      <Section title="Documents you will need" lead="Exact requirements vary by provider and by your situation." draft>
        <Checklist items={guide.documents} />
      </Section>
      <Section title="Before you decide" draft>
        <Tips items={guide.tips} />
      </Section>
      <Section title="Common questions" draft>
        <Faq items={guide.faqs} />
      </Section>
      <CtaBand title={cta.title} text={cta.text}>
        <ButtonLink href="/pages/contact" variant="gold">
          {cta.label}
        </ButtonLink>
      </CtaBand>
    </>
  );
}
