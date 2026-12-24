"use client";

import { LogOut } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useSession } from "./useSession";

const load = () => import("./LoginModal").then((m) => m.LoginModal);
const LoginModal = dynamic(load, { ssr: false });

export function AccountButton({ className }: { className?: string }) {
  const { user, setUser, logout } = useSession();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  if (user) {
    return (
      <Button variant="secondary" size="sm" className={className} onClick={logout}>
        <LogOut aria-hidden="true" className="h-4 w-4" /> Logout
      </Button>
    );
  }

  return (
    <>
      <Button
        size="sm"
        className={className}
        onPointerEnter={() => void load()}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        Login
      </Button>
      {used && <LoginModal open={open} onClose={() => setOpen(false)} onLogin={setUser} />}
    </>
  );
}
