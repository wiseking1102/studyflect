import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  isSupabaseConfigured,
  requireSecretKey,
  supabasePublishableKey,
  supabaseUrl,
} from "@/lib/env";

/** Cookie-based client for the signed-in user. */
export async function createServerSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured for this environment.");
  }
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component render. The proxy refreshes cookies.
        }
      },
    },
  });
}

/** Secret-key client. Bypasses RLS. Use only after an explicit permission check. */
export function createAdminSupabase() {
  return createSupabaseClient(supabaseUrl, requireSecretKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type CurrentUser = {
  id: string;
  email: string | null;
};

/** Reads the verified claims. Never use getSession() on the server. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return {
    id: String(data.claims.sub),
    email: typeof data.claims.email === "string" ? data.claims.email : null,
  };
}
