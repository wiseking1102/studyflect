import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAccess, paymentsLive } from "@/features/billing/server";
import { getSettings } from "@/features/settings/server";
import { naira } from "@/features/settings/schema";
import { checkoutAction } from "./actions";

export const metadata: Metadata = { title: "Pro" };

const MESSAGES: Record<string, string> = {
  paid: "Payment received. Pro is on.",
  pending: "We have not confirmed that payment yet. If you were charged, refresh in a minute.",
  email: "Add an email address to your account before paying.",
  error: "Checkout did not open. Try again.",
};

export default async function UpgradePage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const [{ status }, settings, access, live] = await Promise.all([
    searchParams, getSettings(), getAccess(user.id), paymentsLive(),
  ]);
  const until = access.until
    ? new Date(access.until).toLocaleDateString("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" })
    : null;

  return (
    <div className="max-w-xl space-y-5">
      {status && MESSAGES[status] ? <Notice tone="info" title={MESSAGES[status]}>{" "}</Notice> : null}
      <div className="panel p-7">
        <h1 className="text-[2rem] tracking-[-0.03em]">StudyFlect Pro</h1>
        <p className="numbers mt-3 text-[2.5rem] font-semibold leading-none text-ink">{naira(settings.priceNaira)}</p>
        <p className="mt-3 text-ink-muted">
          One payment for {settings.accessDays} days of full mocks and topic practice. It does not renew by itself.
        </p>
        <p className="mt-3 font-semibold text-ink">
          {access.reason === "trial" ? `Free trial ends ${until}.`
            : access.reason === "paid" ? `Pro is active until ${until}.`
            : access.reason === "ended" ? "Your free trial has ended."
            : "Everything is open right now."}
        </p>
        {live && access.reason !== "paid" && access.reason !== "staff" ? (
          <form action={checkoutAction} className="mt-6">
            <Button type="submit" size="lg" block>Pay {naira(settings.priceNaira)}</Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
