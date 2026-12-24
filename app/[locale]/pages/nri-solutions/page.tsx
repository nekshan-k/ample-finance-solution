import { Building2, CircleDollarSign, FileCheck2, Globe, LayoutPanelTop, LineChart, LockKeyhole, ShieldPlus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Steps } from "@/components/ui/blocks";

export const metadata: Metadata = {
  title: "AMPL Wealth | Loans, Investments & Insurance in One Place",
  description: "Simplify your financial decisions with a unified platform for loans, investments, and insurance. Built for clarity, control, and long-term growth.",
};

const capabilities = [
  { icon: FileCheck2, title: "NRI-compliant solutions", text: "Products and processes aligned with regulatory requirements for NRIs" },
  { icon: Globe, title: "Cross-border financial access", text: "Access and control your financial products in India from anywhere in the world" },
  { icon: LockKeyhole, title: "Secure and reliable platform", text: "Built with strong data protection and trusted financial partnerships" },
];

const solutions = [
  { icon: Building2, label: "Buy property in India with structured financing options" },
  { icon: LineChart, label: "Invest in India from abroad with compliant instruments" },
  { icon: ShieldPlus, label: "Secure your family with the right insurance solutions" },
  { icon: LayoutPanelTop, label: "Manage multiple financial products in one place" },
  { icon: CircleDollarSign, label: "Plan long-term wealth with a balanced approach" },
];

const steps = [
  { title: "Share your requirements", text: "Tell us your financial needs, goals, and preferences" },
  { title: "Get tailored solutions", text: "Receive options aligned to NRI regulations and your financial profile" },
  { title: "Complete the process digitally", text: "Submit documents and complete formalities from anywhere" },
  { title: "Manage everything in one place", text: "Track and manage your financial products through a unified platform" },
];

export default function NriPage() {
  return (
    <>
      <PageHero
        title="Financial Solutions for NRIs, Managing Money Across Borders."
        lead="Access loans, investments, and insurance in India through a unified platform designed for global users."
        crumbs={[{ label: "NRI Solutions" }]}
        actions={<ButtonLink href="#nri-solutions-overview">Explore NRI solutions</ButtonLink>}
        aside={<Image src="/maps/nri-routes.svg" alt="World map with routes from London, Toronto, Dubai, Singapore, Sydney and other cities to Mumbai" width={920} height={500} priority unoptimized className="h-auto w-full" />}
      />

      <Section title="Built for NRIs managing finances in India" lead="Access and manage your financial commitments in India through a structured platform designed for clarity, compliance, and control.">
        <Reveal variant="deal" className="grid gap-4 lg:grid-cols-3">
          {capabilities.map((c) => (
            <article key={c.title} className="panel p-6">
              <c.icon aria-hidden="true" className="h-7 w-7 text-link" />
              <h3 className="mt-4 text-lg">{c.title}</h3>
              <p className="mt-2 text-muted">{c.text}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section id="nri-solutions-overview" title="Solutions designed for your needs as an NRI" lead="From investing and property financing to protection and planning, access solutions aligned to your financial goals in India.">
        <Reveal as="ul" variant="tick" className="max-w-3xl space-y-3">
          {solutions.map((s) => (
            <li key={s.label} className="panel flex items-center gap-4 p-5 font-semibold">
              <s.icon aria-hidden="true" className="h-6 w-6 flex-none text-link" />
              {s.label}
            </li>
          ))}
        </Reveal>
        <p className="mt-6 max-w-2xl">AMPL is your one platform to manage all these financial needs with clarity and control.</p>
        <ButtonLink href="/pages/contact" className="mt-6">
          Speak to an NRI Advisor
        </ButtonLink>
      </Section>

      <Section title="How it works" lead="A simple 4-step process designed to help you manage your finances anywhere from the globe.">
        <Steps items={steps} />
      </Section>
    </>
  );
}
