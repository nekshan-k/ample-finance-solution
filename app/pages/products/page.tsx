"use client";

import { Layout } from "@/app/components/layout/Layout";
import Link from "next/link";
import { ArrowRight, TrendingUp, Shield, Heart, Car, Plane, Briefcase, Home, DollarSign } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { useTheme } from "@/app/context/ThemeContext";
import { useTranslations } from 'next-intl';

export default function Products() {
  const { useGradient } = useTheme();
  const t = useTranslations('productsPage');
  
  const mutualFundCategories = [
    {
      name: t('equityFunds.name'),
      description: t('equityFunds.desc'),
      returns: t('equityFunds.returns'),
      risk: t('equityFunds.risk'),
      icon: TrendingUp,
    },
    {
      name: t('debtFunds.name'),
      description: t('debtFunds.desc'),
      returns: t('debtFunds.returns'),
      risk: t('debtFunds.risk'),
      icon: Shield,
    },
    {
      name: t('hybridFunds.name'),
      description: t('hybridFunds.desc'),
      returns: t('hybridFunds.returns'),
      risk: t('hybridFunds.risk'),
      icon: Briefcase,
    },
  ];

  const insuranceProducts = [
    {
      name: t('healthInsurance.name'),
      description: t('healthInsurance.desc'),
      coverage: t('healthInsurance.coverage'),
      icon: Heart,
      color: "from-success to-success/70",
    },
    {
      name: t('termInsurance.name'),
      description: t('termInsurance.desc'),
      coverage: t('termInsurance.coverage'),
      icon: Shield,
      color: "from-primary to-primary/70",
    },
    {
      name: t('motorInsurance.name'),
      description: t('motorInsurance.desc'),
      coverage: t('motorInsurance.coverage'),
      icon: Car,
      color: "from-primary to-success",
    },
    {
      name: t('travelInsurance.name'),
      description: t('travelInsurance.desc'),
      coverage: t('travelInsurance.coverage'),
      icon: Plane,
      color: "from-success to-primary/70",
    },
  ];

  const loanProducts = [
    {
      name: t('homeLoans.name'),
      description: t('homeLoans.desc'),
      coverage: t('homeLoans.coverage'),
      icon: Home,
      color: "from-primary to-primary/70",
    },
    {
      name: t('personalLoans.name'),
      description: t('personalLoans.desc'),
      coverage: t('personalLoans.coverage'),
      icon: DollarSign,
      color: "from-success to-success/70",
    },
    {
      name: t('businessLoans.name'),
      description: t('businessLoans.desc'),
      coverage: t('businessLoans.coverage'),
      icon: Briefcase,
      color: "from-primary to-success",
    },
    {
      name: t('educationLoans.name'),
      description: t('educationLoans.desc'),
      coverage: t('educationLoans.coverage'),
      icon: TrendingUp,
      color: "from-success to-primary/70",
    },
  ];
  
  return (
    <Layout>
      <section className="pt-32 pb-20 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">
            {t('title')} <span className={useGradient ? "gradient-text" : "solid-text"}>{t('titleHighlight')}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                {t('investments')}
              </span>
              <h2 className="text-3xl font-bold">{t('mutualFunds')}</h2>
              <p className="text-muted-foreground mt-2">
                {t('mutualFundsDesc')}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/pages/products/mutual-funds">
                {t('viewAllFunds')} <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {mutualFundCategories.map((category) => (
              <div
                key={category.name}
                className="bg-card rounded-2xl p-8 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <category.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                <p className="text-muted-foreground mb-6">{category.description}</p>
                <div className="flex gap-6">
                  <div>
                    <p className="text-lg font-bold text-success">{category.returns}</p>
                    <p className="text-xs text-muted-foreground">{t('expectedReturns')}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">{category.risk}</p>
                    <p className="text-xs text-muted-foreground">{t('riskLevel')}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-block px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium mb-4">
                {t('protection')}
              </span>
              <h2 className="text-3xl font-bold">{t('insuranceProducts')}</h2>
              <p className="text-muted-foreground mt-2">
                {t('insuranceDesc')}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/pages/products/insurance">
                {t('viewAllPlans')} <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {insuranceProducts.map((product) => (
              <div
                key={product.name}
                className="bg-card rounded-2xl p-6 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className={`w-12 h-12 rounded-xl ${useGradient ? `bg-gradient-to-br ${product.color}` : 'solid-primary'} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <product.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
                <p className="text-sm font-medium text-primary">{product.coverage}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                {t('creditLoans')}
              </span>
              <h2 className="text-3xl font-bold">{t('loanProducts')}</h2>
              <p className="text-muted-foreground mt-2">
                {t('loanProductsDesc')}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/pages/loans">
                {t('viewAllLoans')} <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loanProducts.map((product) => (
              <div
                key={product.name}
                className="bg-card rounded-2xl p-6 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className={`w-12 h-12 rounded-xl ${useGradient ? `bg-gradient-to-br ${product.color}` : 'solid-primary'} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <product.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
                <p className="text-sm font-medium text-primary">{product.coverage}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {t('readyToStart')}
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            {t('readyDesc')}
          </p>
          <Button variant="hero" size="xl">
            {t('downloadApp')} <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>
    </Layout>
  );
}
