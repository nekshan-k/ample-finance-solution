import { Car, CheckCircle2, Heart, Plane, Shield } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { Tips } from "@/components/ui/blocks";
import { guides } from "@/content/guides";
import { CoverCalculator } from "@/features/calculators/CoverCalculator";
import { GuideSections } from "@/features/products/GuideSections";
import { getDictionary, type PageProps } from "@/lib/i18n";

/* Partner names carried over from the previous page. Unverified. */
const partners = ["HDFC Ergo", "ICICI Lombard", "Star Health", "Max Life", "LIC", "Tata AIG", "Bajaj Allianz", "SBI Life"];

export default async function InsurancePage({ params }: PageProps) {
  const d = await getDictionary(params.locale);
  const t = d.insurancePage;
  const locale = params.locale;
  const money = (inr: number, decimals = 0) => <Money inr={inr} locale={locale} decimals={decimals} />;

  const plans = [
    { icon: Heart, ...t.health, coverage: money(10000000, 2), price: money(500), per: t.health.perMonth },
    { icon: Shield, ...t.term, coverage: money(20000000, 2), price: money(490), per: t.term.perMonth },
    { icon: Car, ...t.motor, coverage: t.motor.coverage, price: money(2500), per: t.motor.perYear },
    { icon: Plane, ...t.travel, coverage: t.travel.coverage, price: money(300), per: t.travel.perTrip },
  ];

  return (
    <>
      <PageHero
        title={`${t.title} ${t.titleHighlight}`}
        lead={t.subtitle}
        crumbs={[{ label: "Products", href: "/pages/products" }, { label: "Insurance" }]}
        actions={
          <>
            <ButtonLink href="/pages/contact">{t.getQuote}</ButtonLink>
            <ButtonLink href="#plans" variant="secondary">
              {t.comparePlans}
            </ButtonLink>
          </>
        }
      />

      <Section className="!pt-0">
        <h2 className="sr-only">Why insurance matters</h2>
        <Tips items={[t.why.protection, t.why.peace, t.why.asset, t.why.family].map((w) => ({ title: w.title, text: w.desc }))} />
      </Section>

      <Section id="calculator" title={d.insuranceCalculator.title} lead={d.insuranceCalculator.description}>
        <CoverCalculator t={d.insuranceCalculator} locale={locale} />
      </Section>

      <Section id="plans" title={`${t.choose} ${t.coverage}`} lead={t.chooseDesc}>
        <Reveal variant="deal" className="grid gap-5 lg:grid-cols-2">
          {plans.map((plan) => (
            <article key={plan.name} className="panel flex flex-col p-6 sm:p-8">
              <plan.icon aria-hidden="true" className="h-8 w-8 text-link" />
              <h3 className="mt-4">{plan.name}</h3>
              <p className="font-semibold text-accent">{plan.tagline}</p>
              <p className="mt-2 text-muted">{plan.desc}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {[plan.feature1, plan.feature2, plan.feature3, plan.feature4, plan.feature5].map((f) => (
                  <li key={f} className="flex gap-2">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-link" />
                    {f}
                  </li>
                ))}
              </ul>
              <dl className="mt-6 flex flex-wrap justify-between gap-4 rounded-sm bg-surface-2 p-4 text-sm">
                <div>
                  <dt className="text-muted">{t.coverageLabel}</dt>
                  <dd className="font-semibold tabular-nums">{plan.coverage}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t.startingAt}</dt>
                  <dd className="font-semibold tabular-nums">
                    {plan.price}
                    {plan.per}
                  </dd>
                </div>
              </dl>
              <ButtonLink href="/pages/contact" size="sm" className="mt-5">
                {t.getQuote}
                <span className="sr-only">: {plan.name}</span>
              </ButtonLink>
            </article>
          ))}
        </Reveal>
        <Draft className="mt-6" note="Cover amounts and prices to be confirmed by AMPL Wealth" />
      </Section>

      <Section title={t.partners}>
        <Reveal as="ul" variant="zoom" className="flex flex-wrap gap-2">
          {partners.map((p) => (
            <li key={p} className="rounded-full border bg-surface/80 px-4 py-2 text-sm" translate="no">
              {p}
            </li>
          ))}
        </Reveal>
        <Draft className="mt-6" note="Partner list to be confirmed by AMPL Wealth" />
      </Section>

      <GuideSections guide={guides.insurance} cta={{ title: t.appTitle, text: t.appDesc, label: t.getQuote }} />
    </>
  );
}
