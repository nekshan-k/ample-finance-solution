import { Heart, Shield, Target, TrendingUp } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Draft, Section } from "@/components/ui/Section";
import { CtaBand, Stats } from "@/components/ui/blocks";
import { getDictionary, type PageProps } from "@/lib/i18n";

export default async function AboutPage({ params }: PageProps) {
  const t = (await getDictionary(params.locale)).about;
  const values = [
    { icon: Target, ...t.values.customerFirst },
    { icon: Shield, ...t.values.transparency },
    { icon: Heart, ...t.values.trust },
    { icon: TrendingUp, ...t.values.innovation },
  ];
  const team = [
    { name: "Vikram Mehta", ...t.team.vikram },
    { name: "Priya Agarwal", ...t.team.priya },
    { name: "Rahul Sharma", ...t.team.rahul },
    { name: "Ananya Kapoor", ...t.team.ananya },
  ];

  return (
    <>
      <PageHero title={t.subtitle} lead={t.description} crumbs={[{ label: t.title }]} />

      <Section className="!pt-0">
        <Stats
          items={[
            { label: t.stats.investors.label, value: t.stats.investors.value },
            { label: t.stats.assets.label, value: <Money inr={5000000000} locale={params.locale} /> },
            { label: t.stats.partnerAmcs.label, value: t.stats.partnerAmcs.value },
            { label: t.stats.rating.label, value: t.stats.rating.value },
          ]}
        />
        <Draft className="mt-6" note="Figures, story and team to be confirmed by AMPL Wealth" />
      </Section>

      <Section title={t.story.title} lead={t.story.established}>
        <div className="max-w-2xl space-y-4 text-muted">
          <p>{t.story.para1}</p>
          <p>{t.story.para2}</p>
          <p>{t.story.para3}</p>
        </div>
      </Section>

      <Section>
        <Reveal variant="meet" className="grid gap-5 md:grid-cols-2">
          {[t.mission, t.vision].map((block) => (
            <article key={block.title} className="panel p-6 sm:p-10">
              <h2 className="text-2xl">{block.title}</h2>
              <p className="mt-4 text-muted">{block.description}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section title={`${t.values.title} ${t.values.highlight}`} lead={t.values.subtitle}>
        <Reveal variant="flip" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <article key={v.title} className="panel p-6">
              <v.icon aria-hidden="true" className="h-7 w-7 text-link" />
              <h3 className="mt-4 text-lg">{v.title}</h3>
              <p className="mt-2 text-sm text-muted">{v.desc}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section title={`${t.team.title} ${t.team.highlight}`} lead={t.team.subtitle} draft>
        <Reveal variant="deal" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <article key={member.name} className="panel p-6">
              <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-full bg-gold font-display text-lg font-bold text-night">
                {member.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
              <h3 className="mt-4 text-lg">{member.name}</h3>
              <p className="text-sm font-semibold text-link">{member.role}</p>
              <p className="mt-2 text-sm text-muted">{member.bio}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <CtaBand title={t.cta.title} text={t.cta.description}>
        <ButtonLink href="/pages/products" variant="gold">
          {t.cta.startInvesting}
        </ButtonLink>
        <ButtonLink href="/pages/contact" variant="onNight">
          {t.cta.contactUs}
        </ButtonLink>
      </CtaBand>
    </>
  );
}
