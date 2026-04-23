import type { Metadata } from 'next';
import { NRIContent } from '@/app/components/content/nri';

export const metadata: Metadata = {
  title: 'AMPL Wealth | Loans, Investments & Insurance in One Place',
  description:
    'Simplify your financial decisions with a unified platform for loans, investments, and insurance. Built for clarity, control, and long-term growth.',
};

export default function NRISolutionsPage() {
  return <NRIContent />;
}