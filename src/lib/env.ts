const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";

export const isSupabaseConfigured = url.length > 0 && publishableKey.length > 0;

export const supabaseUrl = url;
export const supabasePublishableKey = publishableKey;

/**
 * Server-only secret key. Never import this from a Client Component.
 * Throws when missing so a misconfigured deploy fails loudly instead of
 * silently writing with the publishable key.
 */
export function requireSecretKey(): string {
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is not set. Add it to the environment before using privileged features.",
    );
  }
  return secretKey;
}

/** Clock skew allowance for answer writes, in seconds. */
export const ANSWER_GRACE_SECONDS = 30;
