import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { INDEPENDENCE_NOTICE } from "@/config/brand";
import { getSettings } from "@/features/settings/server";
import { naira } from "@/features/settings/schema";

export const metadata: Metadata = { title: "Pricing" };

export const revalidate = 60;

export default async function PricingPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-20">
      <header className="page-band" style={{ "--band": "var(--cover-teal)" } as React.CSSProperties}>
      <p className="text-[0.9375rem] font-semibold text-primary">Pricing</p>
      <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
        Simple and honest
      </h1>
      <p className="measure mt-3 text-[1.0625rem] text-ink-muted">
        Try Pro free for {settings.trialDays} days. After that, pay once to keep going.
      </p>
      </header>

      <div className="mt-8 rounded-[24px] bg-surface p-7 shadow-[var(--shadow-soft)] sm:p-9">
        <h2 className="text-[1.5rem] tracking-[-0.025em]">Pro</h2>
        <p className="numbers mt-3 text-[2.25rem] font-semibold leading-none tracking-[-0.03em] text-ink">
          {naira(settings.priceNaira)}
        </p>
        <ul className="measure mt-4 space-y-2 text-sm text-ink-muted">
          <li>One payment for {settings.accessDays} days. It does not renew by itself.</li>
          <li>Full mocks and topic practice.</li>
          <li>No card needed for the free trial.</li>
        </ul>
        <div className="mt-6">
          <ButtonLink href="/sign-up">Start free trial</ButtonLink>
        </div>
      </div>

      <p className="measure mt-8 text-sm text-ink-muted">
        {INDEPENDENCE_NOTICE}
      </p>
    </div>
  );
}
