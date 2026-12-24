"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { Button, type ButtonStyle } from "@/components/ui/Button";

const load = () => import("./AppDownloadModal").then((m) => m.AppDownloadModal);
const AppDownloadModal = dynamic(load, { ssr: false });

export function GetAppButton({ children, className, variant, size }: ButtonStyle & { children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onPointerEnter={() => void load()}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        {children}
      </Button>
      {used && <AppDownloadModal open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
