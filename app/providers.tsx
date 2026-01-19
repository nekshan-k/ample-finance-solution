import { ReactNode } from "react";
import { cookies } from "next/headers";
import { ClientProviders } from "@/app/ClientProviders";
import { defaultLocale, locales, type Locale } from "../i18n/config";

function getLocaleFromRequestCookies(): Locale {
  const cookieStore = cookies();
  const raw = cookieStore.get("NEXT_LOCALE")?.value as Locale | undefined;
  if (raw && locales.includes(raw)) return raw;
  return defaultLocale;
}

export async function Providers({ children }: { children: ReactNode }) {
  const locale = getLocaleFromRequestCookies();
  const messages = (await import(`../messages/${locale}.json`)).default;

  return (
    <ClientProviders locale={locale} messages={messages}>
      {children}
    </ClientProviders>
  );
}

