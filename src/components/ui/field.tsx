import type { ComponentProps } from "react";

const control =
  "min-h-12 w-full rounded-[8px] border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={[control, className].join(" ")} {...props} />;
}

export function Select({
  className = "",
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select className={[control, className].join(" ")} {...props}>
      {children}
    </select>
  );
}

export function Label({ className = "", ...props }: ComponentProps<"label">) {
  return (
    <label
      className={["block text-sm font-medium text-ink", className].join(" ")}
      {...props}
    />
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-1 text-sm text-error">
      {children}
    </p>
  );
}

export function FieldHint({ children }: { children?: string }) {
  if (!children) return null;
  return <p className="mt-1 text-[0.8125rem] text-ink-muted">{children}</p>;
}
