'use client'

import { useState, useEffect, useCallback, memo, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, ChevronDown, LogOut, User } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { cn } from "@/app/lib/utils"
import { useAuth } from "@/app/context/AuthContext"
import { CurrencySwitcher } from "@/app/components/CurrencySwitcher"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/components/ui/dropdown-menu"
import dynamic from "next/dynamic"

const LoginModal = dynamic(
  () => import("@/app/components/LoginModal").then((m) => ({ default: m.LoginModal })),
  { ssr: false }
)

export const Navbar = memo(function Navbar() {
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

  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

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
      isScrolled ? "bg-white/95 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-4"
    )}>
      <div className="max-w-[1380px] mx-auto px-4 flex items-center">

        <div className="flex-1 mr-6">
          <Link href="/" className="flex items-center">
            <Image src="/AmplLogo/AMPLLogo.png" alt="AMPL logo" width={150} height={50} />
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
                  active ? "text-primary" : "text-gray-600 hover:text-primary"
                )}>
                  {link.name}
                  <ChevronDown className={cn("w-4 h-4 transition", openSubmenu === link.name && "rotate-180", active && "text-primary")} />
                </button>

                {openSubmenu === link.name && (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="bg-white border rounded-xl shadow-lg min-w-[220px] py-2">
                      {link.submenu.map(s => (
                        <Link
                          key={s.name}
                          href={s.href}
                          className={cn(
                            "block px-4 py-2 text-sm hover:text-primary hover:bg-gray-50",
                            isActive(s.href) ? "text-primary bg-gray-50" : "text-gray-600"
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
                  isActive(link.href) ? "text-primary" : "text-gray-600 hover:text-primary"
                )}
              >
                {link.name}
              </Link>
            )
          ))}
        </div>

        <div className="hidden lg:flex items-center justify-end gap-3 flex-1 ml-6">
          <CurrencySwitcher />
          <Link href="/#app-download" scroll={true} passHref legacyBehavior>
            <Button variant="outline" size="sm">Get App</Button>
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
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
            <Button onClick={() => setIsLoginModalOpen(true)}>Login</Button>
          )}
        </div>

        <button onClick={() => setIsOpen(true)} className="lg:hidden ml-auto" aria-expanded={isOpen} aria-label="Open navigation menu">
          <Menu />
        </button>
      </div>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-[9999]">
          <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={() => setIsOpen(false)} />

          <div className="absolute left-0 top-0 flex h-dvh w-[86%] max-w-sm flex-col bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
              <Image src="/AmplLogo/AMPLLogo.png" alt="AMPL logo" width={140} height={50} />
              <button onClick={() => setIsOpen(false)} aria-label="Close navigation menu">
                <X />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-1">

              {navLinks.map(link => (
                <div key={link.name} className="border-b border-gray-100">

                  {!link.submenu ? (
                    <Link
                      href={link.href || "#"}
                      className={cn(
                        "block py-3 text-base transition",
                        isActive(link.href) ? "text-primary font-semibold" : "text-gray-700"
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
                          isSubmenuActive(link.submenu) ? "text-primary font-semibold" : "text-gray-800"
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
                                isActive(s.href) ? "text-primary font-semibold" : "text-gray-600"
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


            <div className="border-t bg-white p-5 flex flex-col gap-3">
              <Link href="/#app-download" scroll={true} passHref legacyBehavior>
                <Button className="w-full rounded-lg text-base" >Get App</Button>
              </Link>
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
    </nav>
  )
})