'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Label } from '@/app/components/ui/label';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import {
  type InsuranceType,
  calculateLifeInsurance,
  calculateHealthInsurance,
  getInsuranceDefaults,
  type InsuranceResult
} from '@/app/lib/insuranceCalculator';
import { formatCurrencyByCode } from '@/app/lib/currency';
import { useCurrency } from '@/app/context/CurrencyContext';
import { useLanguage } from '@/app/context/LanguageContext';

export function InsuranceCalculator() {
  const t = useTranslations('insuranceCalculator');
  const { currency } = useCurrency();
  const { locale } = useLanguage();
  const [activeTab, setActiveTab] = useState<InsuranceType>('life');

  // State for Life Insurance
  const [lifeInput, setLifeInput] = useState({
    age: 0,
    annualIncome: 0,
    existingLiabilities: 0,
    existingCover: 0
  });

  // State for Health Insurance
  const [healthInput, setHealthInput] = useState({
    adults: 0,
    children: 0,
    ageOfEldest: 0,
    medicalInflation: 0
  });

  const [result, setResult] = useState<InsuranceResult | null>(null);

  // Defaults for placeholders
  const lifeDefaults = getInsuranceDefaults('life');
  const healthDefaults = getInsuranceDefaults('health');

  useEffect(() => {
    // Calculate result on change
    if (activeTab === 'life') {
       // Only calculate if we have some minimal input, or show 0s
       const res = calculateLifeInsurance(lifeInput);
       setResult(res);
    } else {
       const res = calculateHealthInsurance(healthInput);
       setResult(res);
    }
  }, [activeTab, lifeInput, healthInput]);

  // Reset inputs when tab changes? Maybe not necessary for two different unrelated tabs, 
  // but let's reset to clean if user wants that behavior. 
  // Actually LoanCalculator reset it because inputs were SHARED key-value pairs basically.
  // Here inputs are different. Let's keep state separate but clear result if needed.
  
  const handleLifeChange = (field: string, value: string) => {
    setLifeInput(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  const handleHealthChange = (field: string, value: string) => {
    setHealthInput(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto my-12">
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
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as InsuranceType)}>
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 mb-6 h-auto">
              <TabsTrigger value="life" className="text-sm md:text-base py-2">
                {t('lifeTab')}
              </TabsTrigger>
              <TabsTrigger value="health" className="text-sm md:text-base py-2">
                {t('healthTab')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="life">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Inputs */}
                <Card className="bg-muted/30">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg md:text-xl text-primary">
                      {t('personalDetails')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">{t('yourAge')}</Label>
                      <Input 
                        id="age" 
                        type="number" 
                        placeholder={`e.g. ${lifeDefaults.age}`}
                        value={lifeInput.age || ''}
                        onChange={(e) => handleLifeChange('age', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="annualIncome">{t('annualIncome')}</Label>
                      <Input 
                        id="annualIncome" 
                        type="number" 
                        placeholder={`e.g. ${lifeDefaults.annualIncome}`}
                        value={lifeInput.annualIncome || ''}
                        onChange={(e) => handleLifeChange('annualIncome', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="liabilities">{t('existingLiabilities')}</Label>
                      <Input 
                        id="liabilities" 
                        type="number" 
                        placeholder={`e.g. ${lifeDefaults.existingLiabilities}`}
                        value={lifeInput.existingLiabilities || ''}
                        onChange={(e) => handleLifeChange('existingLiabilities', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cover">{t('existingCover')}</Label>
                      <Input 
                        id="cover" 
                        type="number" 
                        placeholder={`e.g. ${lifeDefaults.existingCover}`}
                        value={lifeInput.existingCover || ''}
                        onChange={(e) => handleLifeChange('existingCover', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Result */}
                <div className="space-y-6">
                 {result && (
                    <>
                      <Card className="bg-muted/30">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg md:text-xl text-primary">
                            {t('coverageSummary')}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                           <div className="flex justify-between items-center text-sm md:text-base">
                              <span className="text-muted-foreground">{t('incomeReplacement')}:</span>
                              <span className="font-semibold">{formatCurrencyByCode(result.breakdown.baseCover, currency, locale, 0)}</span>
                           </div>
                           <div className="flex justify-between items-center text-sm md:text-base">
                              <span className="text-muted-foreground">{t('liabilityProtection')}:</span>
                              <span className="font-semibold">{formatCurrencyByCode(result.breakdown.liabilityAdj || 0, currency, locale, 0)}</span>
                           </div>
                           <div className="h-px bg-border my-2" />
                           <div className="flex justify-between items-center text-sm md:text-base">
                              <span className="text-muted-foreground">{t('estimatedAnnualPremium')}:</span>
                              <span className="font-semibold">{formatCurrencyByCode(result.estimatedPremium, currency, locale, 0)}</span>
                           </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-primary/5 border-primary/20">
                        <CardContent className="pt-6">
                          <div className="text-center space-y-2">
                            <p className="text-sm md:text-base font-medium text-muted-foreground">
                              {t('recommendedLifeCover')}:
                            </p>
                            <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary">
                              {formatCurrencyByCode(result.recommendedCover, currency, locale, 0)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                      
                       <Button size="lg" className="w-full text-white">
                        {t('getQuotes')}
                      </Button>
                    </>
                 )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="health">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Inputs */}
                <Card className="bg-muted/30">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg md:text-xl text-success">
                      {t('familyDetails')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="adults">{t('numberOfAdults')}</Label>
                      <Input 
                        id="adults" 
                        type="number" 
                        placeholder={`e.g. ${healthDefaults.adults}`}
                        value={healthInput.adults || ''}
                        onChange={(e) => handleHealthChange('adults', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="children">{t('numberOfChildren')}</Label>
                      <Input 
                        id="children" 
                        type="number" 
                        placeholder={`e.g. ${healthDefaults.children}`}
                        value={healthInput.children || ''}
                        onChange={(e) => handleHealthChange('children', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eldestAge">{t('ageOfEldestMember')}</Label>
                      <Input 
                        id="eldestAge" 
                        type="number" 
                        placeholder={`e.g. ${healthDefaults.ageOfEldest}`}
                        value={healthInput.ageOfEldest || ''}
                        onChange={(e) => handleHealthChange('ageOfEldest', e.target.value)}
                        className="bg-background"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Result */}
                <div className="space-y-6">
                 {result && (
                    <>
                      <Card className="bg-muted/30">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg md:text-xl text-success">
                            {t('planSummary')}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                           <div className="flex justify-between items-center text-sm md:text-base">
                              <span className="text-muted-foreground">{t('membersCovered')}:</span>
                              <span className="font-semibold">{(healthInput.adults || 0) + (healthInput.children || 0)}</span>
                           </div>
                           <div className="flex justify-between items-center text-sm md:text-base">
                              <span className="text-muted-foreground">{t('estimatedAnnualPremium')}:</span>
                              <span className="font-semibold">{formatCurrencyByCode(result.estimatedPremium, currency, locale, 0)}</span>
                           </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-success/5 border-success/20">
                        <CardContent className="pt-6">
                          <div className="text-center space-y-2">
                            <p className="text-sm md:text-base font-medium text-muted-foreground">
                              {t('recommendedHealthCover')}:
                            </p>
                            <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-success">
                              {formatCurrencyByCode(result.recommendedCover, currency, locale, 0)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                      
                       <Button size="lg" className="w-full bg-success hover:bg-success/90 text-white">
                        {t('getHealthQuotes')}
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
