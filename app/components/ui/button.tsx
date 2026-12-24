"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { prefersReducedMotion } from "@/app/lib/motion/hooks";
import { cn } from "@/app/lib/utils";

/**
 * Buttons follow the section tone automatically: on light sections `default` is brand teal with
 * white text; inside [data-tone="dark"] (or .dark) it becomes gold with ink text.
 * Solid and outlined buttons are magnetic (they lean towards the cursor); opt out with magnetic={false}.
 */
const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold",
    "transition-[background-color,color,border-color,box-shadow,transform] duration-fast ease-in-out-smooth",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
    "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-fast",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-token-sm hover:bg-primary/90 hover:shadow-token-card",
        /** Brand gradient — the main CTA */
        hero:
          "btn-fill gradient-to-secondary text-primary-foreground shadow-token-card hover:shadow-token-glow hover:[&_svg:last-child]:translate-x-1",
        gradient:
          "btn-fill gradient-to-secondary text-primary-foreground shadow-token-card hover:shadow-token-glow",
        secondary:
          "border border-foreground/15 bg-transparent text-foreground hover:border-foreground/30 hover:bg-foreground/[0.04]",
        outline:
          "border border-primary/40 bg-transparent text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground",
        ghost: "text-foreground/80 hover:bg-accent hover:text-accent-foreground",
        link: "rounded-none text-highlight underline-offset-4 hover:underline",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        success: "bg-success text-success-foreground hover:bg-success/90",
      },
      size: {
        default: "h-11 px-6 text-sm",
        sm: "h-10 px-4 text-sm",
        lg: "h-12 px-7 text-base",
        xl: "h-14 px-9 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

/** Furthest the button travels towards the cursor, px. Kept small so the cursor never falls off it. */
const PULL_X = 10;
const PULL_Y = 7;

function follow(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  el.setAttribute("data-magnet", "");
  el.style.translate = `${((px - 0.5) * 2 * PULL_X).toFixed(1)}px ${((py - 0.5) * 2 * PULL_Y).toFixed(1)}px`;
  el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
}

function release(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.removeAttribute("data-magnet");
  e.currentTarget.style.translate = "";
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Cursor-follow. Defaults to on, except for ghost, link and icon buttons. */
  magnetic?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, magnetic, onPointerMove, onPointerLeave, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const pull = magnetic ?? (variant !== "ghost" && variant !== "link" && size !== "icon");
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), pull && "btn-magnet", className)}
        ref={ref}
        {...props}
        onPointerMove={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerMove?.(e);
          if (pull) follow(e);
        }}
        onPointerLeave={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerLeave?.(e);
          if (pull) release(e);
        }}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
