import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { CtaBand, Tips } from "@/components/ui/blocks";
import { faqs, services, steps, tips } from "@/content/home";
import { nriSolutions } from "@/content/nri";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { EmiCalculator } from "@/features/calculators/EmiCalculator";
import { SipCalculator } from "@/features/calculators/SipCalculator";
import { ContactDetails } from "@/features/contact/ContactDetails";
import { ContactForm } from "@/features/contact/ContactForm";
import { beatNames, storyBeats } from "@/features/home/beats";
import { NriPlanner } from "@/features/nri/NriPlanner";
import { Story } from "@/features/home/Story";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps) {
  const d = await getDictionary(params.locale);

  return (
    <>
      <Story beats={storyBeats} names={beatNames} />

      <Section id="services" title="Three things, done carefully">
        <Reveal variant="deal" className="grid gap-x-12 gap-y-14 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.name}>
              <h3 className="text-3xl text-link">{service.name}</h3>
              <p className="mt-3 text-muted">{service.text}</p>
              <ul className="mt-6 divide-y divide-line/15 border-y border-line/15">
                {service.items.map((item) => (
                  <li key={item.title}>
                    <Link href={item.href} className="group flex items-center justify-between gap-4 py-4">
                      <span>
                        <span className="block font-semibold group-hover:text-link">{item.title}</span>
                        <span className="block text-sm text-muted">{item.text}</span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="h-5 w-5 flex-none text-link transition-transform duration-fast group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>
        <Draft className="mt-8" />
      </Section>

      <Section title="How it works" draft>
        <Reveal as="ol" variant="stack" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-line/25 pt-5">
              <span aria-hidden="true" className="font-display text-5xl font-bold text-accent">
                {i + 1}
              </span>
              <h3 className="mt-3 text-lg">{step.title}</h3>
              <p className="mt-1 text-muted">{step.text}</p>
            </li>
          ))}
        </Reveal>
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

      <section className="on-world nri-sea py-section">
        <div className="container-page">
          <Reveal variant="wipe" className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <h2>Living abroad, planning in India?</h2>
              <p className="mt-4 max-w-xl text-lead text-muted">Loans, investments and insurance for non-resident Indians, from wherever you are.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/pages/contact">Speak to an NRI Advisor</ButtonLink>
              <ButtonLink href="/pages/nri-solutions" variant="secondary">
                NRI Solutions
              </ButtonLink>
            </div>
          </Reveal>
          <div className="mt-10">
            <NriPlanner />
          </div>
          <Reveal as="ul" variant="stack" className="mt-10 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
            {nriSolutions.map((label) => (
              <li key={label} className="border-t border-line/30 pt-4 font-semibold">
                {label}
              </li>
            ))}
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

      {/* required by the licence of the photo the silhouette in the story was cut from */}
      <p className="px-4 py-6 text-center text-xs text-muted">
        Story silhouette adapted from{" "}
        <a href="https://commons.wikimedia.org/wiki/File:Rain_Above_the_City_-_Flickr_-_skylerorking.jpg" className="underline" rel="noopener noreferrer" target="_blank">
          Rain Above the City
        </a>{" "}
        by Skyler King,{" "}
        <a href="https://creativecommons.org/licenses/by/2.0/" className="underline" rel="license noopener noreferrer" target="_blank">
          CC BY 2.0
        </a>
        .
      </p>
    </>
  );
}
