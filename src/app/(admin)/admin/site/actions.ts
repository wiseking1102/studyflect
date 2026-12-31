"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/admin/access";
import { parseSettings } from "@/features/settings/schema";

const SECTIONS = [
  { subject_code: "ENG", count: 60 },
  { subject_code: "MTH", count: 40 },
  { subject_code: "PHY", count: 40 },
  { subject_code: "CHM", count: 40 },
];
const CODE = "utme-standard";

/** One switch. Creates the standard UTME paper the first time it is turned on. */
export async function setMockAction(fd: FormData) {
  const { user, supabase } = await requireAdmin(["admin"]);
  const on = fd.get("on") === "true";
  const off = await supabase.from("exam_templates").update({ is_active: false }).neq("code", "sample-diagnostic");
  if (off.error) throw new Error(off.error.message);
  if (on) {
    let { data: cycle } = await supabase.from("exam_cycles").select("id").order("year", { ascending: false }).limit(1).maybeSingle();
    if (!cycle) {
      const { data: board } = await supabase.from("exam_boards").select("id").limit(1).single();
      const made = await supabase.from("exam_cycles")
        .insert({ board_id: board?.id, year: new Date().getFullYear() + 1, status: "open" }).select("id").single();
      if (made.error) throw new Error(made.error.message);
      cycle = made.data;
    }
    const { data: existing } = await supabase.from("exam_templates").select("id").eq("code", CODE).maybeSingle();
    const values = {
      name: "UTME Mock", duration_seconds: 7200, question_count: 180, options_per_question: 4,
      config: { sections: SECTIONS }, is_active: true, is_sample: false,
    };
    const result = existing
      ? await supabase.from("exam_templates").update(values).eq("id", existing.id)
      : await supabase.from("exam_templates").insert({ ...values, code: CODE, cycle_id: cycle!.id });
    if (result.error) throw new Error(result.error.message);
  }
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: on ? "mock.enabled" : "mock.disabled", entity_type: "exam_template", metadata: {} });
  revalidatePath("/admin/site");
  revalidatePath("/mock");
}

export async function saveSettingsAction(fd: FormData) {
  const { user, supabase } = await requireAdmin(["admin"]);
  const raw: Record<string, unknown> = Object.fromEntries(fd.entries());
  raw.paymentsOn = fd.get("paymentsOn") === "on";
  const settings = parseSettings(raw);
  const { error } = await supabase.from("site_settings").upsert(
    Object.entries(settings).map(([key, value]) => ({ key, value, updated_by: user.id, updated_at: new Date().toISOString() })),
  );
  if (error) throw new Error(error.message);
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "site.settings_saved", entity_type: "site_settings", metadata: settings });
  revalidatePath("/", "layout");
  redirect("/admin/site?saved=1");
}
