"use client";

import { Search, Star } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/* Carried over unchanged from the previous page. Figures are unverified. */
const funds = [
  { name: "HDFC Top 100 Fund", category: "Large Cap", group: "Equity", rating: 5, returns: [18.2, 15.4, 14.8] },
  { name: "SBI Blue Chip Fund", category: "Large Cap", group: "Equity", rating: 5, returns: [16.8, 14.2, 13.9] },
  { name: "Axis Midcap Fund", category: "Mid Cap", group: "Equity", rating: 5, returns: [24.5, 18.7, 17.2] },
  { name: "Kotak Emerging Equity", category: "Mid Cap", group: "Equity", rating: 4, returns: [22.3, 17.1, 16.4] },
  { name: "ICICI Pru Balanced Advantage", category: "Hybrid", group: "Hybrid", rating: 4, returns: [12.4, 11.2, 10.8] },
  { name: "Nippon India Small Cap", category: "Small Cap", group: "Equity", rating: 5, returns: [32.1, 24.5, 21.2] },
];

const categories = ["All", "Equity", "Debt", "Hybrid", "Tax Saver", "Index"];

export function FundExplorer() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = funds.filter((f) => (category === "All" || f.group === category) && f.name.toLowerCase().includes(q));

  return (
    <div>
      <div className="relative mb-4 max-w-md">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="fund-search"
          autoComplete="off"
          aria-label="Search mutual funds"
          placeholder="Search mutual funds…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field pl-12"
        />
      </div>
      <div role="group" aria-label="Fund category" className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn("min-h-11 rounded-full border px-5 text-sm font-semibold", category === c ? "border-transparent bg-action text-action-on" : "bg-surface/70 text-muted hover:text-text")}
          >
            {c}
          </button>
        ))}
      </div>
      <p role="status" className="mb-3 text-sm text-muted">
        {shown.length ? `${shown.length} funds` : "No funds match. Try another name or category."}
      </p>
      <ul className="space-y-3">
        {shown.map((fund) => (
          <li key={fund.name} className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg" translate="no">
                {fund.name}
              </h3>
              <p className="mt-1 flex items-center gap-3 text-sm text-muted">
                {fund.category}
                <span role="img" aria-label={`${fund.rating} out of 5 stars`} className="flex text-accent">
                  {Array.from({ length: fund.rating }, (_, i) => (
                    <Star key={i} aria-hidden="true" className="h-4 w-4 fill-current" />
                  ))}
                </span>
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-6 text-center">
              {(["1Y", "3Y", "5Y"] as const).map((period, i) => (
                <div key={period} className="flex flex-col-reverse">
                  <dt className="text-xs text-muted">{period} Returns</dt>
                  <dd className="text-lg font-bold tabular-nums">+{fund.returns[i]}%</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/pages/contact" size="sm">
              Invest
            </ButtonLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
