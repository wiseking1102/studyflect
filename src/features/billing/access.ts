export type Access =
  | { pro: true; reason: "open" | "paid" | "staff"; until: string | null }
  | { pro: true; reason: "trial"; until: string }
  | { pro: false; reason: "ended"; until: null };

/** Pure rule, so it can be tested. Times are ISO strings from the server. */
export function decideAccess(input: {
  enforced: boolean;
  isStaff: boolean;
  signedUpAt: string;
  trialDays: number;
  paidUntil: string | null;
  now: Date;
}): Access {
  const { enforced, isStaff, signedUpAt, trialDays, paidUntil, now } = input;
  if (!enforced) return { pro: true, reason: "open", until: null };
  if (isStaff) return { pro: true, reason: "staff", until: null };
  if (paidUntil && new Date(paidUntil) > now) return { pro: true, reason: "paid", until: paidUntil };
  const trialEnd = new Date(new Date(signedUpAt).getTime() + trialDays * 86_400_000);
  if (trialEnd > now) return { pro: true, reason: "trial", until: trialEnd.toISOString() };
  return { pro: false, reason: "ended", until: null };
}
