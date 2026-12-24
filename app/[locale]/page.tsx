import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { CtaBand, Steps, Tips } from "@/components/ui/blocks";
import { chapterNames, faqs, products, steps, tips } from "@/content/home";
import { EmiCalculator } from "@/features/calculators/EmiCalculator";
import { SipCalculator } from "@/features/calculators/SipCalculator";
import { ContactDetails } from "@/features/contact/ContactDetails";
import { ContactForm } from "@/features/contact/ContactForm";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { storyChapters } from "@/features/home/chapters";
import { Posters } from "@/features/home/posters";
import { Story } from "@/features/home/Story";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps) {
  const d = await getDictionary(params.locale);

  return (
    <>
      <Story chapters={storyChapters} names={chapterNames} posters={<Posters />} />

      <Section title="How it works" lead="Four steps, whichever of the three you are planning." draft>
        <Steps items={steps} />
      </Section>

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

      <section className="py-section">
        <div className="container-page grid items-center gap-8 lg:grid-cols-2">
          <Reveal variant="wipe">
            <h2>Living abroad, planning in India?</h2>
            <p className="mt-4 text-lead text-muted">Loans, investments and insurance for non-resident Indians, handled from wherever you are.</p>
            <ButtonLink href="/pages/nri-solutions" variant="secondary" className="mt-6">
              NRI Solutions
            </ButtonLink>
          </Reveal>
          <Reveal variant="zoom">
            <div className="panel p-3">
              <Image src="/maps/nri-routes.svg" alt="World map with routes from major cities abroad to India" width={920} height={500} unoptimized className="h-auto w-full" />
            </div>
          </Reveal>
        </div>
      </section>

      <Section title="Habits that protect your money" draft>
        <Tips items={tips} />
      </Section>

      <Section title="Questions, answered" draft>
        <Faq items={faqs} />
      </Section>

      <CtaBand title="Take AMPL Wealth with you" text="Scan the code or follow the store link to get the app.">
        <GetAppButton variant="gold">Get the app</GetAppButton>
      </CtaBand>

      <Section id="contact" title="Talk to us" lead="Share a few details and our team will get back to you shortly.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Suspense>
            <ContactForm />
          </Suspense>
          <ContactDetails />
        </div>
      </Section>
    </>
  );
}
