/*
 * DRAFT COPY, written for the redesign. General product education only: no rates,
 * limits, returns or licence claims. AMPL Wealth must confirm every entry; pages
 * show a "to be confirmed" mark next to it.
 */
import type { FaqItem } from "@/components/ui/Faq";
import type { TitledText } from "@/components/ui/blocks";

export type Guide = {
  suits: string[];
  steps: TitledText[];
  documents: string[];
  tips: TitledText[];
  faqs: FaqItem[];
};

const enquire: TitledText = { title: "Tell us the goal", text: "Share what you need, how much and by when through the contact form or a call." };
const kyc = ["PAN card", "Aadhaar or another accepted address proof", "Cancelled cheque or bank proof", "A recent photograph"];

export const guides = {
  loans: {
    suits: [
      "You have a regular income and can fit an EMI into your monthly budget",
      "You are buying a home, a vehicle or business premises",
      "You run a business that needs capital for stock, equipment or cash flow",
      "You already have a loan and want to compare a balance transfer",
    ],
    steps: [
      enquire,
      { title: "Compare offers", text: "Look at the EMI, total interest, fees and prepayment terms side by side." },
      { title: "Submit documents", text: "The lender verifies your identity, income and credit history." },
      { title: "Sanction and disbursal", text: "Read the sanction letter, sign the agreement, then the lender releases the funds." },
    ],
    documents: ["PAN card and Aadhaar", "Address proof", "Recent salary slips, or income tax returns if self-employed", "Bank statements for the last 6 months", "Existing loan statements, if any", "Property or vehicle papers for secured loans"],
    tips: [
      { title: "Compare the total cost", text: "A lower EMI over a longer tenure can mean much more interest in all." },
      { title: "Check your credit report first", text: "Fix errors before you apply. Many applications at once can hurt your score." },
      { title: "Keep a buffer", text: "Leave room in your budget so a rate rise or a slow month does not cause a missed EMI." },
    ],
    faqs: [
      { q: "What is an EMI?", a: "An equated monthly instalment: a fixed monthly payment that covers both interest and part of the principal." },
      { q: "Is approval guaranteed?", a: "No. The lender decides after checking your income, credit history and documents." },
      { q: "Can I repay early?", a: "Often yes. Charges differ by lender and loan type, so check the sanction letter before you sign." },
      { q: "What is a balance transfer?", a: "Moving your outstanding loan to another lender, usually for a lower rate. Count the fees before deciding." },
    ],
  },
  insurance: {
    suits: [
      "People rely on your income",
      "A hospital bill would hit your savings hard",
      "You own a car or two-wheeler, which must carry at least third-party cover",
      "You have a home loan or other debt your family would inherit responsibility for",
    ],
    steps: [
      enquire,
      { title: "Size the cover", text: "Work out how much protection your family actually needs, using the calculator as a start." },
      { title: "Compare and apply", text: "Compare what is covered and excluded, then answer the health and history questions fully." },
      { title: "Keep it active", text: "Pay premiums on time, keep nominees up to date and review after big life changes." },
    ],
    documents: ["PAN card and Aadhaar", "Age proof", "Income proof for life cover", "Medical reports, if the insurer asks", "Vehicle registration and previous policy for motor cover"],
    tips: [
      { title: "Disclose everything", text: "Leaving out a health condition can get a claim rejected later." },
      { title: "Read the exclusions", text: "Waiting periods, sub-limits and exclusions matter more than the headline sum." },
      { title: "Buy protection for protection", text: "Know which part of a premium buys cover and which part is invested." },
    ],
    faqs: [
      { q: "Term or investment-linked cover?", a: "Term insurance pays only on death during the term and costs less for the same cover. A ULIP mixes cover with market-linked investment." },
      { q: "What is a waiting period?", a: "The time after buying a health policy before certain conditions are covered. It varies by policy." },
      { q: "Is the premium shown in the calculator a quote?", a: "No. It is a rough estimate. The insurer sets the actual premium after underwriting." },
    ],
  },
  mutualFunds: {
    suits: [
      "You want to invest a fixed amount every month",
      "Your goal is several years away",
      "You prefer a professionally managed, diversified portfolio",
      "You can accept that the value will rise and fall with markets",
    ],
    steps: [
      { title: "Complete KYC", text: "A one-time identity check is required before your first investment." },
      { title: "Set goal and risk", text: "Choose the time horizon and how much fall in value you can sit through." },
      { title: "Pick the fund", text: "Read the scheme documents, costs and risk level before choosing." },
      { title: "Invest and review", text: "Start a SIP or a lump sum, then review once or twice a year." },
    ],
    documents: kyc,
    tips: [
      { title: "Match fund to horizon", text: "Money needed soon does not belong in high-volatility equity funds." },
      { title: "Do not chase last year’s winner", text: "Past performance is not a promise of future returns." },
      { title: "Keep SIPs running", text: "Stopping during a fall gives up the cheaper units that fall offers." },
    ],
    faqs: [
      { q: "Are returns guaranteed?", a: "No. Mutual fund investments are subject to market risks." },
      { q: "Can I stop a SIP?", a: "Yes, you can stop or pause a SIP. Money already invested stays in the fund until you redeem it." },
      { q: "What does it cost?", a: "Each scheme has an expense ratio and may have an exit load. Both are listed in the scheme documents." },
    ],
  },
  directEquity: {
    suits: ["You want to own shares in specific companies", "You have time to follow results and news", "You can accept large swings and possible loss of capital"],
    steps: [
      enquire,
      { title: "Open accounts", text: "A demat and trading account with a registered broker is needed to hold and trade shares." },
      { title: "Research and buy", text: "Understand the business, its debt and its valuation before you buy." },
      { title: "Review", text: "Revisit the reason you bought each share, and keep the portfolio spread out." },
    ],
    documents: [...kyc, "Income proof if you plan to trade derivatives"],
    tips: [
      { title: "Diversify", text: "Avoid putting a large share of your money in one company or sector." },
      { title: "Ignore tips", text: "Never buy on an unsolicited message or a promise of quick gains." },
      { title: "Use money you can leave", text: "Forced selling in a fall locks in the loss." },
    ],
    faqs: [
      { q: "How is this different from a mutual fund?", a: "You choose and monitor each company yourself instead of a fund manager doing it." },
      { q: "Can I lose money?", a: "Yes, including a large part of what you invest." },
    ],
  },
  fixedDeposit: {
    suits: ["You want a known interest rate for a fixed period", "You are saving for a near-term goal", "You want a steadier part of a wider portfolio"],
    steps: [
      enquire,
      { title: "Choose issuer and term", text: "Compare rates, the issuer’s strength and the penalty for breaking early." },
      { title: "Deposit", text: "Complete KYC and transfer the amount." },
      { title: "Plan for maturity", text: "Decide whether to renew or withdraw before the date arrives." },
    ],
    documents: kyc,
    tips: [
      { title: "Check the issuer", text: "Bank and company deposits do not carry the same protection." },
      { title: "Ladder your deposits", text: "Splitting money across maturities keeps some of it accessible." },
      { title: "Remember tax", text: "Interest is usually taxable, which lowers what you keep." },
    ],
    faqs: [
      { q: "Can I withdraw early?", a: "Usually yes, with a lower rate or a penalty. Some deposits are locked in." },
      { q: "Is the interest rate fixed?", a: "For a standard fixed deposit, the rate is set when you open it." },
    ],
  },
  retirement: {
    suits: ["You want a long-term account dedicated to retirement", "You can leave the money invested until retirement age", "You want a mix of equity and debt that you can adjust"],
    steps: [
      enquire,
      { title: "Open an NPS account", text: "Complete KYC and receive your permanent retirement account number." },
      { title: "Choose the mix", text: "Pick a pension fund manager and how your money is split across asset classes." },
      { title: "Contribute", text: "Add money regularly and review the mix as you age." },
    ],
    documents: kyc,
    tips: [
      { title: "Start early", text: "Time in the market does more of the work than the size of each contribution." },
      { title: "Know the exit rules", text: "Withdrawals are restricted and part of the corpus may have to buy an annuity." },
      { title: "Keep an emergency fund", text: "Retirement money is hard to reach, so hold short-term savings separately." },
    ],
    faqs: [
      { q: "Is the NPS return fixed?", a: "No. It is market-linked and depends on the assets you choose." },
      { q: "Are there tax benefits?", a: "There can be, depending on the tax regime you choose. Ask a tax adviser about your case." },
    ],
  },
  bondsEtf: {
    suits: ["You want to add debt or index exposure to a portfolio", "You have, or will open, a demat account", "You understand that prices can move before maturity"],
    steps: [
      enquire,
      { title: "Open a demat account", text: "Exchange-traded products are held in demat form." },
      { title: "Select", text: "For bonds, check issuer rating, yield and maturity. For ETFs, check the index, cost and trading volume." },
      { title: "Buy and monitor", text: "Place the order, then track interest dates and price changes." },
    ],
    documents: kyc,
    tips: [
      { title: "Higher yield, higher risk", text: "A bond paying much more than others is usually riskier." },
      { title: "Check liquidity", text: "Thinly traded bonds and ETFs can be hard to sell at a fair price." },
      { title: "Watch interest rates", text: "Bond prices tend to fall when rates rise." },
    ],
    faqs: [
      { q: "What is an ETF?", a: "A fund that tracks an index or asset and trades on an exchange like a share." },
      { q: "Are bonds risk-free?", a: "No. The issuer can default, and prices change before maturity." },
    ],
  },
} satisfies Record<string, Guide>;

/** Product pages that exist only as drafts and are kept out of search results. */
export const draftProducts = {
  "direct-equity": { name: "Direct Equity", title: "Own shares in the businesses you choose", lead: "Buy and hold company shares directly, with your own research and your own decisions.", guide: guides.directEquity },
  "fixed-deposit": { name: "Fixed Deposit", title: "Earn a set rate for a set time", lead: "Place a lump sum for a chosen period and know the rate before you start.", guide: guides.fixedDeposit },
  "retirement-planning": { name: "Retirement Planning (NPS)", title: "Build the income you will need later", lead: "The National Pension System is a long-term, market-linked account for retirement.", guide: guides.retirement },
  "bonds-etf": { name: "Bonds & ETF", title: "Add fixed income and index exposure", lead: "Lend to issuers through bonds, or track an index with one exchange-traded fund.", guide: guides.bondsEtf },
} as const;
