import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-action text-action-on hover:brightness-110",
  secondary: "border border-line/40 bg-surface/70 text-text hover:border-link hover:text-link",
  onNight: "border border-night-on/30 text-night-on hover:border-gold hover:text-gold",
  gold: "bg-gold text-night hover:brightness-110",
};

const sizes = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
};

export type ButtonStyle = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function buttonClass({ variant = "primary", size = "md" }: ButtonStyle = {}, extra?: string) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition-[transform,filter,color,border-color] duration-fast ease-out active:scale-[0.96] disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    extra,
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
