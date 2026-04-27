import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { Providers } from "./providers";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#006969' },
    { media: '(prefers-color-scheme: dark)', color: '#005454' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "AMPL Wealth | Loans, Investments & Insurance in One Place",
    template: "%s | AMPL Wealth"
  },
  description: "Simplify your financial decisions with a unified platform for loans, investments, and insurance. Built for clarity, control, and long-term growth.",
  keywords: ["investments", "mutual funds", "insurance", "loans", "SIP calculator", "wealth management", "financial planning"],
  authors: [{ name: "AMPL Wealth" }],
  creator: "AMPL Wealth",
  publisher: "AMPL Wealth",
  robots: {
    index: true,
    follow: true,
  },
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
    icon: '/AmplLogo/Favicon%20Green.png',
    shortcut: '/AmplLogo/Favicon%20Green.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeBootstrapScript = `
    (() => {
      try {
        const storedPreference = localStorage.getItem('themePreference');
        const legacyDarkMode = localStorage.getItem('isDarkMode');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const shouldUseDark = storedPreference === 'dark'
          || (storedPreference !== 'light' && storedPreference !== 'dark' && legacyDarkMode === 'true')
          || (storedPreference !== 'light' && storedPreference !== 'dark' && legacyDarkMode === null && prefersDark);

        document.documentElement.classList.toggle('dark', shouldUseDark);
      } catch (error) {
        document.documentElement.classList.toggle(
          'dark',
          window.matchMedia('(prefers-color-scheme: dark)').matches,
        );
      }
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

