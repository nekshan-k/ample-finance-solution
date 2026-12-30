import { Briefcase, Building, Car, Home, TrendingUp, Wallet } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { Stats, Tips } from "@/components/ui/blocks";
import { guides } from "@/content/guides";
import { EmiCalculator } from "@/features/calculators/EmiCalculator";
import { GuideSections } from "@/features/products/GuideSections";
import { getDictionary, type PageProps } from "@/lib/i18n";

/* Product facts carried over unchanged from the previous page. Unverified. */
const loans = [
  { icon: Wallet, name: "Personal Loan", tagline: "Quick funds for any personal need", text: "Get instant approval for personal loans with minimal documentation", roi: "10.85% - 24% p.a.", tenure: "Up to 60 Months", max: 4000000, partner: "HDFC Bank", features: ["Instant Approval", "Minimal Documentation", "Flexible Tenure", "No Collateral Required"] },
  { icon: Briefcase, name: "Business Loan", tagline: "Fuel your business growth", text: "Unsecured business loans for MSMEs with competitive rates", roi: "18% - 36% p.a.", tenure: "12 - 36 Months", max: 2500000, partner: "Protium Finance", features: ["Quick Disbursement", "Minimal Documentation", "No Collateral", "CGTMSE Available"] },
  { icon: Home, name: "Home Loan", tagline: "Own your dream home", text: "Low interest home loans with easy financing options", roi: "8.5% - 11% p.a.", tenure: "Up to 30 Years", max: 10000000, partner: "SBI & HDFC", features: ["Low Interest Rates", "Long Tenure", "Tax Benefits", "Balance Transfer Available"] },
  { icon: Car, name: "Car Loan", tagline: "Drive your dream car home", text: "Affordable car loans with flexible repayment options", roi: "7.5% - 13% p.a.", tenure: "Up to 7 Years", max: 2000000, partner: "Multiple Banks", features: ["Up to 100% Funding", "Minimal Processing Fee", "Quick Approval", "New & Used Cars"] },
  { icon: Building, name: "Loan Against Property", tagline: "Unlock property value", text: "Leverage your property for business or personal needs", roi: "10.5% - 16% p.a.", tenure: "Up to 15 Years", max: 7500000, partner: "HDFC & Axis", features: ["Lower Interest Rates", "Higher Loan Amount", "Flexible End Use", "Long Tenure"] },
  { icon: TrendingUp, name: "Working Capital Loan", tagline: "Manage cash flow smoothly", text: "Short-term financing for day-to-day business operations", roi: "14% - 24% p.a.", tenure: "12 - 36 Months", max: 3000000, partner: "ABFL & Others", features: ["Quick Processing", "Flexible Repayment", "Overdraft Facility", "Minimal Documentation"] },
];

const why = [
  { title: "Quick Approval", text: "Get instant loan approvals within 24-48 hours with minimal documentation" },
  { title: "Competitive Rates", text: "Access loans at competitive interest rates from 100+ banks and NBFCs" },
  { title: "Fast Disbursal", text: "Quick loan disbursal ensuring timely access to funds when you need them" },
  { title: "Expert Support", text: "Dedicated relationship managers to guide you through the entire process" },
];

const partners = [
  "HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Kotak Mahindra Bank", "IndusInd Bank", "Yes Bank", "Federal Bank", "IDFC First Bank", "AU Small Finance Bank",
  "Bajaj Finance", "Tata Capital", "Poonawalla Fincorp", "Hero FinCorp", "L&T Finance", "IIFL Finance", "Aditya Birla Finance", "Shriram Finance", "Piramal Finance", "Protium Finance",
];

export default async function LoanProductsPage({ params }: PageProps) {
  const d = await getDictionary(params.locale);
  const locale = params.locale;

  return (
    <>
      <PageHero
        title="Smart Loans for Every Need"
        lead="Get instant approval on personal, business, home, and car loans from India's top banks and NBFCs with competitive interest rates."
        crumbs={[{ label: "Products", href: "/pages/products" }, { label: "Loans" }]}
        actions={
          <>
            <ButtonLink href="/pages/contact">Apply Now</ButtonLink>
            <ButtonLink href="#emi" variant="secondary">
              Calculate EMI
            </ButtonLink>
          </>
        }
      />

      <Section className="!pt-0">
        <Stats
          items={[
            { label: "Happy Customers", value: "24,000+" },
            { label: "Loan Disbursed", value: <Money inr={1152100000000} locale={locale} /> },
            { label: "Banks & NBFCs", value: "100+" },
            { label: "Office Locations", value: "40+" },
          ]}
        />
        <Draft className="mt-6" note="Figures to be confirmed by AMPL Wealth" />
      </Section>

      <Section title="Choose Your Loan Type" lead="Compare and apply for loans tailored to your specific financial needs with competitive rates">
        <Reveal variant="deal" className="grid gap-5 lg:grid-cols-2">
          {loans.map((loan) => (
            <article key={loan.name} className="panel p-6 sm:p-8">
              <loan.icon aria-hidden="true" className="h-8 w-8 text-link" />
              <h3 className="mt-4">{loan.name}</h3>
              <p className="font-semibold text-accent">{loan.tagline}</p>
              <p className="mt-2 text-muted">{loan.text}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 rounded-sm bg-surface-2 p-4 text-sm">
                {[
                  { label: "Interest Rate", value: loan.roi },
                  { label: "Max Amount", value: <Money inr={loan.max} locale={locale} /> },
                  { label: "Tenure", value: loan.tenure },
                  { label: "Partner", value: loan.partner },
                ].map((s) => (
                  <div key={s.label} className="min-w-0">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="break-words font-semibold tabular-nums">{s.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                {loan.features.map((f) => (
                  <li key={f} className="rounded-full border px-3 py-1">
                    {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/pages/contact" size="sm" className="mt-6">
                Apply Now<span className="sr-only">: {loan.name}</span>
              </ButtonLink>
            </article>
          ))}
        </Reveal>
        <Draft className="mt-6" note="Rates, limits and partners to be confirmed by AMPL Wealth" />
      </Section>

      <Section id="emi" title="Estimate your EMI">
        <EmiCalculator t={d.loanCalculator} locale={locale} />
      </Section>

      <Section title="Why AMPL">
        <Tips items={why} />
      </Section>

      <Section title="Our Lending Partners" lead="Partnered with 100+ leading banks and NBFCs across India">
        <Reveal as="ul" variant="zoom" className="flex flex-wrap gap-2">
          {partners.map((p) => (
            <li key={p} className="rounded-full border bg-surface/80 px-4 py-2 text-sm" translate="no">
              {p}
            </li>
          ))}
        </Reveal>
        <Draft className="mt-6" note="Partner list to be confirmed by AMPL Wealth" />
      </Section>

      <GuideSections guide={guides.loans} cta={{ title: "Ready to Get Started?", text: "Tell us what you need and our team will guide you through every step.", label: "Apply for Loan" }} />
    </>
  );
}
