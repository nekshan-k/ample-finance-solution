"use client";

import { ReactNode, memo } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import ThemeModeToggle from "@/app/components/ThemeModeToggle";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = memo(function Layout({ children }: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground transition-colors">
      <Navbar />
      <ThemeModeToggle />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
    </div>
  );
});

