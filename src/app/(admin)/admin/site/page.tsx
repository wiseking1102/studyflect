import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/features/admin/access";
import { getSettings } from "@/features/settings/server";
import { saveSettingsAction, setMockAction } from "./actions";

export const metadata: Metadata = { title: "Website" };

const input = "mt-1 min-h-12 w-full rounded-[12px] border border-border-strong bg-surface px-3 text-ink";

export default async function AdminSitePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { supabase } = await requireAdmin(["admin"]);
  const [{ saved }, settings, { count }] = await Promise.all([
    searchParams,
    getSettings(),
    supabase.from("exam_templates").select("id", { count: "exact", head: true }).eq("is_active", true).neq("code", "sample-diagnostic"),
  ]);
  const mockOn = (count ?? 0) > 0;
  const hasKey = Boolean(process.env.PAYSTACK_SECRET_KEY);
  const fields = [
    ["priceNaira", "Price (naira)", "number", settings.priceNaira],
    ["trialDays", "Free trial (days)", "number", settings.trialDays],
    ["accessDays", "Paid access (days)", "number", settings.accessDays],
    ["headline", "Home headline", "text", settings.headline],
    ["subheadline", "Home subtitle", "text", settings.subheadline],
    ["ctaLabel", "Main button", "text", settings.ctaLabel],
    ["announcement", "Announcement bar (empty hides it)", "text", settings.announcement],
    ["supportEmail", "Support email", "email", settings.supportEmail],
  ] as const;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold text-ink">Website</h1>
      <section className="panel flex items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-semibold text-ink">Mock exam</h2>
          <p className="mt-1 text-sm text-ink-muted">{mockOn ? "Students can take it now." : "Hidden from students."}</p>
        </div>
        <form action={setMockAction}>
          <input type="hidden" name="on" value={String(!mockOn)} />
          <button type="submit" role="switch" aria-checked={mockOn} aria-label="Mock exam"
            className={`relative h-12 w-20 shrink-0 rounded-full transition-colors ${mockOn ? "bg-primary" : "bg-border-strong"}`}>
            <span aria-hidden="true" className={`absolute top-1 size-10 rounded-full bg-surface transition-all ${mockOn ? "left-9" : "left-1"}`} />
          </button>
        </form>
      </section>

      <form action={saveSettingsAction} className="panel grid gap-4 p-5">
        {saved ? <p role="status" className="font-semibold text-success">Saved.</p> : null}
        <label className="flex min-h-12 items-center justify-between gap-4 font-semibold text-ink">
          Charge after the free trial
          <input type="checkbox" name="paymentsOn" defaultChecked={settings.paymentsOn} className="size-6 accent-[var(--primary)]" />
        </label>
        {!hasKey ? <p className="text-sm text-ink-muted">Nothing is charged or locked until the Paystack key is added in Vercel.</p> : null}
        {fields.map(([name, label, type, value]) => (
          <label key={name} className="text-sm font-medium text-ink">
            {label}
            <input name={name} type={type} defaultValue={value} className={input} />
          </label>
        ))}
        <Button type="submit" size="lg">Save</Button>
      </form>
    </div>
  );
}
