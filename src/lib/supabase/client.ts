"use client";

import { createBrowserClient } from "@supabase/ssr";
import {
  supabasePublishableKey,
  supabaseUrl,
  isSupabaseConfigured,
} from "@/lib/env";

export function createClient() {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured for this environment.");
  }
  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}
