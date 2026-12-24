/* DRAFT COPY for the home page. No figures or licence claims. To be confirmed by AMPL Wealth. */
import type { TitledText } from "@/components/ui/blocks";

/** The five beats of the story. Few words: the world does the telling. */
export const beats = [
  { name: "One rupee", title: "Every rupee has a job to do.", text: "Follow one, and watch what it builds." },
  { name: "A home", title: "First, a home.", text: "Home, personal, car and business loans, compared before you borrow.", link: "Explore loans", href: "/pages/products/loans" },
  { name: "Growth", title: "Then it grows.", text: "SIPs, funds, deposits and retirement. Returns move with the market and are not guaranteed.", link: "Explore investments", href: "/pages/products/mutual-funds" },
  { name: "Protection", title: "Storms come. It holds.", text: "Life, health, motor and home cover for the people who depend on you.", link: "Explore insurance", href: "/pages/products/insurance" },
  { name: "Home, growth, protection", title: "One rupee. A whole life.", text: "Plan your home, your growth and your protection in one place.", link: "Talk to an advisor", href: "/pages/contact" },
];

export const services = [
  {
    name: "Borrow",
    text: "Compare the full cost of a loan, not only the monthly payment.",
    items: [
      { title: "Home loan", text: "Buy, build or renovate.", href: "/pages/products/loans" },
      { title: "Loan against property", text: "Borrow against what you own.", href: "/pages/products/loans" },
      { title: "Personal and car loans", text: "Planned spending or a sudden one.", href: "/pages/products/loans" },
      { title: "Business loans", text: "Stock, equipment and cash flow.", href: "/pages/products/loans" },
    ],
  },
  {
    name: "Grow",
    text: "Give each investment a purpose and a date, then pick the risk to match.",
    items: [
      { title: "Mutual funds", text: "A monthly SIP or a lump sum.", href: "/pages/products/mutual-funds" },
      { title: "Retirement (NPS)", text: "For the years after work.", href: "/pages/products/retirement-planning" },
      { title: "Fixed deposit, bonds and ETFs", text: "Steadier places for money.", href: "/pages/products/fixed-deposit" },
      { title: "Direct equity", text: "Shares you choose yourself.", href: "/pages/products/direct-equity" },
    ],
  },
  {
    name: "Protect",
    text: "Cover the people who depend on your income before anything else.",
    items: [
      { title: "Term life", text: "Money for your family if you cannot earn it.", href: "/pages/products/insurance" },
      { title: "Health", text: "Hospital bills without draining savings.", href: "/pages/products/insurance" },
      { title: "Motor and home", text: "Your vehicle, your walls, what is inside.", href: "/pages/products/insurance" },
      { title: "ULIP", text: "Life cover with market-linked investment.", href: "/pages/products/insurance" },
    ],
  },
];

export const steps: TitledText[] = [
  { title: "Share your goal", text: "Say what you are planning, and roughly when." },
  { title: "See your options", text: "Cost, tenure, cover and risk, side by side." },
  { title: "Complete the paperwork", text: "Identity, income and address documents." },
  { title: "Review each year", text: "Life changes. Your plan should too." },
];

export const tips: TitledText[] = [
  { title: "Build an emergency fund first", text: "A few months of expenses kept easy to reach stops a surprise from becoming a loan." },
  { title: "Protect before you invest", text: "Health and life cover keep a setback from draining long-term savings." },
  { title: "Borrow for what lasts", text: "Keep total EMIs comfortably within your income, and compare the full cost of a loan." },
  { title: "Invest by goal", text: "Give every investment a purpose and a date, then pick the risk to match." },
  { title: "Review once a year", text: "Income, family and goals change. Cover and contributions should change with them." },
  { title: "Never share your OTP", text: "No genuine adviser or lender needs it from you on a call or message." },
];

export const faqs = [
  { q: "What can I do with AMPL Wealth?", a: "Explore loans, investments and insurance, estimate figures with the calculators, and contact the team for help." },
  { q: "Are the calculator results a promise?", a: "No. They are estimates from the numbers you enter. Lenders, insurers and markets decide the actual figures." },
  { q: "Are investment returns guaranteed?", a: "No. Mutual fund and securities investments are subject to market risks." },
  { q: "What is the difference between a SIP and a lump sum?", a: "A SIP invests a fixed amount at regular intervals. A lump sum invests everything at once." },
  { q: "What affects a loan offer?", a: "Usually your income, existing repayments, credit history, the loan amount and the tenure. Each lender decides for itself." },
  { q: "Which documents are usually needed?", a: "Commonly identity, address and income proof. Exact requirements vary by product and provider." },
  { q: "How do I get help?", a: "Use the contact form, call us, or email support@amplwealth.com." },
  { q: "Can NRIs use AMPL Wealth?", a: "There is a dedicated NRI Solutions page. Which products you can use depends on your residency status and current rules." },
];
