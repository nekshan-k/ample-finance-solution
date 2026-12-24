'use client'

import { useState, useEffect, useCallback, memo, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDown, LogOut, Menu, Moon, Play, Sun, User, X } from "lucide-react"
import { useTheme } from "@/app/context/ThemeContext"
import { Button } from "@/app/components/ui/button"
import { cn } from "@/app/lib/utils"
import { useAuth } from "@/app/context/AuthContext"
import { CurrencySwitcher } from "@/app/components/CurrencySwitcher"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/app/components/ui/dialog"
import dynamic from "next/dynamic"
import { AmplLogo } from "@/app/components/brand/AmplLogo"

const LoginModal = dynamic(
  () => import("@/app/components/LoginModal").then((m) => ({ default: m.LoginModal })),
  { ssr: false }
)

function AppStoreLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" className={className} fill="currentColor">
      <path d="M318.7 268.7c-.2-36.7 16.3-64.5 49.8-84.7-18.8-26.9-47.1-41.7-84.5-44.6-35.4-2.8-74.1 20.7-88.2 20.7-14.9 0-49.2-19.8-76.2-19.8C63.7 141.1 0 186.6 0 275.8c0 26.3 4.8 53.5 14.4 81.6 12.8 36.7 58.9 126.7 107 125.2 25.1-.6 42.8-17.8 75.5-17.8 31.7 0 48.1 17.8 76.1 17.8 48.5-.7 90.2-82.5 102.3-119.3-57.3-27-56.6-91.2-56.6-94.6zM296.5 89.3C323.7 56.3 321.8 26.2 321 15c-24 1.4-51.8 16.3-67.6 35.7-17.4 20.8-27.6 46.5-25.4 74.4 25.9 2 49.4-11.2 68.5-35.8z" />
    </svg>
  )
}

export const Navbar = memo(function Navbar() {
  const appDownloadUrl = "https://AMPLfinance.app/download"
  const qrData = encodeURIComponent(appDownloadUrl)
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${qrData}`

  const navLinks = [
    {
      name: "Loans",
      submenu: [
        { name: "Personal Loan", href: "/pages/products/loans" },
        { name: "Home Loan", href: "/pages/products/loans" },
        { name: "Car Loan", href: "/pages/products/loans" },
        { name: "Business Loan", href: "/pages/products/loans" },
        { name: "Commercial Property Loan", href: "/pages/products/loans" },
      ],
    },
    {
      name: "Investments",
      submenu: [
        { name: "Mutual Funds", href: "/pages/products/mutual-funds" },
        { name: "Direct Equity", href: "/pages/products/direct-equity" },
        { name: "Fixed Deposit", href: "/pages/products/fixed-deposit" },
        { name: "Retirement Planning (NPS)", href: "/pages/products/retirement-planning" },
        { name: "Bonds & ETF", href: "/pages/products/bonds-etf" },
      ],
    },
    {
      name: "Insurance",
      submenu: [
        { name: "Life Insurance", href: "/pages/products/insurance" },
        { name: "Health Insurance", href: "/pages/products/insurance" },
        { name: "Unit Linked Insurance Plan (ULIP)", href: "/pages/products/insurance" },
        { name: "Motor Insurance", href: "/pages/products/insurance" },
        { name: "Home Insurance", href: "/pages/products/insurance" },
      ],
    },
    { name: "NRI Solutions", href: "/pages/nri-solutions" },
    { name: "About", href: "/pages/about" },
    { name: "Contact Us", href: "/pages/contact" },
  ]

  const [isOpen, setIsOpen] = useState(false)
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [isAppModalOpen, setIsAppModalOpen] = useState(false)

  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const { isDarkMode, toggleDarkMode } = useTheme()

  const prefetchedRoutes = useMemo(
    () => [
      "/pages/products/loans",
      "/pages/products/mutual-funds",
      "/pages/products/insurance",
      "/pages/nri-solutions",
      "/pages/about",
      "/pages/contact",
    ],
    []
  )

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const scrollY = window.scrollY
    const originalBodyOverflow = document.body.style.overflow
    const originalBodyPosition = document.body.style.position
    const originalBodyTop = document.body.style.top
    const originalBodyWidth = document.body.style.width
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    document.body.style.position = "fixed"
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = "100%"

    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow
      document.body.style.overflow = originalBodyOverflow
      document.body.style.position = originalBodyPosition
      document.body.style.top = originalBodyTop
      document.body.style.width = originalBodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [isOpen])

  useEffect(() => {
    setOpenSubmenu(null)
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    prefetchedRoutes.forEach((href) => {
      router.prefetch(href)
    })
  }, [prefetchedRoutes, router])

  const isActive = useCallback(
    (href?: string) => href && pathname === href,
    [pathname]
  )

  const isSubmenuActive = useCallback(
    (submenu?: Array<{ href: string }>) => Boolean(submenu?.some((item) => pathname === item.href)),
    [pathname]
  )

  const toggleSubmenu = (name: string) => {
    setOpenSubmenu(prev => (prev === name ? null : name))
  }

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all",
      isScrolled ? "bg-background/95 backdrop-blur-md shadow-sm py-3 supports-[backdrop-filter]:bg-background/85" : "bg-transparent py-4"
    )}>
      <div className="container-content flex items-center">

        <div className="flex-1 mr-6">
          <Link href="/" className="flex items-center text-brand-600 dark:text-gold-400" aria-label="AMPL Wealth Management — home">
            <AmplLogo variant="lockup" title="" className="w-[132px] sm:w-[148px]" />
          </Link>
        </div>

        <div className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 2xl:gap-8 flex-1 whitespace-nowrap">
          {navLinks.map(link => (
            link.submenu ? (
              (() => {
                const active = isSubmenuActive(link.submenu)

                return (
              <div
                key={link.name}
                className="relative"
                onMouseEnter={() => setOpenSubmenu(link.name)}
                onMouseLeave={() => setOpenSubmenu(null)}
              >
                <button className={cn(
                  "flex items-center gap-1 text-[13px] xl:text-sm 2xl:text-base font-medium whitespace-nowrap transition",
                  active ? "text-primary" : "text-foreground/70 hover:text-primary"
                )}>
                  {link.name}
                  <ChevronDown className={cn("w-4 h-4 transition", openSubmenu === link.name && "rotate-180", active && "text-primary")} />
                </button>

                {openSubmenu === link.name && (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="min-w-[220px] rounded-xl border bg-background py-2 shadow-lg">
                      {link.submenu.map(s => (
                        <Link
                          key={s.name}
                          href={s.href}
                          className={cn(
                            "block px-4 py-2 text-sm hover:bg-muted hover:text-primary",
                            isActive(s.href) ? "bg-muted text-primary" : "text-foreground/70"
                          )}
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
                )
              })()
            ) : (
              <Link
                key={link.name}
                href={link.href || "#"}
                className={cn(
                  "flex items-center gap-1 text-[13px] xl:text-sm 2xl:text-base font-medium whitespace-nowrap transition",
                  isActive(link.href) ? "text-primary" : "text-foreground/70 hover:text-primary"
                )}
              >
                {link.name}
              </Link>
            )
          ))}
        </div>

        <div className="hidden lg:flex items-center justify-end gap-3 flex-1 ml-6">
          <CurrencySwitcher />
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors duration-fast hover:bg-accent hover:text-foreground"
          >
            {isDarkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <Button
            variant="outline"
            size="sm"
            className="hidden bg-background/40 xl:inline-flex backdrop-blur-sm supports-[backdrop-filter]:bg-background/30"
            onClick={() => setIsAppModalOpen(true)}
          >
            Get App
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border border-border/60 bg-background/50 px-3 py-1.5 backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => setIsLoginModalOpen(true)} className="shadow-none">Login</Button>
          )}
        </div>

        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="lg:hidden ml-auto mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/70"
        >
          {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <button onClick={() => setIsOpen(true)} className="lg:hidden text-foreground" aria-expanded={isOpen} aria-label="Open navigation menu">
          <Menu />
        </button>
      </div>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-[9999]">
          <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={() => setIsOpen(false)} />

          <div className="absolute left-0 top-0 flex h-dvh w-[86%] max-w-sm flex-col bg-background shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-5 py-4">
              <AmplLogo variant="lockup" className="w-[132px] text-brand-600 dark:text-gold-400" />
              <button onClick={() => setIsOpen(false)} className="text-foreground outline-none" aria-label="Close navigation menu">
                <X />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-1">

              {navLinks.map(link => (
                <div key={link.name} className="border-b border-border/70">

                  {!link.submenu ? (
                    <Link
                      href={link.href || "#"}
                      className={cn(
                        "block py-3 text-base transition",
                        isActive(link.href) ? "text-primary font-semibold" : "text-foreground/80"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      {link.name}
                    </Link>
                  ) : (
                    <>
                      <button
                        onClick={() => toggleSubmenu(link.name)}
                        className={cn(
                          "w-full flex items-center justify-between py-3 text-base transition",
                          isSubmenuActive(link.submenu) ? "text-primary font-semibold" : "text-foreground"
                        )}
                      >
                        {link.name}
                        <ChevronDown className={cn("w-4 h-4 transition", openSubmenu === link.name && "rotate-180", isSubmenuActive(link.submenu) && "text-primary")} />
                      </button>

                      {openSubmenu === link.name && (
                        <div className="pl-3 pb-2 flex flex-col">
                          {link.submenu.map(s => (
                            <Link
                              key={s.name}
                              href={s.href}
                              className={cn(
                                "py-2 text-sm transition",
                                isActive(s.href) ? "text-primary font-semibold" : "text-foreground/70"
                              )}
                              onClick={() => setIsOpen(false)}
                            >
                              {s.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                </div>
              ))}

            </div>


            <div className="border-t bg-background p-5 flex flex-col gap-3">
              <Button
                className="w-full rounded-lg text-base"
                onClick={() => {
                  setIsOpen(false)
                  setIsAppModalOpen(true)
                }}
              >
                Get App
              </Button>
              <Button className="w-full rounded-lg text-base">
                Explore all Products →
              </Button>
            </div>

          </div>
        </div>
      )}

      {isLoginModalOpen && (
        <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
      )}
<Dialog open={isAppModalOpen} onOpenChange={setIsAppModalOpen}>
  <DialogContent className="w-[94vw] max-w-[880px] overflow-hidden rounded-[24px] border border-slate-200 bg-white p-0 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] [&>button]:right-5 [&>button]:top-5 [&>button]:z-20 [&>button]:rounded-full [&>button]:bg-white/10 [&>button]:p-2 [&>button]:text-white [&>button]:opacity-100">

    <div className="grid min-h-[500px] md:grid-cols-[1.1fr_0.9fr]">

      <div className="flex flex-col justify-center pl-6 py-10">

        <DialogHeader className="space-y-2 text-left">
          <DialogTitle className="text-[30px] font-semibold tracking-tight text-slate-900 whitespace-nowrap">
            Download AMPL Mobile App
          </DialogTitle>
          <DialogDescription className="text-[15px] text-slate-600">
            Scan Code to Download
          </DialogDescription>
        </DialogHeader>

        <div className="mt-7 flex items-center gap-6">

          <div className="rounded-[10px] bg-white p-2 ring-1 ring-slate-200">
            <img src={qrSrc} className="h-[180px] w-[180px]" />
          </div>

          <div className="flex items-center gap-4">

            <div className="relative flex items-center justify-center">
              <div className="h-[180px] w-px bg-slate-300" />
              <span className="absolute bg-white px-2 text-xs text-slate-500">OR</span>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={appDownloadUrl}
                target="_blank"
                className="flex w-[170px] items-center justify-center gap-2 rounded-full bg-black px-4 py-2 text-white"
              >
                <AppStoreLogo className="h-4 w-4" />
                <span className="text-sm">App Store</span>
              </a>

              <a
                href={appDownloadUrl}
                target="_blank"
                className="flex w-[170px] items-center justify-center gap-2 rounded-full bg-black px-4 py-2 text-white"
              >
                <Play className="h-4 w-4 fill-current" />
                <span className="text-sm">Google Play</span>
              </a>
            </div>

          </div>

        </div>

      </div>

      <div className="relative hidden md:flex ml-[-182px] items-center justify-center">

        <div className="absolute right-0 top-0 h-full w-[56%] bg-gradient-to-b from-brand-600 to-brand-800 rounded-l-[26px]" />

        <div className="relative z-10 h-[440px] w-[440px]">
          <Image
            src="/HomePage/PhoneGetApp.png"
            alt="App"
            fill
            className="object-contain"
          />
        </div>

        <div className="absolute bottom-10 h-8 w-[40%] rounded-full bg-black/20 blur-2xl" />

      </div>

    </div>

  </DialogContent>
</Dialog>
    </nav>
  )
})