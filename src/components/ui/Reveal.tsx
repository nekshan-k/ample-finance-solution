import type { ReactNode } from "react";

export type RevealVariant = "deal" | "meet" | "stack" | "flip" | "tick" | "unfold" | "zoom" | "wipe";

/** Children enter with the named motion; see styles/motion.css. */
export function Reveal({
  variant,
  as: Tag = "div",
  className,
  children,
}: {
  variant: RevealVariant;
  as?: "div" | "ul" | "ol";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag data-reveal={variant} className={className}>
      {children}
    </Tag>
  );
}
