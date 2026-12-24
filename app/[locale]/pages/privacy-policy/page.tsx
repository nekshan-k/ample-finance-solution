import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", robots: { index: false, follow: true } };

export default function Page() {
  return <LegalPage title="Privacy Policy" lead="How your information is collected, used and protected." />;
}
