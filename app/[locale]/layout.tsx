import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { Backdrop } from "@/components/layout/Backdrop";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LiquidCursor } from "@/components/ui/LiquidCursor";
import { LogoReveal } from "@/components/ui/LogoReveal";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { display, displayRupee, sans, sansRupee } from "@/lib/fonts";
import { locales } from "@/lib/i18n";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F8F7" },
    { media: "(prefers-color-scheme: dark)", color: "#041615" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "AMPL Wealth | Loans, Investments & Insurance in One Place",
    template: "%s | AMPL Wealth",
  },
  description: "Simplify your financial decisions with a unified platform for loans, investments, and insurance. Built for clarity, control, and long-term growth.",
  keywords: ["investments", "mutual funds", "insurance", "loans", "SIP calculator", "wealth management", "financial planning"],
  authors: [{ name: "AMPL Wealth" }],
  creator: "AMPL Wealth",
  publisher: "AMPL Wealth",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "",
    title: "AMPL Wealth - Smart Investments Made Simple",
    description: "Your trusted partner for smart investments. Mutual funds, insurance, and loans all in one place.",
    siteName: "AMPL Wealth",
  },
  twitter: {
    card: "summary_large_image",
    title: "AMPL Wealth - Smart Investments Made Simple",
    description: "Your trusted partner for smart investments. Start investing today.",
  },
  icons: {
    icon: "/AmplLogo/Favicon%20Green.png",
    shortcut: "/AmplLogo/Favicon%20Green.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

/* Applies the saved theme before first paint. */
const themeScript = `(()=>{const d=document.documentElement;try{const q=new URLSearchParams(location.search).get('theme');if(q==='light'||q==='dark')localStorage.setItem('themePreference',q);const p=localStorage.getItem('themePreference');const l=p?null:localStorage.getItem('isDarkMode');d.classList.toggle('dark',p==='dark'||l==='true'||(p!=='light'&&l!=='false'&&matchMedia('(prefers-color-scheme: dark)').matches))}catch(e){d.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)}})()`;

export default function RootLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  return (
    <html lang={params.locale} className={`${sans.variable} ${display.variable} ${sansRupee.variable} ${displayRupee.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only z-50 rounded-full bg-action px-5 py-3 font-semibold text-action-on focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <LogoReveal />
        <Backdrop />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <RevealObserver />
        <LiquidCursor />
      </body>
    </html>
  );
}
