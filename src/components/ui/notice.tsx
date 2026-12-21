type Tone = "info" | "warn" | "error" | "success";

const tones: Record<Tone, string> = {
  info: "border-border bg-surface text-ink-muted",
  warn: "border-amber bg-amber-tint text-amber-ink",
  error: "border-error bg-surface text-error",
  success: "border-success bg-surface text-success",
};

export function Notice({
  tone = "info",
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={["rounded-[8px] border p-4 text-sm", tones[tone]].join(" ")}>
      {title ? <p className="font-semibold text-ink">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  );
}

export function StateBlock({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[12px] border border-border bg-surface p-6">
      <h2 className="text-[1.375rem]">{title}</h2>
      <div className="measure mt-2 text-ink-muted">{children}</div>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
