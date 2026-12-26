import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "accent" | "primary" | "secondary" | "quiet" | "danger" | "inverse";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  accent: "bg-[var(--cover-amber)] text-brand-deep hover:brightness-105",
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary:
    "bg-surface-muted text-ink hover:bg-border/60",
  quiet: "bg-transparent text-primary hover:bg-primary-tint",
  danger: "bg-error text-white hover:opacity-90",
  inverse: "bg-surface text-ink hover:bg-surface-muted",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-13 px-7 text-[1.0625rem]",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
};

export function buttonClass(
  variant: Variant = "primary",
  size: Size = "md",
  block = false,
) {
  return [base, variants[variant], sizes[size], block ? "w-full" : ""]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[buttonClass(variant, size, block), className].join(" ")}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  block = false,
  className = "",
  ...props
}: ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}) {
  return (
    <Link
      className={[buttonClass(variant, size, block), className].join(" ")}
      {...props}
    />
  );
}
