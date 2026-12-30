"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { fill, type Dictionary } from "@/lib/i18n";
import { useMoney } from "@/lib/useCurrency";
import { Headline, RangeField, ResultRow, SplitBar } from "./parts";

const MIN = 500;
const MAX = 100000;

export function SipCalculator({ t, locale }: { t: Dictionary["calculator"]; locale: string }) {
  const [monthly, setMonthly] = useState(27500);
  const [rate, setRate] = useState(17);
  const [years, setYears] = useState(10);
  const money = useMoney(locale);

  const r = rate / 12 / 100;
  const n = years * 12;
  const total = Math.round(r === 0 ? monthly * n : monthly * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)));
  const invested = monthly * n;
  const investedPct = (invested / total) * 100;

  return (
    <div className="panel grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
      <div className="space-y-6">
        <RangeField label={t.monthlyInvestment} value={monthly} min={MIN} max={MAX} step={500} display={money(monthly)} onChange={setMonthly} />
        <RangeField label={t.expectedReturn} value={rate} min={1} max={30} step={0.5} display={`${rate}%`} onChange={setRate} />
        <RangeField label={t.timePeriod} value={years} min={1} max={40} step={1} display={`${years} ${t.years}`} onChange={setYears} />
      </div>
      <div className="space-y-4">
        <Headline label={t.totalValue} value={money(total)} />
        <p className="text-sm text-muted">{fill(t.sipGrowth, { amount: money(monthly), years })}</p>
        <dl>
          <ResultRow label={t.totalInvestment} value={money(invested)} />
          <ResultRow label={t.estimatedReturns} value={money(total - invested)} />
        </dl>
        <SplitBar first={investedPct} />
        <p className="flex justify-between gap-2 text-sm text-muted">
          <span>{fill(t.investedPct, { percent: investedPct.toFixed(1) })}</span>
          <span>{fill(t.returnsPct, { percent: (100 - investedPct).toFixed(1) })}</span>
        </p>
        <ButtonLink href="/pages/contact" className="w-full">
          {t.startSIPNow}
        </ButtonLink>
      </div>
    </div>
  );
}
