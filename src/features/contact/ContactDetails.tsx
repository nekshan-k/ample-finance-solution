import { Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { contact } from "@/content/site";

const tiles = [
  { icon: Mail, title: "Email Us", text: "Our team will respond within 24 hours.", value: contact.email, href: `mailto:${contact.email}` },
  { icon: Phone, title: "Call Us", text: "Mon - Sat, 9 AM - 7 PM IST", value: contact.phone, href: contact.phoneHref },
  { icon: MapPin, title: "Visit Us", text: "12th FLOOR, 1216, C WING, ONE BKC, G Block, Bandra Kurla Complex, Mumbai.", value: "Open in Google Maps", href: contact.mapsLink },
  { icon: MessageSquare, title: "Live Chat", text: "Chat with our support team.", value: "Start a conversation", href: `mailto:${contact.email}?subject=Live%20Chat%20Request` },
];

export function ContactDetails({ hours = false }: { hours?: boolean }) {
  return (
    <Reveal variant="zoom" className="grid content-start gap-4 sm:grid-cols-2">
      {tiles.map((t) => (
        <a key={t.title} href={t.href} className="panel block min-w-0 p-5 transition-colors duration-fast hover:border-link">
          <t.icon aria-hidden="true" className="h-5 w-5 text-link" />
          <span className="mt-3 block font-semibold">{t.title}</span>
          <span className="block text-sm text-muted">{t.text}</span>
          <span className="mt-1 block break-words text-sm font-semibold text-link">{t.value}</span>
        </a>
      ))}
      {hours && (
        <div className="panel p-5 sm:col-span-2">
          <p className="flex items-center gap-2 font-semibold">
            <Clock aria-hidden="true" className="h-5 w-5 text-link" /> Support Hours
          </p>
          <ul className="mt-2 text-sm text-muted">
            {contact.hours.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </Reveal>
  );
}
