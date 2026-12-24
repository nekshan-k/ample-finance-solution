/* DRAFT COPY for the home page. No figures or licence claims. To be confirmed by AMPL Wealth. */
import type { TitledText } from "@/components/ui/blocks";

export const chapterNames = ["The rupee", "Loans", "Investments", "Insurance", "All together"];

export const story = {
  start: {
    title: "Every rupee has a job to do",
    text: "AMPL Wealth brings loans, investments and insurance together. Scroll and follow one gold rupee through all three.",
    jobs: ["Borrow for a home", "Grow your savings", "Protect your family"],
  },
  loans: {
    title: "It starts a home",
    text: "A loan turns years of waiting into a set of keys. Compare what fits before you borrow, and look at the full cost, not just the monthly payment.",
    items: [
      { title: "Home loan", text: "Buy, build or renovate the place you live in." },
      { title: "Loan against property", text: "Borrow against a property you already own." },
      { title: "Personal loan", text: "For planned or sudden expenses, usually without collateral." },
      { title: "Car loan", text: "A new or pre-owned vehicle, repaid over a term you choose." },
      { title: "Business and working capital loan", text: "Stock, equipment, expansion or cash flow." },
    ],
    link: { label: "Explore loans", href: "/pages/products/loans" },
    tool: { label: "Work out an EMI", href: "#emi-calculator" },
  },
  invest: {
    title: "Then it grows",
    text: "A monthly SIP puts a fixed amount to work, so saving happens before spending. Returns move with the market and are not guaranteed.",
    items: [
      { title: "Mutual funds", text: "Invest monthly through a SIP, or all at once." },
      { title: "Retirement (NPS)", text: "A long-term account for the years after work." },
      { title: "Fixed deposit", text: "A set rate for a chosen period." },
      { title: "Bonds and ETFs", text: "Fixed income and index exposure." },
      { title: "Direct equity", text: "Own shares in companies you pick yourself." },
    ],
    link: { label: "Explore investments", href: "/pages/products/mutual-funds" },
    tool: { label: "Plan a SIP", href: "#sip-calculator" },
  },
  protect: {
    title: "And guards your family",
    text: "Cover helps keep one bad day from undoing years of work. Start with the people who depend on your income.",
    items: [
      { title: "Term life insurance", text: "Money for your family if you are not there to earn it." },
      { title: "Health insurance", text: "Hospital bills paid without draining savings." },
      { title: "Motor insurance", text: "Third-party cover is required by law; own-damage cover protects your vehicle." },
      { title: "Home insurance", text: "The building and what is inside it." },
      { title: "ULIP", text: "Life cover combined with market-linked investment." },
    ],
    link: { label: "Explore insurance", href: "/pages/products/insurance" },
    tool: { label: "Estimate your cover", href: "/pages/products/insurance#calculator" },
  },
  finale: {
    title: "Home. Growth. Protection.",
    text: "One rupee, one place to plan all three.",
    steps: [
      { title: "Tell us the goal", text: "What you want, and by when." },
      { title: "Compare the options", text: "Costs, terms and risks side by side." },
      { title: "Start, then review", text: "Revisit the plan as life changes." },
    ],
    cta: { label: "Talk to an advisor", href: "/pages/contact" },
  },
};

export const steps: TitledText[] = [
  { title: "Share your goal", text: "Use the contact form or call us. Say what you are planning and roughly when." },
  { title: "See your options", text: "Look at costs, tenure, cover and risk before choosing anything." },
  { title: "Complete the paperwork", text: "Identity, income and address documents, as the provider requires." },
  { title: "Review each year", text: "Income, family and goals change. Loans, investments and cover should keep up." },
];

export const products = [
  { name: "Loans", text: "Home, personal, car, business and commercial property loans.", href: "/pages/products/loans" },
  { name: "Mutual Funds", text: "SIPs and lump-sum investing across fund categories.", href: "/pages/products/mutual-funds" },
  { name: "Insurance", text: "Life, health, motor and home cover, and ULIPs.", href: "/pages/products/insurance" },
  { name: "Retirement (NPS)", text: "A long-term account for the years after work.", href: "/pages/products/retirement-planning" },
  { name: "Fixed Deposit", text: "A set rate for a chosen period.", href: "/pages/products/fixed-deposit" },
  { name: "Bonds & ETF", text: "Fixed income and index exposure.", href: "/pages/products/bonds-etf" },
  { name: "Direct Equity", text: "Own shares in companies you choose.", href: "/pages/products/direct-equity" },
  { name: "NRI Solutions", text: "Loans, investments and insurance in India, from abroad.", href: "/pages/nri-solutions" },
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
