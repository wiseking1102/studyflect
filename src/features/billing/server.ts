import "server-only";

import { createAdminSupabase } from "@/lib/supabase/server";
import { getSettings } from "@/features/settings/server";
import { decideAccess, type Access } from "./access";

/**
 * Payment locks apply only when an admin switched them on AND a Paystack key
 * exists, so nobody is ever locked out with no way to pay.
 */
export async function paymentsLive() {
  const settings = await getSettings();
  return settings.paymentsOn && Boolean(process.env.PAYSTACK_SECRET_KEY);
}

export async function getAccess(userId: string): Promise<Access> {
  const settings = await getSettings();
  const enforced = await paymentsLive();
  const admin = createAdminSupabase();
  const [user, staff, paid] = await Promise.all([
    admin.auth.admin.getUserById(userId),
    admin.from("admin_roles").select("role").eq("user_id", userId).limit(1),
    admin.from("payments").select("expires_at").eq("user_id", userId).eq("status", "paid")
      .order("expires_at", { ascending: false }).limit(1),
  ]);
  return decideAccess({
    enforced,
    isStaff: (staff.data?.length ?? 0) > 0,
    signedUpAt: user.data.user?.created_at ?? new Date().toISOString(),
    trialDays: settings.trialDays,
    paidUntil: (paid.data?.[0]?.expires_at as string | undefined) ?? null,
    now: new Date(),
  });
}

async function paystack(path: string, init?: RequestInit) {
  const response = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
  });
  const body = (await response.json()) as { status?: boolean; data?: Record<string, unknown> };
  if (!response.ok || !body.status || !body.data) throw new Error("Paystack request failed.");
  return body.data;
}

export async function startCheckout(userId: string, email: string, origin: string) {
  const settings = await getSettings();
  const reference = `sf_${crypto.randomUUID().replaceAll("-", "")}`;
  const amount = settings.priceNaira * 100;
  const { error } = await createAdminSupabase().from("payments").insert({
    user_id: userId, reference, amount_kobo: amount, access_days: settings.accessDays,
  });
  if (error) throw new Error("Could not record the payment.");
  const data = await paystack("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email, amount, currency: "NGN", reference,
      callback_url: `${origin}/billing/callback`,
    }),
  });
  return String(data.authorization_url);
}

/** Asks Paystack for the truth, then grants access once. Safe to call twice. */
export async function confirmPayment(reference: string) {
  if (!/^sf_[a-f0-9]{32}$/.test(reference)) return false;
  const admin = createAdminSupabase();
  const { data: row } = await admin.from("payments")
    .select("id, amount_kobo, access_days, status").eq("reference", reference).maybeSingle();
  if (!row) return false;
  if (row.status === "paid") return true;
  const data = await paystack(`/transaction/verify/${reference}`);
  if (data.status !== "success" || data.currency !== "NGN" || Number(data.amount) < row.amount_kobo) return false;
  const now = new Date();
  const { error } = await admin.from("payments").update({
    status: "paid",
    paid_at: now.toISOString(),
    expires_at: new Date(now.getTime() + row.access_days * 86_400_000).toISOString(),
  }).eq("id", row.id).eq("status", "pending");
  return !error;
}
