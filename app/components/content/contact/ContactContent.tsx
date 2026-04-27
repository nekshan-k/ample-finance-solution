'use client'

import { Layout } from "@/app/components/layout/Layout";
import { Button } from "@/app/components/ui/button";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock,
  Send,
  MessageSquare
} from "lucide-react";
import { useState, useRef } from "react";
import { useToast } from "@/app/hooks/use-toast";
import { useScrollReveal } from '@/app/hooks/useScrollReveal';

const officeAddress = [
  '12th FLOOR, UNIT NO. 1216,',
  'C WING, ONE BKC, G Block, Bandra Kurla Complex,',
  'Bandra East, Mumbai,',
  'Maharashtra 400051',
];

const officeLatitude = '19.0607';
const officeLongitude = '72.8691';
const officeCoordinates = `${officeLatitude},${officeLongitude}`;
const officeLabel = encodeURIComponent('AMPL Wealth Office');
const mapViewportCenter = '19.0596,72.8716';

const exactLocationLink = `https://www.google.com/maps/search/?api=1&query=${officeCoordinates}`;
const exactEmbedLink = `https://maps.google.com/maps?hl=en&q=${officeCoordinates}&ll=${mapViewportCenter}&z=17&t=m&output=embed`;

const supportTiles = [
  {
    icon: Mail,
    title: "Email Us",
    description: "Our team will respond within 24 hours.",
    value: "support@amplwealth.com",
    link: "mailto:support@amplwealth.com",
  },
  {
    icon: Phone,
    title: "Call Us",
    description: "Mon - Sat, 9 AM - 7 PM IST",
    value: "+91 86577 04944",
    link: "tel:+918657704944",
  },
  {
    icon: MapPin,
    title: "Visit Us",
    description: "12th FLOOR, 1216, C WING, ONE BKC, G Block, Bandra Kurla Complex, Mumbai.",
    value: "Open in Google Maps",
    link: exactLocationLink,
  },
  {
    icon: MessageSquare,
    title: "Live Chat",
    description: "Chat with our support team.",
    value: "Start a conversation",
    link: "mailto:support@amplwealth.com?subject=Live%20Chat%20Request",
  },
];

const supportHours = [
  'Monday - Friday: 9:00 AM - 7:00 PM IST',
  'Saturday: 10:00 AM - 4:00 PM IST',
  'Sunday: Closed',
];

export function ContactContent() {
  const { toast } = useToast();
  
  const heroRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useScrollReveal([heroRef, formRef, mapRef]);
  
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    emailAddress: "",
    requirement: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await new Promise(resolve => setTimeout(resolve, 1200));

    toast({
      title: "Message Sent",
      description: "Our team will connect shortly.",
    });

    setFormData({
      fullName: "",
      phoneNumber: "",
      emailAddress: "",
      requirement: "",
      message: "",
    });

    setIsSubmitting(false);
  };

  const handleChange = (e: any) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Layout>
      <section ref={heroRef} className="bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,248,252,0.94))] pt-24 dark:bg-[linear-gradient(180deg,rgba(2,6,23,0.98),rgba(15,23,42,0.94))] sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex rounded-full bg-[#e8f8fb] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#35b9cf]">
              Get In Touch
            </span>
            <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              We&apos;re Here to Help
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              Whether you are exploring loans, investments, or insurance, our team is here to guide you with clarity and confidence.
            </p>
          </div>
        </div>
      </section>

      <section ref={formRef} className="bg-[linear-gradient(180deg,rgba(245,248,252,0.94),rgba(255,255,255,1))] py-10 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,1))] sm:py-12 lg:pb-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">

            <div className="p-6 sm:p-8 lg:p-10">

              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
                  Tell us how we can help.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                  Share a few details and our team will get back to you shortly.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid sm:grid-cols-2 gap-4">
                  <input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Full Name" required className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground" />
                  <input name="emailAddress" value={formData.emailAddress} onChange={handleChange} placeholder="Email" required className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground" />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} placeholder="Phone" required className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground" />
                  <select name="requirement" value={formData.requirement} onChange={handleChange} required className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground">
                    <option value="">Select</option>
                    <option value="loan">Loan</option>
                    <option value="investment">Investment</option>
                    <option value="insurance">Insurance</option>
                  </select>
                </div>

                <textarea name="message" value={formData.message} onChange={handleChange} rows={5} placeholder="Message" className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground" />

                <Button type="submit" className="w-full bg-[#35b9cf] text-white">
                  {isSubmitting ? "Sending..." : "Send Message"}
                  <Send className="ml-2 w-4 h-4" />
                </Button>

              </form>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {supportTiles.map((tile) => (
                  <a key={tile.title} href={tile.link} className="rounded-[24px] border border-border bg-card p-5 transition-colors hover:border-primary/25">
                    <tile.icon className="h-5 w-5 text-[#35b9cf]" />
                    <p className="mt-4 font-semibold text-foreground">{tile.title}</p>
                    <p className="text-sm text-muted-foreground">{tile.description}</p>
                    <p className="text-sm text-[#35b9cf]">{tile.value}</p>
                  </a>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

<section ref={mapRef} className="py-8 sm:py-10">
  <div className="container mx-auto px-4">
          <div className="overflow-hidden rounded-[28px] border border-border bg-card/95">
      <div className="relative h-[320px] sm:h-[380px]">

        <iframe
          title="AMPL Wealth office location"
          src={exactEmbedLink}
          className="w-full h-full border-0"
          loading="lazy"
        />

        <div className="absolute left-3 top-3 z-10 w-[min(72%,252px)] rounded-[20px] border border-border/80 bg-background/95 p-3 backdrop-blur-sm sm:left-4 sm:top-4 sm:w-[min(60%,280px)] sm:p-3.5 md:w-[min(54%,300px)] lg:left-6 lg:top-6 lg:w-[min(92%,380px)] lg:rounded-[24px] lg:p-5">

          <div className="flex items-start gap-3">

            <div className="relative mt-1 flex h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#35b9cf]/40 animate-ping"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#35b9cf] lg:h-3 lg:w-3"></span>
            </div>

            <div className="flex-1">
              <h3 className="text-base font-semibold text-foreground lg:text-lg">
                Our Mumbai Office
              </h3>

              <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6 lg:hidden">
                One BKC, Bandra East, Mumbai
              </p>
              <p className="mt-1 hidden text-sm leading-6 text-muted-foreground lg:block">
                12th FLOOR, UNIT NO. 1216, C WING, ONE BKC, G Block, Bandra Kurla Complex, Bandra East, Mumbai
              </p>

              <a
                href={exactLocationLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[#35b9cf] sm:mt-3 sm:text-sm"
              >
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                View on Google Maps
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  </div>
</section>

    </Layout>
  );
}