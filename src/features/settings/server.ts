import "server-only";

import { cache } from "react";
import { createAdminSupabase } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS, parseSettings, type SiteSettings } from "./schema";

/** Falls back to the defaults when the database is unreachable (CI, first deploy). */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const { data, error } = await createAdminSupabase().from("site_settings").select("key, value");
    if (error) return DEFAULT_SETTINGS;
    return parseSettings(Object.fromEntries((data ?? []).map((row) => [row.key, row.value])));
  } catch {
    return DEFAULT_SETTINGS;
  }
});
