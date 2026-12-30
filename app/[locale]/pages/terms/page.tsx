import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = { title: "Terms of Service", robots: { index: false, follow: true } };

export default function Page() {
  return <LegalPage title="Terms of Service" lead="The terms that apply to using this website and app." />;
}
