"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";

export async function markRevisionDoneAction(formData: FormData) {
  const id = formData.get("id");
  if (typeof id !== "string") return;

  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return;

  await supabase
    .from("revision_items")
    .update({ status: "done", done_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/revision");
  revalidatePath("/dashboard");
}
