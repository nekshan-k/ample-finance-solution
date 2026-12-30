import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, type RevealVariant } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { CtaBand } from "@/components/ui/blocks";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function ProductsPage({ params }: PageProps) {
  const t = (await getDictionary(params.locale)).productsPage;

  const groups: { title: string; lead: string; href: string; link: string; variant: RevealVariant; items: { name: string; desc: string; note: string }[] }[] = [
    {
      title: t.mutualFunds,
      lead: t.mutualFundsDesc,
      href: "/pages/products/mutual-funds",
      link: t.viewAllFunds,
      variant: "deal",
      items: [t.equityFunds, t.debtFunds, t.hybridFunds].map((f) => ({ name: f.name, desc: f.desc, note: `${t.expectedReturns}: ${f.returns} · ${t.riskLevel}: ${f.risk}` })),
    },
    {
      title: t.insuranceProducts,
      lead: t.insuranceDesc,
      href: "/pages/products/insurance",
      link: t.viewAllPlans,
      variant: "meet",
      items: [t.healthInsurance, t.termInsurance, t.motorInsurance, t.travelInsurance].map((p) => ({ name: p.name, desc: p.desc, note: p.coverage })),
    },
    {
      title: t.loanProducts,
      lead: t.loanProductsDesc,
      href: "/pages/loans",
      link: t.viewAllLoans,
      variant: "stack",
      items: [t.homeLoans, t.personalLoans, t.businessLoans, t.educationLoans].map((p) => ({ name: p.name, desc: p.desc, note: p.coverage })),
    },
  ];

  return (
    <>
      <PageHero title={`${t.title} ${t.titleHighlight}`} lead={t.subtitle} crumbs={[{ label: "Products" }]} />
      {groups.map((group) => (
        <Section key={group.title} title={group.title} lead={group.lead} className="!pt-0">
          <Reveal variant={group.variant} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {group.items.map((item) => (
              <article key={item.name} className="panel flex flex-col p-6">
                <h3 className="text-lg">{item.name}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{item.desc}</p>
                <p className="mt-4 text-sm font-semibold text-accent">{item.note}</p>
              </article>
            ))}
          </Reveal>
          <p className="mt-6">
            <Link href={group.href} className="link inline-flex min-h-11 items-center gap-2">
              {group.link} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </p>
          <Draft note="Return ranges and cover limits to be confirmed by AMPL Wealth" />
        </Section>
      ))}
      <CtaBand title={t.readyToStart} text={t.readyDesc}>
        <GetAppButton variant="gold">{t.downloadApp}</GetAppButton>
      </CtaBand>
    </>
  );
}
