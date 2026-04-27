'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { BondsIcon, BusinessLoansIcon, CarLoansIcon, CommercialLoansIcon, DirectEquityIcon, FixedDepositIcon, HealthInsuranceIcon, HomeInsuranceIcon, HomeLoansIcon, InsuranceIcon, InvestmentsIcon, LifeInsuranceIcon, LoansIcon, MotorInsuranceIcon, MutualFundsIcon, PersonalLoanIcon, RetirementPlanningIcon, ULIPIcon } from '@/app/components/icons';

type TabKey = 'loans' | 'investments' | 'insurance';
const tabOrder: TabKey[] = ['loans', 'investments', 'insurance'];

const tabMeta = {
  loans: { label: 'Loans', icon: LoansIcon },
  investments: { label: 'Investments', icon: InvestmentsIcon },
  insurance: { label: 'Insurance', icon: InsuranceIcon },
};

const loans = [
  { title: 'Personal Loan', href: '/pages/loans', icon: PersonalLoanIcon },
  { title: 'Home Loan', href: '/pages/loans', icon: HomeLoansIcon },
  { title: 'Car Loan', href: '/pages/loans', icon: CarLoansIcon},
  { title: 'Business Loan', href: '/pages/loans', icon: BusinessLoansIcon },
  { title: 'Commercial Property Loan', href: '/pages/loans', icon: CommercialLoansIcon },
];

const investments = [
  { title: 'Mutual Funds', href: '#', icon: MutualFundsIcon },
  { title: 'Direct Equity', href: '#', icon: DirectEquityIcon },
  { title: 'Fixed Deposit', href: '#', icon: FixedDepositIcon },
  { title: 'Retirement Planning (NPS)', href: '#', icon: RetirementPlanningIcon },
  { title: 'Bonds & ETF', href: '#', icon: BondsIcon },
];

const insurance = [
  { title: 'Life Insurance', href: '#', icon: LifeInsuranceIcon },
  { title: 'Health Insurance', href: '#', icon: HealthInsuranceIcon },
  { title: 'ULIP', href: '#', icon: ULIPIcon },
  { title: 'Motor Insurance', href: '#', icon: MotorInsuranceIcon },
  { title: 'Home Insurance', href: '#', icon: HomeInsuranceIcon },
];

export function UnifiedSolutionsTabsSection() {
  const [activeTab, setActiveTab] = useState<TabKey>('loans');
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastSwitchAtRef = useRef(0);

  const cardClassName =
    'flex min-h-[118px] w-full flex-col items-center justify-center rounded-md border border-border bg-card px-2 py-4 text-center shadow-[0_2px_8px_rgba(15,23,42,0.12)] transition hover:border-primary/25 hover:shadow-[0_4px_12px_rgba(15,23,42,0.16)] dark:shadow-[0_2px_10px_rgba(2,6,23,0.35)] dark:hover:shadow-[0_6px_16px_rgba(2,6,23,0.42)] sm:w-[136px] sm:px-3';

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      const section = sectionRef.current;
      if (!section || Math.abs(event.deltaY) < 8) {
        return;
      }

      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const isSectionFocused = rect.top <= viewportHeight * 0.35 && rect.bottom >= viewportHeight * 0.65;

      if (!isSectionFocused) {
        return;
      }

      const currentIndex = tabOrder.indexOf(activeTab);
      const isScrollingDown = event.deltaY > 0;
      const nextIndex = isScrollingDown ? currentIndex + 1 : currentIndex - 1;

      if (nextIndex < 0 || nextIndex >= tabOrder.length) {
        return;
      }

      const now = Date.now();
      if (now - lastSwitchAtRef.current < 450) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      lastSwitchAtRef.current = now;
      setActiveTab(tabOrder[nextIndex]);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, [activeTab]);

  return (
    <section ref={sectionRef} className="bg-[#eef2f5] py-10 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.98))] sm:py-12">
      <div className="container mx-auto px-4">

        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <h2 className="mb-3 text-2xl font-semibold text-foreground sm:text-3xl">
            Financial solutions for <span className="text-[#0fa06f]">every need</span>
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Select from a range of financial solutions tailored to your needs.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabKey)}>

          <div className="mb-8 border-b border-border/80 sm:mb-10">
            <TabsList className="flex h-auto w-full flex-nowrap justify-center gap-6 overflow-x-auto rounded-none bg-transparent p-0 sm:gap-10 md:gap-14">
              {Object.entries(tabMeta).map(([key, item]) => {
                const Icon = item.icon;
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="inline-flex items-center gap-1.5 rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-xs font-semibold text-primary/75 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none sm:text-sm"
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
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10"
              >
                <div>
                  <h3 className="mb-3 text-3xl font-semibold leading-[1.15] text-foreground sm:text-4xl lg:text-[42px]">
                    Discover loans that work for you
                  </h3>
                  <p className="mb-6 max-w-xl text-sm leading-7 text-muted-foreground sm:mb-8 sm:text-base sm:leading-8">
                    Select from a range of loan options, each structured to support
                    different financial requirements and goals.
                  </p>

                  <div className="grid max-w-[452px] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
                    {loans.map((item, i) => {
                      const ItemIcon = item.icon;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link
                            href={item.href}
                            className={cardClassName}
                          >
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#16a34a] text-[#16a34a] sm:h-14 sm:w-14">
                              <ItemIcon className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <p className="text-[13px] font-semibold leading-tight text-foreground sm:text-[14px]">{item.title}</p>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div className="hidden md:flex justify-center lg:justify-end">
                  <Image
                    src="/HomePage/home_loan.png"
                    alt="loan"
                    width={460}
                    height={360}
                    className="w-[320px] object-contain lg:w-[460px]"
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
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10"
              >
                <div>
                  <h3 className="mb-3 text-3xl font-semibold leading-[1.15] text-foreground sm:text-4xl lg:text-[42px]">
                    Grow your wealth with smart investments
                  </h3>
                  <p className="mb-6 max-w-xl text-sm leading-7 text-muted-foreground sm:mb-8 sm:text-base sm:leading-8">
                    Explore investment options designed for long-term growth.
                  </p>

                  <div className="grid max-w-[452px] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
                    {investments.map((item, i) => {
                      const ItemIcon = item.icon;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link
                            href={item.href}
                            className={cardClassName}
                          >
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#16a34a] text-[#16a34a] sm:h-14 sm:w-14">
                              <ItemIcon className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <p className="text-[13px] font-semibold leading-tight text-foreground sm:text-[14px]">{item.title}</p>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div className="hidden md:flex justify-center lg:justify-end">
                  <Image
                    src="/HomePage/Investment.png"
                    alt="investment"
                    width={460}
                    height={360}
                    className="w-[320px] object-contain lg:w-[460px]"
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'insurance' && (
              <motion.div
                key="insurance"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10"
              >
                <div>
                  <h3 className="mb-3 text-3xl font-semibold leading-[1.15] text-foreground sm:text-4xl lg:text-[42px]">
                    Protect what matters most
                  </h3>
                  <p className="mb-6 max-w-xl text-sm leading-7 text-muted-foreground sm:mb-8 sm:text-base sm:leading-8">
                    Secure your future with the right insurance plans.
                  </p>

                  <div className="grid max-w-[452px] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
                    {insurance.map((item, i) => {
                      const ItemIcon = item.icon;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link
                            href={item.href}
                            className={cardClassName}
                          >
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#16a34a] text-[#16a34a] sm:h-14 sm:w-14">
                              <ItemIcon className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <p className="text-[13px] font-semibold leading-tight text-foreground sm:text-[14px]">{item.title}</p>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div className="hidden md:flex justify-center lg:justify-end">
                  <Image
                    src="/HomePage/Insurrance.png"
                    alt="insurance"
                    width={460}
                    height={360}
                    className="w-[320px] object-contain lg:w-[460px]"
                  />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </Tabs>
      </div>
    </section>
  );
}