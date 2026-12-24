import Link from "next/link";
import { AmplLogo } from "@/components/brand/AmplLogo";
import { GetAppButton } from "@/features/app-download/GetAppButton";
import { AccountButton } from "@/features/auth/AccountButton";
import { CurrencySelect } from "./CurrencySelect";
import { DesktopNav, MobileNav } from "./MainNav";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-bg/90 backdrop-blur-md">
      <div className="container-page flex h-header items-center justify-between gap-3">
        <Link href="/" translate="no" aria-label="AMPL Wealth Management, home" className="flex min-h-11 items-center text-teal dark:text-gold">
          <AmplLogo variant="lockup" title="" className="w-32" />
        </Link>
        <DesktopNav />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <CurrencySelect className="hidden xl:block" />
          <GetAppButton variant="secondary" size="sm" className="hidden 2xl:inline-flex">
            Get App
          </GetAppButton>
          <AccountButton className="hidden sm:inline-flex" />
          <MobileNav />
        </div>
      </div>
      <div aria-hidden="true" className="scroll-line" />
    </header>
  );
}
