import type { Metadata } from "next";
import { arn, distributorStatement } from "@/content/legal";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = { title: "Regulatory" };

export default function Page() {
  return (
    <LegalPage title="Regulatory" lead="Registration details for AMPL Wealth.">
      <p>{distributorStatement}</p>
      <p className="font-semibold">AMFI Registered · {arn}</p>
    </LegalPage>
  );
}
