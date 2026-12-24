'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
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
  { title: 'Mutual Funds', href: '/pages/products/mutual-funds', icon: MutualFundsIcon },
  { title: 'Direct Equity', href: '/pages/products', icon: DirectEquityIcon },
  { title: 'Fixed Deposit', href: '/pages/products', icon: FixedDepositIcon },
  { title: 'Retirement Planning (NPS)', href: '/pages/products', icon: RetirementPlanningIcon },
  { title: 'Bonds & ETF', href: '/pages/products', icon: BondsIcon },
];

const insurance = [
  { title: 'Life Insurance', href: '/pages/products/insurance', icon: LifeInsuranceIcon },
  { title: 'Health Insurance', href: '/pages/products/insurance', icon: HealthInsuranceIcon },
  { title: 'ULIP', href: '/pages/products/insurance', icon: ULIPIcon },
  { title: 'Motor Insurance', href: '/pages/products/insurance', icon: MotorInsuranceIcon },
  { title: 'Home Insurance', href: '/pages/products/insurance', icon: HomeInsuranceIcon },
];

const panels = {
  loans: {
    heading: 'Discover loans that work for you',
    text: 'Select from a range of loan options, each structured to support different financial requirements and goals.',
    items: loans,
    image: '/HomePage/home_loan.png',
    alt: 'A house, a credit card and cash, linked together',
    width: 566,
    height: 365,
  },
  investments: {
    heading: 'Grow your wealth with smart investments',
    text: 'Explore investment options designed for long-term growth.',
    items: investments,
    image: '/HomePage/Investment.png',
    alt: 'A golden rupee sign beside stacks of coins',
    width: 462,
    height: 327,
  },
  insurance: {
    heading: 'Protect what matters most',
    text: 'Secure your future with the right insurance plans.',
    items: insurance,
    image: '/HomePage/Insurrance.png',
    alt: 'An umbrella over a shield and a family',
    width: 346,
    height: 340,
  },
};

/** Three panels side by side, one open at a time; the closed ones stay as coloured spines. Styles: .sol in globals.css. */
export function UnifiedSolutionsTabsSection() {
  const [open, setOpen] = useState<TabKey>('loans');

  return (
    <section className="band py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-8 grid items-end gap-4 sm:mb-12 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <h2 className="heading-h2 text-foreground">
            Financial solutions for <span className="text-highlight">every need</span>
          </h2>
          <p className="text-lead max-w-md lg:justify-self-end">
            Select from a range of financial solutions tailored to your needs.
          </p>
        </div>

        <div className="sol">
          <div className="sol-row" data-open={open}>
            {tabOrder.map((key) => {
              const { label, icon: Icon } = tabMeta[key];
              const panel = panels[key];
              const isOpen = open === key;
              return (
                <div key={key} className="sol-panel" data-kind={key} data-state={isOpen ? 'open' : 'closed'}>
                  <h3 className="contents">
                    <button
                      type="button"
                      className="sol-spine"
                      id={`solutions-${key}`}
                      aria-expanded={isOpen}
                      aria-controls={`solutions-${key}-panel`}
                      onClick={() => setOpen(key)}
                    >
                      <Icon className="sol-spine-icon" aria-hidden="true" />
                      <span className="sol-spine-label">{label}</span>
                    </button>
                  </h3>

                  <div className="sol-clip" id={`solutions-${key}-panel`} role="region" aria-labelledby={`solutions-${key}`}>
                    <div className="sol-body">
                      <div className="sol-copy">
                        <p className="sol-title">{panel.heading}</p>
                        <p className="sol-text">{panel.text}</p>
                        <ul className="sol-list">
                          {panel.items.map((item, i) => {
                            const ItemIcon = item.icon;
                            return (
                              <li key={item.title} style={{ '--i': i } as CSSProperties}>
                                <Link href={item.href} className="sol-link">
                                  <span className="sol-chip" aria-hidden="true"><ItemIcon /></span>
                                  <span className="flex-1">{item.title}</span>
                                  <ArrowRight className="sol-arrow" aria-hidden="true" />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                      <div className="sol-stage">
                        <Image src={panel.image} alt={panel.alt} width={panel.width} height={panel.height} className="sol-image" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
