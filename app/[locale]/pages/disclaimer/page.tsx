import type { Metadata } from "next";
import { disclaimers } from "@/content/legal";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = { title: "Disclaimer" };

export default function Page() {
  return (
    <LegalPage title="Disclaimer" lead="Please read this before using the information on this website.">
      {disclaimers.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </LegalPage>
  );
}
