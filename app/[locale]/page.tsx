import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { Tips } from "@/components/ui/blocks";
import { faqs, products, story, tips } from "@/content/home";
import { EmiCalculator } from "@/features/calculators/EmiCalculator";
import { SipCalculator } from "@/features/calculators/SipCalculator";
import { ContactDetails } from "@/features/contact/ContactDetails";
import { ContactForm } from "@/features/contact/ContactForm";
import { Posters } from "@/features/home/posters";
import { Story } from "@/features/home/Story";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps) {
  const d = await getDictionary(params.locale);

  const panels = [
    <div key="start">
      <h1 className="text-display">{story.start.title}</h1>
      <p className="mt-4 max-w-md text-lead text-muted">{story.start.text}</p>
      <a href="#products" className="link mt-3 inline-flex min-h-11 items-center gap-2">
        Skip to products <ArrowDown aria-hidden="true" className="h-4 w-4" />
      </a>
    </div>,
    ...[story.loans, story.invest, story.protect].map((scene) => (
      <div key={scene.title}>
        <h2>{scene.title}</h2>
        <p className="mt-4 max-w-md text-lead text-muted">{scene.text}</p>
        <Link href={scene.href} prefetch={false} className="link mt-3 inline-flex min-h-11 items-center gap-2">
          {scene.link} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    )),
    <div key="finale">
      <h2>{story.finale.title}</h2>
      <p className="mt-4 max-w-md text-lead text-muted">{story.finale.text}</p>
      <ButtonLink href={story.finale.href} prefetch={false} className="mt-6">
        {story.finale.cta}
      </ButtonLink>
    </div>,
  ];

  return (
    <>
      <Story panels={panels} posters={<Posters />} />

      {/* laid out only when near the screen; Suspense lets each widget hydrate in its own slice */}
      <div className="defer-sections">
        <Section id="products" title="What would you like to plan?">
          <Reveal variant="deal" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <Link key={p.name} href={p.href} className="panel group flex flex-col p-6 transition-colors duration-fast hover:border-link">
                <h3 className="text-lg">{p.name}</h3>
                <span className="mt-2 flex-1 text-sm text-muted">{p.text}</span>
                <ArrowRight aria-hidden="true" className="mt-4 h-5 w-5 text-link transition-transform duration-fast group-hover:translate-x-1" />
              </Link>
            ))}
          </Reveal>
          <Draft className="mt-6" />
        </Section>

        <Section id="sip-calculator" title={d.calculator.heading} lead={d.calculator.description}>
          <Reveal variant="meet">
            <div>
              <Suspense>
                <SipCalculator t={d.calculator} locale={params.locale} />
              </Suspense>
            </div>
          </Reveal>
        </Section>

        <Section id="emi-calculator" title="What would the EMI be?" lead="Move the sliders to see the monthly payment and the total cost of a loan.">
          <Suspense>
            <EmiCalculator t={d.loanCalculator} locale={params.locale} />
          </Suspense>
        </Section>

        <Section title="Habits that protect your money" draft>
          <Tips items={tips} />
        </Section>

        <Section title="Questions, answered" draft>
          <Faq items={faqs} />
        </Section>

        <Section id="contact" title="Talk to us" lead="Share a few details and our team will get back to you shortly.">
          <div className="grid gap-6 lg:grid-cols-2">
            <Suspense>
              <ContactForm />
            </Suspense>
            <ContactDetails />
          </div>
        </Section>
      </div>
    </>
  );
}
