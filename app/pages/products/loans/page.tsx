"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useCurrency } from "@/app/context/CurrencyContext";
import { convertCurrency, formatCurrencyByCode, localeToCurrency } from "@/app/lib/currency";
import { Layout } from "@/app/components/layout/Layout";
import { Button } from "@/app/components/ui/button";
import { DollarSign, Home, TrendingUp, Briefcase, Car, Building, Clock, Shield, Zap, HeadphonesIcon, Calculator, ArrowRight, CheckCircle2, Award, Star } from "lucide-react";
import { useTheme } from "@/app/context/ThemeContext";
import { ProductHero, StatsBar, FeatureGrid, ProductCard, PartnersGrid } from "@/app/components/products";

export default function Loans() {
  const locale = useLocale();
  const { currency } = useCurrency();
  const { useGradient } = useTheme();
  const [conversionRates, setConversionRates] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadRates = async () => {
      try {
        const rates: Record<string, number> = { INR: 1 };
        for (const localeKey of Object.keys(localeToCurrency)) {
          const currCode = localeToCurrency[localeKey].code;
          if (currCode !== 'INR') {
            rates[currCode] = await convertCurrency(1, 'INR', currCode);
          }
        }
        setConversionRates(rates);
      } catch (err) {
        console.warn('Failed to load exchange rates:', err);
      }
    };
    loadRates();
  }, [currency]);

  const conversionRate = conversionRates[currency] ?? 1;

  const loanProducts = [
    {
      icon: TrendingUp,
      name: "Personal Loan",
      tagline: "Quick funds for any personal need",
      description: "Get instant approval for personal loans with minimal documentation",
      roi: "10.85% - 24% p.a.",
      tenure: "Up to 60 Months",
      maxAmount: formatCurrencyByCode(4000000 * conversionRate, currency, locale, 0),
      features: ["Instant Approval", "Minimal Documentation", "Flexible Tenure", "No Collateral Required"],
      color: "from-primary to-primary/70",
      bank: "HDFC Bank",
    },
    {
      icon: Briefcase,
      name: "Business Loan",
      tagline: "Fuel your business growth",
      description: "Unsecured business loans for MSMEs with competitive rates",
      roi: "18% - 36% p.a.",
      tenure: "12 - 36 Months",
      maxAmount: formatCurrencyByCode(2500000 * conversionRate, currency, locale, 0),
      features: ["Quick Disbursement", "Minimal Documentation", "No Collateral", "CGTMSE Available"],
      color: "from-success to-success/70",
      bank: "Protium Finance",
    },
    {
      icon: Home,
      name: "Home Loan",
      tagline: "Own your dream home",
      description: "Low interest home loans with easy financing options",
      roi: "8.5% - 11% p.a.",
      tenure: "Up to 30 Years",
      maxAmount: formatCurrencyByCode(10000000 * conversionRate, currency, locale, 0),
      features: ["Low Interest Rates", "Long Tenure", "Tax Benefits", "Balance Transfer Available"],
      color: "from-primary to-success",
      bank: "SBI & HDFC",
    },
    {
      icon: Car,
      name: "Car Loan",
      tagline: "Drive your dream car home",
      description: "Affordable car loans with flexible repayment options",
      roi: "7.5% - 13% p.a.",
      tenure: "Up to 7 Years",
      maxAmount: formatCurrencyByCode(2000000 * conversionRate, currency, locale, 0),
      features: ["Up to 100% Funding", "Minimal Processing Fee", "Quick Approval", "New & Used Cars"],
      color: "from-success to-primary/70",
      bank: "Multiple Banks",
    },
    {
      icon: Building,
      name: "Loan Against Property",
      tagline: "Unlock property value",
      description: "Leverage your property for business or personal needs",
      roi: "10.5% - 16% p.a.",
      tenure: "Up to 15 Years",
      maxAmount: formatCurrencyByCode(7500000 * conversionRate, currency, locale, 0),
      features: ["Lower Interest Rates", "Higher Loan Amount", "Flexible End Use", "Long Tenure"],
      color: "from-primary to-primary/70",
      bank: "HDFC & Axis",
    },
    {
      icon: TrendingUp,
      name: "Working Capital Loan",
      tagline: "Manage cash flow smoothly",
      description: "Short-term financing for day-to-day business operations",
      roi: "14% - 24% p.a.",
      tenure: "12 - 36 Months",
      maxAmount: formatCurrencyByCode(3000000 * conversionRate, currency, locale, 0),
      features: ["Quick Processing", "Flexible Repayment", "Overdraft Facility", "Minimal Documentation"],
      color: "from-success to-success/70",
      bank: "ABFL & Others",
    },
  ].map(loan => ({
    ...loan,
    applyUrl: '/pages/contact',
    specs: [
      { label: "Interest Rate", value: loan.roi },
      { label: "Max Amount", value: loan.maxAmount },
      { label: "Tenure", value: loan.tenure },
      { label: "Partner", value: loan.bank },
    ]
  }));

  const whyChooseUs = [
    {
      icon: Zap,
      title: "Quick Approval",
      description: "Get instant loan approvals within 24-48 hours with minimal documentation",
    },
    {
      icon: DollarSign,
      title: "Competitive Rates",
      description: "Access loans at competitive interest rates from 100+ banks and NBFCs",
    },
    {
      icon: Clock,
      title: "Fast Disbursal",
      description: "Quick loan disbursal ensuring timely access to funds when you need them",
    },
    {
      icon: HeadphonesIcon,
      title: "Expert Support",
      description: "Dedicated relationship managers to guide you through the entire process",
    },
  ];

  const stats = [
    { label: "Happy Customers", value: "24,000+" },
    { label: "Loan Disbursed", value: formatCurrencyByCode(1152100000000 * conversionRate, currency, locale, 0) },
    { label: "Banks & NBFCs", value: "100+" },
    { label: "Office Locations", value: "40+" },
  ];

  const partners = [
    "HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Kotak Mahindra Bank",
    "IndusInd Bank", "Yes Bank", "Federal Bank", "IDFC First Bank", "AU Small Finance Bank",
    "Bajaj Finance", "Tata Capital", "Poonawalla Fincorp", "Hero FinCorp", "L&T Finance",
    "IIFL Finance", "Aditya Birla Finance", "Shriram Finance", "Piramal Finance", "Protium Finance",
  ];

  return (
    <Layout>
      <ProductHero
        badge="Credit & Loans"
        secondaryBadge="✨ 24-48 Hour Approval"
        title="Smart Loans for"
        titleHighlight="Every Need"
        subtitle="Get instant approval on personal, business, home, and car loans from India's top banks and NBFCs with competitive interest rates."
        trustBadges={[
          "24,000+ Happy Customers",
          "100+ Lending Partners", 
          "₹11,521 Cr+ Disbursed",
          "Paperless Process"
        ]}
        buttons={[
          { label: 'Apply Now', variant: 'hero' as const, icon: ArrowRight, onClick: () => window.location.href = '/pages/contact' },
          { label: 'Calculate EMI', variant: 'outline' as const, icon: Calculator, onClick: () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) }
        ]}
        useGradient={useGradient}
      />

      <StatsBar stats={stats} columns={4} />

      <FeatureGrid features={whyChooseUs} columns={4} />

      <section className="py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <TrendingUp className="w-4 h-4" />
              <span>Popular Loan Products</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">
              Choose Your <span className={useGradient ? "gradient-text" : "solid-text"}>Loan Type</span>
            </h2>
            <p className="text-muted-foreground">
              Compare and apply for loans tailored to your specific financial needs with competitive rates
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {loanProducts.map((loan) => (
              <ProductCard
                key={loan.name}
                icon={loan.icon}
                name={loan.name}
                tagline={loan.tagline}
                description={loan.description}
                specs={loan.specs}
                features={loan.features}
                color={loan.color}
                useGradient={useGradient}
              />
            ))}
          </div>
        </div>
      </section>

      <PartnersGrid 
        title="Our Lending Partners"
        subtitle="Partnered with 100+ leading banks and NBFCs across India"
        partners={partners}
        useGradient={useGradient}
      />

      <section className="py-20 bg-gradient-to-b from-primary/5 to-transparent relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium mb-6">
              <CheckCircle2 className="w-4 h-4" />
              <span>Quick & Hassle-Free Process</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-muted-foreground mb-8">
              Apply now and get instant approval from India's top lenders. Our experts will guide you through every step.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/pages/contact">
                <Button variant="hero" size="xl" className="shadow-lg hover:shadow-xl transition-all">
                  Apply for Loan <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button variant="outline" size="xl" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <Calculator className="w-5 h-5" /> Calculate EMI
              </Button>
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>No Hidden Charges</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>100% Paperless</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>24-48 Hour Approval</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

