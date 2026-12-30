"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { formatCurrencyByCode } from "@/lib/currency";
import type { Dictionary } from "@/lib/i18n";
import { calculateBalanceTransfer, getBalanceTransferDefaults, type BalanceTransferInput, type LoanType } from "@/lib/loan";
import { useCurrencyCode } from "@/lib/useCurrency";
import { Headline, NumberField, ResultRow } from "./parts";

type Labels = Dictionary["loanCalculator"];

const empty: BalanceTransferInput = { loanAmount: 0, currentOutstanding: 0, currentROI: 0, totalTenure: 0, remainingTenure: 0, newROI: 0 };

export function BalanceTransferCalculator({ t, locale }: { t: Labels; locale: string }) {
  const [type, setType] = useState<LoanType>("home");
  const [input, setInput] = useState(empty);
  const currency = useCurrencyCode();
  const result = calculateBalanceTransfer(input);
  const placeholders = getBalanceTransferDefaults(type);
  const money = (value: number) => formatCurrencyByCode(value, currency, locale, 2);
  const field = (name: keyof BalanceTransferInput, label: string, step?: string) => (
    <NumberField label={label} step={step} value={input[name]} placeholder={placeholders[name]} onChange={(v) => setInput((prev) => ({ ...prev, [name]: v }))} />
  );

  return (
    <Tabs
      label={t.title}
      value={type}
      onChange={(next) => {
        setType(next);
        setInput(empty);
      }}
      tabs={[
        { value: "personal", label: t.personal },
        { value: "home", label: t.home },
        { value: "business", label: t.business },
      ]}
    >
      <div className="panel grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <h3 className="text-xl">{t.currentLoanDetails}</h3>
          {field("loanAmount", t.loanAmountRupees)}
          {field("currentOutstanding", t.currentOutstanding)}
          {field("currentROI", t.currentROI, "0.1")}
          {field("totalTenure", t.totalTenure)}
          {field("remainingTenure", t.remainingTenure)}
          <h3 className="pt-4 text-xl">{t.balanceTransferOptions}</h3>
          {field("newROI", t.newROI, "0.1")}
        </form>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-lg">{t.currentLoanSummary}</h3>
            <dl>
              <ResultRow label={t.emi} value={money(result.currentEMI)} />
              <ResultRow label={t.totalPayment} value={money(result.currentTotalPayment)} />
              <ResultRow label={t.totalInterest} value={money(result.currentTotalInterest)} />
              <ResultRow label={t.remainingInterest} value={money(result.currentRemainingInterest)} />
            </dl>
          </div>
          <div>
            <h3 className="mb-2 text-lg">{t.balanceTransferSummary}</h3>
            <dl>
              <ResultRow label={t.newEMI} value={money(result.newEMI)} />
              <ResultRow label={t.totalPayment} value={money(result.newTotalPayment)} />
              <ResultRow label={t.totalInterest} value={money(result.newTotalInterest)} />
            </dl>
          </div>
          <Headline label={t.totalInterestSaved} value={money(result.totalInterestSaved)} />
          <ButtonLink href="/pages/contact" className="w-full">
            {t.applyNow}
          </ButtonLink>
        </div>
      </div>
    </Tabs>
  );
}
