'use client';

import { Layout } from '@/app/components/layout/Layout';
import { LoanCalculator } from '@/app/components/LoanCalculator';
import { useTranslations } from 'next-intl';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { 
  Home, 
  User, 
  Briefcase, 
  GraduationCap, 
  CheckCircle, 
  Clock, 
  Shield, 
  TrendingDown,
  FileText,
  CreditCard,
  Building,
  Smartphone
} from 'lucide-react';
import Link from 'next/link';

export default function LoansPage() {
  const t = useTranslations('loansPage');
  const tCommon = useTranslations('common');

  const loanTypes = [
    {
      icon: Home,
      name: t('home.name'),
      tagline: t('home.tagline'),
      description: t('home.desc'),
      features: [
        t('home.feature1'),
        t('home.feature2'),
        t('home.feature3'),
        t('home.feature4'),
        t('home.feature5'),
      ],
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: User,
      name: t('personal.name'),
      tagline: t('personal.tagline'),
      description: t('personal.desc'),
      features: [
        t('personal.feature1'),
        t('personal.feature2'),
        t('personal.feature3'),
        t('personal.feature4'),
        t('personal.feature5'),
      ],
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: Briefcase,
      name: t('business.name'),
      tagline: t('business.tagline'),
      description: t('business.desc'),
      features: [
        t('business.feature1'),
        t('business.feature2'),
        t('business.feature3'),
        t('business.feature4'),
        t('business.feature5'),
      ],
      gradient: 'from-orange-500 to-red-500',
    },
    {
      icon: GraduationCap,
      name: t('education.name'),
      tagline: t('education.tagline'),
      description: t('education.desc'),
      features: [
        t('education.feature1'),
        t('education.feature2'),
        t('education.feature3'),
        t('education.feature4'),
        t('education.feature5'),
      ],
      gradient: 'from-green-500 to-emerald-500',
    },
  ];

  const whyChooseUs = [
    {
      icon: Clock,
      title: t('why.quick.title'),
      description: t('why.quick.desc'),
    },
    {
      icon: TrendingDown,
      title: t('why.rates.title'),
      description: t('why.rates.desc'),
    },
    {
      icon: CheckCircle,
      title: t('why.flexible.title'),
      description: t('why.flexible.desc'),
    },
    {
      icon: Shield,
      title: t('why.secure.title'),
      description: t('why.secure.desc'),
    },
  ];

  const eligibilityRequirements = [
    t('eligibility.req1'),
    t('eligibility.req2'),
    t('eligibility.req3'),
    t('eligibility.req4'),
    t('eligibility.req5'),
  ];

  const documentsNeeded = [
    t('eligibility.doc1'),
    t('eligibility.doc2'),
    t('eligibility.doc3'),
    t('eligibility.doc4'),
    t('eligibility.doc5'),
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center justify-center px-4 py-1 mb-6 text-sm font-medium text-primary bg-primary/10 rounded-full">
              {t('tag')}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {t('title')}{' '}
              <span className="text-primary">{t('titleHighlight')}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {t('subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8">
                {t('applyNow')}
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8">
                {t('checkEligibility')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Loan Calculator Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <LoanCalculator />
        </div>
      </section>

      {/* Loan Types Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t('choose')} <span className="text-primary">{t('loanType')}</span>
            </h2>
            <p className="text-lg text-muted-foreground">{t('chooseDesc')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {loanTypes.map((loan, index) => {
              const Icon = loan.icon;
              return (
                <Card key={index} className="group hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg bg-gradient-to-br ${loan.gradient} text-white`}>
                        <Icon className="w-8 h-8" />
                      </div>
                    </div>
                    <CardTitle className="text-2xl mb-2">{loan.name}</CardTitle>
                    <CardDescription className="text-base font-medium text-primary">
                      {loan.tagline}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-6">{loan.description}</p>
                    <ul className="space-y-3 mb-6">
                      {loan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full group-hover:bg-primary/90" size="lg">
                      {t('details')}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-primary/10">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Eligibility Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t('eligibility.title')}
            </h2>
            <p className="text-lg text-muted-foreground">
              {t('eligibility.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  {t('eligibility.requirements')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {eligibilityRequirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  {t('eligibility.documents')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {documentsNeeded.map((doc, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-muted/30">
        <div className="container text-center">
          <p className="text-lg font-medium text-muted-foreground mb-8">
            {t('partners')}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            {[Building, Shield, CreditCard, Briefcase].map((Icon, index) => (
              <div
                key={index}
                className="flex items-center justify-center w-24 h-24 rounded-lg bg-background border"
              >
                <Icon className="w-12 h-12" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* App Download CTA */}
      <section className="py-16 md:py-24">
        <div className="container">
          <Card className="bg-gradient-to-r from-primary to-primary/80 text-white border-0">
            <CardContent className="py-12">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 text-center md:text-left">
                  <Smartphone className="w-12 h-12 mb-4 mx-auto md:mx-0" />
                  <h2 className="text-3xl md:text-4xl font-bold mb-4">
                    {t('appTitle')}
                  </h2>
                  <p className="text-lg text-white/90 mb-6">
                    {t('appDesc')}
                  </p>
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    {t('downloadApp')}
                  </Button>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-48 h-48 bg-white/10 rounded-2xl flex items-center justify-center">
                    <Smartphone className="w-24 h-24 text-white/40" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
