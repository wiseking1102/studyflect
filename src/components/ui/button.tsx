import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors duration-[120ms] disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover border border-primary hover:border-primary-hover",
  secondary:
    "bg-surface text-ink border border-border-strong hover:bg-primary-tint",
  quiet: "bg-transparent text-primary hover:bg-primary-tint",
  danger: "bg-error text-white border border-error hover:opacity-90",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-4 text-base",
  lg: "min-h-14 px-6 text-base",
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
