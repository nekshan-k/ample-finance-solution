'use client';

import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-brand-700 text-white">
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10 ">
          <div >
          
<div>
            <h3 className="font-semibold text-lg mb-6 relative inline-block">
              Contact Us
              <span className="absolute left-0 -bottom-2 w-10 h-[2px] bg-gold-400"></span>
            </h3>
</div>
            <div className="space-y-5 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5" />
                <span>+91 86577 04944</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5" />
                <span>support@amplwealth.com</span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-1" />
                <p>
                  12th FLOOR, UNIT NO. 1216,<br />
                  C WING, ONE BKC, G Block,Bandra Kurla Complex,<br />
                  Bandra East, Mumbai,<br />
                  Maharashtra 400051
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-6 relative inline-block">
              Company
              <span className="absolute left-0 -bottom-2 w-10 h-[2px] bg-gold-400"></span>
            </h3>

            <ul className="space-y-3 text-sm">
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/">Home</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/about">About Us</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/contact">Contact</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="#">Resources</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-6 relative inline-block">
              Products
              <span className="absolute left-0 -bottom-2 w-10 h-[2px] bg-gold-400"></span>
            </h3>

            <ul className="space-y-3 text-sm">
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="#">NRI Solutions</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/products/insurance">Life Insurance</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/products/insurance">Health Insurance</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/loans">Personal Loan</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/loans">Home Loan</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/loans">Motor Vehicle Loan</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/products/mutual-funds">Mutual Funds</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/products">Investments</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-6 relative inline-block">
              Legal
              <span className="absolute left-0 -bottom-2 w-10 h-[2px] bg-gold-400"></span>
            </h3>

            <ul className="space-y-3 text-sm">
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="#">Terms of Service</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="/pages/privacy-policy">Privacy Policy</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="#">Disclaimer</Link></li>
              <li><Link className="transition-colors duration-base hover:text-gold-300" href="#">Regulatory</Link></li>
            </ul>
          </div>
        </div>

        <div className="text-center text-sm space-y-4 border-t border-white/20 pt-8">

          <p>
            AMPL Wealth Management Limited is an AMFI Registered Mutual Fund Distributor.
          </p>

          <p className="max-w-4xl mx-auto">
            Disclaimer: Mutual fund investments are subject to market risks. Please read the scheme information and other related documents carefully before investing. Past performance is not indicative of future returns. Please consider your specific investment requirements before choosing a fund, or designing a portfolio that suits your needs.
          </p>

          <p className="max-w-4xl mx-auto">
            AMPL Wealth makes no warranties or representations, express or implied, on products offered through the platform of AMPL Wealth. It accepts no liability for any damages or losses, however, caused, in connection with the use of, or on the reliance of its product or related services. Terms and conditions of the website are ap
          </p>

          <p>
            Investments in Securities markets are subject to market risks, read all the related documents carefully before investing.
          </p>

          <div className="flex items-center justify-center gap-10 pt-4">
            <div className="flex items-center gap-3">
              <Image src="/footer/amfi.png" alt="amfi" width={60} height={60} />
              <span>AMFI Registered<br />ARN - 172341</span>
            </div>

            <Image src="/footer/mutual.png" alt="mutual funds" width={180} height={60} />
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-6 text-xs text-white/70">
            <p>Copyright © 2025 by AMPL Wealth | All Rights Reserved</p>
            <p>Designed & Developed by AMPL Wealth</p>
          </div>

        </div>
      </div>
    </footer>
  );
}