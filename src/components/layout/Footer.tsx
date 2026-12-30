import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { arn, copyright, credit, disclaimers, distributorStatement } from "@/content/legal";
import { contact, footerColumns } from "@/content/site";

const heading = "mb-4 font-display text-lg font-bold text-gold";
const link = "inline-block py-1.5 text-night-on/80 hover:text-gold";

export function Footer() {
  return (
    <footer className="bg-night text-night-on">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <h2 className={heading}>Contact Us</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a href={contact.phoneHref} className={`${link} inline-flex items-center gap-3`}>
                  <Phone aria-hidden="true" className="h-4 w-4" />
                  {contact.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className={`${link} inline-flex items-center gap-3 break-all`}>
                  <Mail aria-hidden="true" className="h-4 w-4 flex-none" />
                  {contact.email}
                </a>
              </li>
              <li className="flex gap-3 text-night-on/80">
                <MapPin aria-hidden="true" className="mt-1 h-4 w-4 flex-none" />
                <address className="not-italic">
                  {contact.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </li>
            </ul>
          </div>
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={heading}>{column.title}</h2>
              <ul className="text-sm">
                {column.links.map((item) => (
                  <li key={item.name}>
                    <Link href={item.href} className={link} prefetch={false}>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 space-y-4 border-t border-night-on/20 pt-8 text-sm text-night-on/80">
          <p>{distributorStatement}</p>
          {disclaimers.map((text) => (
            <p key={text} className="max-w-5xl">
              {text}
            </p>
          ))}
          <div className="flex flex-wrap items-center gap-8 pt-4">
            <div className="flex items-center gap-3">
              <Image src="/footer/amfi.png" alt="AMFI" width={60} height={45} sizes="60px" className="h-auto w-[60px]" />
              <span>
                AMFI Registered
                <br />
                {arn}
              </span>
            </div>
            <Image src="/footer/mutual.png" alt="Mutual Funds Sahi Hai" width={180} height={48} sizes="180px" className="h-auto w-[180px]" />
          </div>
          <div className="flex flex-wrap justify-between gap-2 pt-6 text-xs">
            <p>{copyright}</p>
            <p>{credit}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
