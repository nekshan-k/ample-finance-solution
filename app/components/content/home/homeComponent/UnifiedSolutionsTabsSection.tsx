'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { InsuranceIcon, InvestmentsIcon, LoansIcon, PersonalLoanIcon } from './icons';

type TabKey = 'loans' | 'investments' | 'insurance';

const tabMeta = {
  loans: { label: 'Loans', icon: LoansIcon },
  investments: { label: 'Investments', icon: InvestmentsIcon },
  insurance: { label: 'Insurance', icon: InsuranceIcon },
};

const loans = [
  { title: 'Personal Loan', href: '/pages/loans', icon: PersonalLoanIcon },
  { title: 'Home Loan', href: '/pages/loans' },
  { title: 'Car Loan', href: '/pages/loans' },
  { title: 'Business Loan', href: '/pages/loans' },
  { title: 'Commercial Property Loan', href: '/pages/loans' },
];

const investments = [
  { title: 'Mutual Funds', desc: 'Professionally managed diversified funds', href: '#' },
  { title: 'Direct Equity', desc: 'Invest directly in companies', href: '#' },
  { title: 'Fixed Deposit', desc: 'Stable and predictable returns', href: '#' },
  { title: 'Retirement Planning (NPS)', desc: 'Tax-efficient retirement investing', href: '#' },
  { title: 'Bonds & ETF', desc: 'Balanced investment instruments', href: '#' },
];

const insurance = [
  { title: 'Life Insurance', desc: 'Long-term financial protection', href: '#' },
  { title: 'Health Insurance', desc: 'Medical coverage and security', href: '#' },
  { title: 'ULIP', desc: 'Insurance + investment combined', href: '#' },
  { title: 'Motor Insurance', desc: 'Vehicle protection coverage', href: '#' },
  { title: 'Home Insurance', desc: 'Protect your home assets', href: '#' },
];

export function UnifiedSolutionsTabsSection() {
  const [activeTab, setActiveTab] = useState<TabKey>('loans');

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">

        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-3xl font-semibold mb-3">
            Loan options designed for <span className="text-primary">different needs</span>
          </h2>
          <p className="text-muted-foreground">
            Select from a range of financial solutions tailored to your needs.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabKey)}>

          <div className="mb-10 border-b border-border/70">
            <TabsList className="flex h-auto justify-center gap-10 rounded-none bg-transparent p-0">
              {Object.entries(tabMeta).map(([key, item]) => {
                const Icon = item.icon;
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="inline-flex items-center gap-1.5 rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-sm font-semibold text-primary/80 data-[state=active]:border-primary data-[state=active]:text-primary"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          <AnimatePresence mode="wait">

            {activeTab === 'loans' && (
              <motion.div
                key="loans"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid lg:grid-cols-2 gap-10 items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold mb-3">
                    Discover loans that work for you
                  </h3>
                  <p className="text-muted-foreground mb-8">
                    Choose the right loan option based on your financial goals.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 max-w-xl">
                    {loans.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        {(() => {
                          const ItemIcon = item.icon ?? LoansIcon;
                          return (
                        <Link
                          href={item.href}
                          className="flex flex-col items-center justify-center text-center border rounded-xl p-5 hover:border-primary hover:shadow transition"
                        >
                          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                            <ItemIcon className="w-5 h-5" />
                          </div>
                          <p className="text-sm font-medium">{item.title}</p>
                        </Link>
                          );
                        })()}
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="hidden lg:flex justify-center">
                  <img
                    src="/HomePage/home_loan.png"
                    alt="loan"
                    className="w-[400px] object-contain"
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'investments' && (
              <motion.div
                key="investments"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 gap-4"
              >
                {investments.map((item, i) => (
                  <Link
                    key={i}
                    href={item.href}
                    className="border rounded-xl p-4 hover:border-primary transition"
                  >
                    <h4 className="font-medium mb-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </Link>
                ))}
              </motion.div>
            )}

            {activeTab === 'insurance' && (
              <motion.div
                key="insurance"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 gap-4"
              >
                {insurance.map((item, i) => (
                  <Link
                    key={i}
                    href={item.href}
                    className="border rounded-xl p-4 hover:border-primary transition"
                  >
                    <h4 className="font-medium mb-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </Link>
                ))}
              </motion.div>
            )}

          </AnimatePresence>
        </Tabs>
      </div>
    </section>
  );
}