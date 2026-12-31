"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { paymentsLive, startCheckout } from "@/features/billing/server";

export async function checkoutAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (!(await paymentsLive())) redirect("/upgrade");
  if (!user.email) redirect("/upgrade?status=email");
  const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const url = await startCheckout(user.id, user.email, origin).catch(() => null);
  redirect(url ?? "/upgrade?status=error");
}
