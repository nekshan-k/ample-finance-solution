/* Contact details, navigation and app link, carried over unchanged. */
export const contact = {
  phone: "+91 86577 04944",
  phoneHref: "tel:+918657704944",
  email: "support@amplwealth.com",
  addressLines: [
    "12th FLOOR, UNIT NO. 1216,",
    "C WING, ONE BKC, G Block, Bandra Kurla Complex,",
    "Bandra East, Mumbai,",
    "Maharashtra 400051",
  ],
  mapsLink: "https://www.google.com/maps/search/?api=1&query=19.0607,72.8691",
  mapsEmbed: "https://maps.google.com/maps?hl=en&q=19.0607,72.8691&ll=19.0596,72.8716&z=17&t=m&output=embed",
  hours: ["Monday - Friday: 9:00 AM - 7:00 PM IST", "Saturday: 10:00 AM - 4:00 PM IST", "Sunday: Closed"],
};

export const appDownloadUrl = "https://AMPLfinance.app/download";

const loans = "/pages/products/loans";
const insurance = "/pages/products/insurance";

export type NavItem = { name: string; href?: string; items?: { name: string; href: string }[] };

export const nav: NavItem[] = [
  {
    name: "Loans",
    items: ["Personal Loan", "Home Loan", "Car Loan", "Business Loan", "Commercial Property Loan"].map((name) => ({ name, href: loans })),
  },
  {
    name: "Investments",
    items: [
      { name: "Mutual Funds", href: "/pages/products/mutual-funds" },
      { name: "Direct Equity", href: "/pages/products/direct-equity" },
      { name: "Fixed Deposit", href: "/pages/products/fixed-deposit" },
      { name: "Retirement Planning (NPS)", href: "/pages/products/retirement-planning" },
      { name: "Bonds & ETF", href: "/pages/products/bonds-etf" },
    ],
  },
  {
    name: "Insurance",
    items: ["Life Insurance", "Health Insurance", "Unit Linked Insurance Plan (ULIP)", "Motor Insurance", "Home Insurance"].map((name) => ({ name, href: insurance })),
  },
  { name: "NRI Solutions", href: "/pages/nri-solutions" },
  { name: "About", href: "/pages/about" },
  { name: "Contact Us", href: "/pages/contact" },
];

export const footerColumns = [
  {
    title: "Company",
    links: [
      { name: "Home", href: "/" },
      { name: "About Us", href: "/pages/about" },
      { name: "Contact", href: "/pages/contact" },
      { name: "NRI Solutions", href: "/pages/nri-solutions" },
    ],
  },
  {
    title: "Products",
    links: [
      { name: "Life Insurance", href: insurance },
      { name: "Health Insurance", href: insurance },
      { name: "Personal Loan", href: "/pages/loans" },
      { name: "Home Loan", href: "/pages/loans" },
      { name: "Motor Vehicle Loan", href: "/pages/loans" },
      { name: "Mutual Funds", href: "/pages/products/mutual-funds" },
      { name: "Investments", href: "/pages/products" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Terms of Service", href: "/pages/terms" },
      { name: "Privacy Policy", href: "/pages/privacy-policy" },
      { name: "Disclaimer", href: "/pages/disclaimer" },
      { name: "Regulatory", href: "/pages/regulatory" },
    ],
  },
];
