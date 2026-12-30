import { PieChart, Shield, Target, TrendingUp } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { Stats } from "@/components/ui/blocks";
import { guides } from "@/content/guides";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { SipCalculator } from "@/features/calculators/SipCalculator";
import { FundExplorer } from "@/features/funds/FundExplorer";
import { GuideSections } from "@/features/products/GuideSections";
import { getDictionary, type PageProps } from "@/lib/i18n";

const ways = [
  { icon: Target, name: "SIP", text: "Start investing with systematic investment plan", min: 500 },
  { icon: Shield, name: "ELSS Tax Saving", text: "Save tax under Section 80C up to ₹1.5 Lakh", min: 500 },
  { icon: TrendingUp, name: "Smart Combos", text: "Multi-asset allocation for balanced returns", min: 1000 },
  { icon: PieChart, name: "Asset Allocation", text: "Fixed asset allocation for long-term wealth", min: 1000 },
];

export default async function MutualFundsPage({ params }: PageProps) {
  const d = await getDictionary(params.locale);
  const locale = params.locale;

  return (
    <>
      <PageHero
        title="Invest in Top Mutual Funds"
        lead="Start your wealth creation journey with India's leading mutual funds. Invest in SIP, ELSS, and curated portfolios from 40+ AMCs."
        crumbs={[{ label: "Products", href: "/pages/products" }, { label: "Mutual Funds" }]}
        actions={
          <>
            <ButtonLink href="/pages/contact">Start SIP</ButtonLink>
            <ButtonLink href="#calculator" variant="secondary">
              Calculate Returns
            </ButtonLink>
          </>
        }
      />

      <Section className="!pt-0">
        <Stats
          items={[
            { label: "Funds Available", value: "5,000+" },
            { label: "Min Investment", value: <Money inr={100} locale={locale} /> },
            { label: "AMC Partners", value: "40+" },
            { label: "Happy Clients", value: "20 Lakh+" },
          ]}
        />
        <Draft className="mt-6" note="Figures to be confirmed by AMPL Wealth" />
      </Section>

      <Section title="Ways to Invest" lead="Choose from multiple investment options tailored to your financial goals">
        <Reveal variant="deal" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ways.map((way) => (
            <article key={way.name} className="panel p-6">
              <way.icon aria-hidden="true" className="h-7 w-7 text-link" />
              <h3 className="mt-4 text-lg">{way.name}</h3>
              <p className="mt-2 text-sm text-muted">{way.text}</p>
              <p className="mt-4 text-sm font-semibold text-accent">
                From <Money inr={way.min} locale={locale} />
              </p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section title="Top Performing Funds" lead="Invest in handpicked mutual funds with consistent track records">
        <FundExplorer />
        <Draft className="mt-6" note="Fund list, ratings and returns to be confirmed and dated by AMPL Wealth" />
      </Section>

      <Section id="calculator" title={d.calculator.heading} lead={d.calculator.description}>
        <SipCalculator t={d.calculator} locale={locale} />
      </Section>

      <Section title="Invest on the Go" lead="Download our app to access 5,000+ mutual funds from 40+ AMCs">
        <GetAppButton>Download App</GetAppButton>
      </Section>

      <GuideSections guide={guides.mutualFunds} cta={{ title: "Start Your Investment Journey", text: "Tell us your goal and time frame, and we will help you plan the first step.", label: "Start SIP" }} />
    </>
  );
}
