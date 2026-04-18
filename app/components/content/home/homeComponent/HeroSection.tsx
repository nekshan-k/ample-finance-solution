'use client';

import { ArrowRight, Shield, TrendingUp, Home } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { useTranslations, useLocale } from 'next-intl';
import { useCurrency } from '@/app/context/CurrencyContext';
import { useTheme } from '@/app/context/ThemeContext';
import { convertCurrency, formatCurrencyByCode, localeToCurrency } from "@/app/lib/currency";
import { useState, useEffect } from "react";

export function HeroSection() {
  const t = useTranslations('hero');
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
  
  const products = [
    { 
      name: "Loans", 
      icon: Home, 
      href: "/pages/loans",
      color: "from-primary to-success"
    },
    { 
      name: "Investments", 
      icon: TrendingUp, 
      href: "/pages/products/mutual-funds",
      color: "from-primary to-primary/70"
    },
    { 
      name: "Insurance", 
      icon: Shield, 
      href: "/pages/products/insurance",
      color: "from-success to-success/70"
    },
  ];

  return (
    <section className="relative flex items-start lg:items-center overflow-x-hidden pt-32 sm:pt-24 md:pt-16 lg:pt-16 pb-10 sm:pb-12 md:pb-14 lg:pb-8 min-h-[auto]  lg:min-h-screen">
      <div className="absolute inset-0 -z-10 overflow-hidden sm:pt-8 ">
        <div className="absolute top-20 -left-40 sm:left-10 w-72 h-72 bg-primary/6 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 -right-40 sm:right-10 w-96 h-96 bg-success/6 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[800px] h-[400px] sm:h-[800px] bg-gradient-to-r from-primary/3 to-success/3 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-3 sm:px-4 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-start lg:items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium mb-4 sm:mb-6 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              AMPL-ify your financial trajectory
            </div>
            
            <h1 className="heading-h1 mb-4 sm:mb-6 animate-slide-up px-2 sm:px-0">
              One platform for your{" "}
              <span className={useGradient ? 'gradient-text' : 'solid-text'}>
                savings, investments
              </span>{" "}
              and{" "}
              <span className={useGradient ? 'gradient-text' : 'solid-text'}>
                protection
              </span>
            </h1>
            
            <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-6 sm:mb-8 animate-slide-up px-2 sm:px-0">
              Structure, allocate, and optimise your money through a unified financial system designed for long-term growth and stability.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-7 md:mb-8 animate-slide-up px-2 sm:px-0" style={{ animationDelay: "0.2s" }}>
              {products.map((product) => (
                <Link key={product.name} href={product.href} className="group">
                  <div className="bg-card rounded-xl p-4 sm:p-6 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 text-center">
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-xl bg-gradient-to-br ${product.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <product.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <h3 className="heading-h4 font-semibold text-foreground group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start mb-6 sm:mb-7 md:mb-8 animate-slide-up px-2 sm:px-0" style={{ animationDelay: "0.3s" }}>
              <Button variant="hero" size="sm" className="text-sm sm:text-base sm:h-12 sm:px-8" asChild>
                <Link href="/pages/products">
                  Explore all Products <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative animate-scale-in mt-1 sm:mt-3 md:mt-4 lg:mt-0">
            <div className="relative z-10 mx-auto max-w-[680px] p-3 sm:p-4">
              <Image
                src="/HomePage/Gradient_Blur.png"
                alt="gradient blur"
                fill
                className="object-cover -z-10 opacity-80"
                priority
              />
              <Image
                src="/HomePage/Hero image.png"
                alt="AMPL hero image"
                width={1280}
                height={960}
                priority
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}