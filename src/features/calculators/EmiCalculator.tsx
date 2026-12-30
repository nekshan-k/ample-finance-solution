"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import type { Dictionary } from "@/lib/i18n";
import { calculateEMI, getLoanDefaults, getLoanLimits, type LoanType } from "@/lib/loan";
import { useMoney } from "@/lib/useCurrency";
import { Headline, RangeField, ResultRow, SplitBar } from "./parts";

type Labels = Dictionary["loanCalculator"];

export function EmiCalculator({ t, locale }: { t: Labels; locale: string }) {
  const [type, setType] = useState<LoanType>("home");
  return (
    <Tabs
      label={t.emi}
      value={type}
      onChange={setType}
      tabs={[
        { value: "home", label: t.home },
        { value: "personal", label: t.personal },
        { value: "business", label: t.business },
      ]}
    >
      {/* keyed so switching loan type starts from that type's defaults */}
      <EmiForm key={type} type={type} t={t} locale={locale} />
    </Tabs>
  );
}

function EmiForm({ type, t, locale }: { type: LoanType; t: Labels; locale: string }) {
  const defaults = getLoanDefaults(type);
  const limits = getLoanLimits(type);
  const [amount, setAmount] = useState(defaults.loanAmount);
  const [rate, setRate] = useState(defaults.interestRate);
  const [years, setYears] = useState(defaults.tenureYears);
  const money = useMoney(locale);
  const result = calculateEMI(amount, rate, years);

  return (
    <div className="panel grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
      <div className="space-y-6">
        <RangeField label={t.loanAmount} value={amount} min={limits.minAmount} max={limits.maxAmount} step={limits.minAmount} display={money(amount)} onChange={setAmount} />
        <RangeField label={t.interestRate} value={rate} min={limits.minRate} max={limits.maxRate} step={0.1} display={`${rate.toFixed(1)}%`} onChange={setRate} />
        <RangeField label={t.loanTenure} value={years} min={limits.minTenure} max={limits.maxTenure} step={1} display={`${years} ${years === 1 ? t.year : t.years}`} onChange={setYears} />
      </div>
      <div className="space-y-4">
        <Headline label={t.monthlyEMI} value={money(result.monthlyEMI)} />
        <dl>
          <ResultRow label={t.principalAmount} value={money(amount)} />
          <ResultRow label={t.totalInterest} value={money(result.totalInterest)} />
          <ResultRow label={t.totalPayment} value={money(result.totalPayment)} />
        </dl>
        <SplitBar first={(amount / result.totalPayment) * 100} />
        <p className="flex justify-between gap-2 text-sm text-muted">
          <span>{t.principal}</span>
          <span>{t.interest}</span>
        </p>
        <ButtonLink href="/pages/contact" className="w-full">
          {t.applyNow}
        </ButtonLink>
      </div>
    </div>
  );
}
