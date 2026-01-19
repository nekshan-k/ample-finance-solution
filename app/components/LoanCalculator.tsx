'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Label } from '@/app/components/ui/label';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import {
  type LoanType,
  type BalanceTransferInput,
  type BalanceTransferResult,
  calculateBalanceTransfer,
  getBalanceTransferDefaults,
} from '@/app/lib/loanCalculator';
import { formatCurrencyByCode } from '@/app/lib/currency';
import { useCurrency } from '@/app/context/CurrencyContext';
import { useLanguage } from '@/app/context/LanguageContext';

export function LoanCalculator() {
  const t = useTranslations('loanCalculator');
  const { currency } = useCurrency();
  const { locale } = useLanguage();
  const [loanType, setLoanType] = useState<LoanType>('home');
  
  // Initialize with empty values (0 will be handled as empty in inputs)
  const [transferInput, setTransferInput] = useState<BalanceTransferInput>({
    loanAmount: 0,
    currentOutstanding: 0,
    currentROI: 0,
    totalTenure: 0,
    remainingTenure: 0,
    newROI: 0,
  });
  const [result, setResult] = useState<BalanceTransferResult | null>(null);

  // Get defaults for placeholders
  const placeholders = getBalanceTransferDefaults(loanType);

  useEffect(() => {
    // When loan type changes, reset inputs to empty
    // But calculate initial result with 0s/empty values which will be handled gracefully by calculation logic
    setTransferInput({
      loanAmount: 0,
      currentOutstanding: 0,
      currentROI: 0,
      totalTenure: 0,
      remainingTenure: 0,
      newROI: 0,
    });
    // Trigger calculation with 0s to show default view
    setResult(calculateBalanceTransfer({
      loanAmount: 0,
      currentOutstanding: 0,
      currentROI: 0,
      totalTenure: 0,
      remainingTenure: 0,
      newROI: 0,
    }));
  }, [loanType]);

  useEffect(() => {
    // Recalculate whenever inputs change
    const calculated = calculateBalanceTransfer(transferInput);
    setResult(calculated);
  }, [transferInput]);

  const handleInputChange = (field: keyof BalanceTransferInput, value: string) => {
    const numValue = parseFloat(value) || 0;
    setTransferInput((prev) => ({
      ...prev,
      [field]: numValue,
    }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <Card className="border-2">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center px-4 py-1 mb-4 text-sm font-medium text-primary bg-primary/10 rounded-full mx-auto">
            {t('tag')}
          </div>
          <CardTitle className="text-2xl md:text-3xl lg:text-4xl font-bold">
            {t('title')}
          </CardTitle>
          <CardDescription className="text-sm md:text-base lg:text-lg mt-2">
            {t('description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={loanType} onValueChange={(value) => setLoanType(value as LoanType)}>
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 mb-6 h-auto">
              <TabsTrigger value="personal" className="text-sm md:text-base py-2">
                {t('personal')}
              </TabsTrigger>
              <TabsTrigger value="home" className="text-sm md:text-base py-2">
                {t('home')}
              </TabsTrigger>
              <TabsTrigger value="business" className="text-sm md:text-base py-2">
                {t('business')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value={loanType}>
              {/* Mobile-first: Stack on mobile, grid on desktop */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Left Section: Current Loan Details */}
                <Card className="bg-muted/30">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg md:text-xl text-destructive">
                      {t('currentLoanDetails')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Loan Amount */}
                    <div className="space-y-2">
                      <Label htmlFor="loanAmount" className="text-sm font-semibold">
                        {t('loanAmountRupees')}
                      </Label>
                      <Input
                        id="loanAmount"
                        type="number"
                        placeholder={`e.g. ${placeholders.loanAmount}`}
                        value={transferInput.loanAmount || ''}
                        onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                        className="bg-background"
                      />
                    </div>

                    {/* Current Outstanding */}
                    <div className="space-y-2">
                      <Label htmlFor="currentOutstanding" className="text-sm font-semibold">
                        {t('currentOutstanding')}
                      </Label>
                      <Input
                        id="currentOutstanding"
                        type="number"
                        placeholder={`e.g. ${placeholders.currentOutstanding}`}
                        value={transferInput.currentOutstanding || ''}
                        onChange={(e) => handleInputChange('currentOutstanding', e.target.value)}
                        className="bg-background"
                      />
                    </div>

                    {/* Current ROI */}
                    <div className="space-y-2">
                      <Label htmlFor="currentROI" className="text-sm font-semibold">
                        {t('currentROI')}
                      </Label>
                      <Input
                        id="currentROI"
                        type="number"
                        step="0.1"
                        placeholder={`e.g. ${placeholders.currentROI}`}
                        value={transferInput.currentROI || ''}
                        onChange={(e) => handleInputChange('currentROI', e.target.value)}
                        className="bg-background"
                      />
                    </div>

                    {/* Total Tenure */}
                    <div className="space-y-2">
                      <Label htmlFor="totalTenure" className="text-sm font-semibold">
                        {t('totalTenure')}
                      </Label>
                      <Input
                        id="totalTenure"
                        type="number"
                        placeholder={`e.g. ${placeholders.totalTenure}`}
                        value={transferInput.totalTenure || ''}
                        onChange={(e) => handleInputChange('totalTenure', e.target.value)}
                        className="bg-background"
                      />
                    </div>

                    {/* Remaining Tenure */}
                    <div className="space-y-2">
                      <Label htmlFor="remainingTenure" className="text-sm font-semibold">
                        {t('remainingTenure')}
                      </Label>
                      <Input
                        id="remainingTenure"
                        type="number"
                        placeholder={`e.g. ${placeholders.remainingTenure}`}
                        value={transferInput.remainingTenure || ''}
                        onChange={(e) => handleInputChange('remainingTenure', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Right Section: Balance Transfer Options */}
                <div className="space-y-6">
                  {/* New ROI Input */}
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg md:text-xl text-destructive">
                        {t('balanceTransferOptions')}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <Label htmlFor="newROI" className="text-sm font-semibold">
                          {t('newROI')}
                        </Label>
                        <Input
                          id="newROI"
                          type="number"
                          step="0.1"
                          placeholder={`e.g. ${placeholders.newROI}`}
                          value={transferInput.newROI || ''}
                          onChange={(e) => handleInputChange('newROI', e.target.value)}
                          className="bg-background"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Results Display */}
                  {result && (
                    <>
                      {/* Current Loan Summary */}
                      <div className="space-y-3">
                        <h3 className="text-base md:text-lg font-bold">{t('currentLoanSummary')}</h3>
                        <div className="space-y-2 text-sm md:text-base">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('emi')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.currentEMI, currency, locale, 2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('totalPayment')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.currentTotalPayment, currency, locale, 2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('totalInterest')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.currentTotalInterest, currency, locale, 2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('remainingInterest')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.currentRemainingInterest, currency, locale, 2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Balance Transfer Summary */}
                      <div className="space-y-3">
                        <h3 className="text-base md:text-lg font-bold">{t('balanceTransferSummary')}</h3>
                        <div className="space-y-2 text-sm md:text-base">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('newEMI')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.newEMI, currency, locale, 2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('totalPayment')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.newTotalPayment, currency, locale, 2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">{t('totalInterest')}:</span>
                            <span className="font-semibold">
                              {formatCurrencyByCode(result.newTotalInterest, currency, locale, 2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Total Interest Saved - Highlighted */}
                      <Card className="bg-destructive/5 border-destructive/20">
                        <CardContent className="pt-6">
                          <div className="text-center space-y-2">
                            <p className="text-sm md:text-base font-medium text-muted-foreground">
                              {t('totalInterestSaved')}:
                            </p>
                            <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-destructive">
                              {formatCurrencyByCode(result.totalInterestSaved, currency, locale, 2)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Apply Now Button */}
                      <Button size="lg" className="w-full bg-destructive hover:bg-destructive/90 text-white">
                        {t('applyNow')}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
