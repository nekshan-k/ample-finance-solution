import enUS from "../../messages/en-US.json";

export const locales = ["en-US", "en-GB", "hi", "id"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en-US";
export type Dictionary = typeof enUS;

export function toLocale(value: string): Locale {
  return locales.find((l) => l === value) ?? defaultLocale;
}

/** The visible URL never carries a locale prefix, but prerendered pathnames do. */
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(en-US|en-GB|hi|id)(?=\/|$)/, "") || "/";
}

type Tree = { [key: string]: unknown };
const isTree = (v: unknown): v is Tree => typeof v === "object" && v !== null && !Array.isArray(v);

/** Translated strings win; anything a locale lacks falls back to en-US. */
function merge<T>(base: T, over: unknown): T {
  if (!isTree(base) || !isTree(over)) return (over ?? base) as T;
  const out: Tree = { ...base };
  for (const key of Object.keys(over)) out[key] = merge(out[key], over[key]);
  return out as T;
}

export async function getDictionary(locale: string): Promise<Dictionary> {
  const l = toLocale(locale);
  if (l === defaultLocale) return enUS;
  return merge(enUS, (await import(`../../messages/${l}.json`)).default);
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}
export type PageProps = { params: { locale: string } };
