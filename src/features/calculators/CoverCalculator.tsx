"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { formatCurrencyByCode } from "@/lib/currency";
import type { Dictionary } from "@/lib/i18n";
import {
  calculateHealthInsurance,
  calculateLifeInsurance,
  getInsuranceDefaults,
  type HealthInsuranceInput,
  type InsuranceType,
  type LifeInsuranceInput,
} from "@/lib/insurance";
import { useCurrencyCode } from "@/lib/useCurrency";
import { Headline, NumberField, ResultRow } from "./parts";

export function CoverCalculator({ t, locale }: { t: Dictionary["insuranceCalculator"]; locale: string }) {
  const [tab, setTab] = useState<InsuranceType>("life");
  const [life, setLife] = useState<LifeInsuranceInput>({ age: 0, annualIncome: 0, existingLiabilities: 0, existingCover: 0 });
  const [health, setHealth] = useState<HealthInsuranceInput>({ adults: 0, children: 0, ageOfEldest: 0, medicalInflation: 0 });
  const currency = useCurrencyCode();
  const money = (value: number) => formatCurrencyByCode(value, currency, locale, 0);

  const isLife = tab === "life";
  const result = isLife ? calculateLifeInsurance(life) : calculateHealthInsurance(health);
  const lifeDefaults = getInsuranceDefaults("life");
  const healthDefaults = getInsuranceDefaults("health");

  const lifeField = (name: keyof LifeInsuranceInput, label: string) => (
    <NumberField label={label} value={life[name]} placeholder={lifeDefaults[name]} onChange={(v) => setLife((p) => ({ ...p, [name]: v }))} />
  );
  const healthField = (name: keyof HealthInsuranceInput, label: string) => (
    <NumberField label={label} value={health[name]} placeholder={healthDefaults[name]} onChange={(v) => setHealth((p) => ({ ...p, [name]: v }))} />
  );

  return (
    <Tabs
      label={t.title}
      value={tab}
      onChange={setTab}
      tabs={[
        { value: "life", label: t.lifeTab },
        { value: "health", label: t.healthTab },
      ]}
    >
      <div className="panel grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <h3 className="text-xl">{isLife ? t.personalDetails : t.familyDetails}</h3>
          {isLife ? (
            <>
              {lifeField("age", t.yourAge)}
              {lifeField("annualIncome", t.annualIncome)}
              {lifeField("existingLiabilities", t.existingLiabilities)}
              {lifeField("existingCover", t.existingCover)}
            </>
          ) : (
            <>
              {healthField("adults", t.numberOfAdults)}
              {healthField("children", t.numberOfChildren)}
              {healthField("ageOfEldest", t.ageOfEldestMember)}
            </>
          )}
        </form>
        <div className="space-y-4">
          <h3 className="text-lg">{isLife ? t.coverageSummary : t.planSummary}</h3>
          <dl>
            {isLife ? (
              <>
                <ResultRow label={t.incomeReplacement} value={money(result.breakdown.baseCover)} />
                <ResultRow label={t.liabilityProtection} value={money(result.breakdown.liabilityAdj ?? 0)} />
              </>
            ) : (
              <ResultRow label={t.membersCovered} value={health.adults + health.children} />
            )}
            <ResultRow label={t.estimatedAnnualPremium} value={money(result.estimatedPremium)} />
          </dl>
          <Headline label={isLife ? t.recommendedLifeCover : t.recommendedHealthCover} value={money(result.recommendedCover)} />
          <ButtonLink href="/pages/contact" className="w-full">
            {isLife ? t.getQuotes : t.getHealthQuotes}
          </ButtonLink>
        </div>
      </div>
    </Tabs>
  );
}
