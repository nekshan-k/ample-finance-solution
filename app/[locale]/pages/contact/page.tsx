import { MapPin } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { contact } from "@/content/site";
import { ContactDetails } from "@/features/contact/ContactDetails";
import { ContactForm } from "@/features/contact/ContactForm";

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="We're Here to Help"
        lead="Whether you are exploring loans, investments, or insurance, our team is here to guide you with clarity and confidence."
        crumbs={[{ label: "Contact Us" }]}
      />

      <Section className="!pt-0" title="Tell us how we can help." lead="Share a few details and our team will get back to you shortly.">
        <div className="grid gap-6 lg:grid-cols-2">
          <ContactForm />
          <ContactDetails />
        </div>
      </Section>

      <Section title="Our Mumbai Office">
        <Reveal variant="zoom" className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <address className="max-w-xl not-italic text-muted">{contact.addressLines.join(" ")}</address>
            <a href={contact.mapsLink} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2">
              <MapPin aria-hidden="true" className="h-4 w-4" />
              View on Google Maps
            </a>
          </div>
          <iframe title="AMPL Wealth office location" src={contact.mapsEmbed} loading="lazy" className="h-80 w-full border-0 sm:h-96" />
        </Reveal>
      </Section>
    </>
  );
}
