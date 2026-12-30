import { Briefcase, CheckCircle2, GraduationCap, Home, User } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Checklist, CtaBand, Tips } from "@/components/ui/blocks";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { BalanceTransferCalculator } from "@/features/calculators/BalanceTransferCalculator";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function LoansPage({ params }: PageProps) {
  const d = await getDictionary(params.locale);
  const t = d.loansPage;
  const types = [
    { icon: Home, ...t.home },
    { icon: User, ...t.personal },
    { icon: Briefcase, ...t.business },
    { icon: GraduationCap, ...t.education },
  ];

  return (
    <>
      <PageHero
        title={`${t.title} ${t.titleHighlight}`}
        lead={t.subtitle}
        crumbs={[{ label: t.tag }]}
        actions={
          <>
            <ButtonLink href="/pages/contact">{t.applyNow}</ButtonLink>
            <ButtonLink href="#eligibility" variant="secondary">
              {t.checkEligibility}
            </ButtonLink>
          </>
        }
      />

      <Section id="calculator" title={d.loanCalculator.title} lead={d.loanCalculator.description}>
        <BalanceTransferCalculator t={d.loanCalculator} locale={params.locale} />
      </Section>

      <Section title={`${t.choose} ${t.loanType}`} lead={t.chooseDesc}>
        <Reveal variant="deal" className="grid gap-5 md:grid-cols-2">
          {types.map((loan) => (
            <article key={loan.name} className="panel flex flex-col p-6 sm:p-8">
              <loan.icon aria-hidden="true" className="h-8 w-8 text-link" />
              <h3 className="mt-4">{loan.name}</h3>
              <p className="font-semibold text-accent">{loan.tagline}</p>
              <p className="mt-3 text-muted">{loan.desc}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {[loan.feature1, loan.feature2, loan.feature3, loan.feature4, loan.feature5].map((f) => (
                  <li key={f} className="flex gap-2">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-link" />
                    {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/pages/products/loans" variant="secondary" className="mt-6 self-start">
                {t.details}
                <span className="sr-only">: {loan.name}</span>
              </ButtonLink>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section>
        <Tips items={[t.why.quick, t.why.rates, t.why.flexible, t.why.secure].map((w) => ({ title: w.title, text: w.desc }))} />
      </Section>

      <Section id="eligibility" title={t.eligibility.title} lead={t.eligibility.subtitle}>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="panel p-6">
            <h3 className="mb-4">{t.eligibility.requirements}</h3>
            <Checklist items={[t.eligibility.req1, t.eligibility.req2, t.eligibility.req3, t.eligibility.req4, t.eligibility.req5]} />
          </div>
          <div className="panel p-6">
            <h3 className="mb-4">{t.eligibility.documents}</h3>
            <Checklist items={[t.eligibility.doc1, t.eligibility.doc2, t.eligibility.doc3, t.eligibility.doc4, t.eligibility.doc5]} />
          </div>
        </div>
        <p className="mt-6 text-muted">{t.partners}</p>
      </Section>

      <CtaBand title={t.appTitle} text={t.appDesc}>
        <GetAppButton variant="gold">{t.downloadApp}</GetAppButton>
        <ButtonLink href="/pages/contact" variant="onNight">
          {t.applyNow}
        </ButtonLink>
      </CtaBand>
    </>
  );
}
