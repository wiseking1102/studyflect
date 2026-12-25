import "server-only";
import { redirect } from "next/navigation";
import { createAdminSupabase, getCurrentUser } from "@/lib/supabase/server";
export type AdminRole = "admin" | "reviewer" | "editor";
export async function requireAdmin(allowed: AdminRole[] = ["admin","reviewer","editor"]) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const supabase = createAdminSupabase();
  const { data, error } = await supabase.from("admin_roles").select("role").eq("user_id", user.id);
  if (error) throw new Error("Could not verify administrator access.");
  const roles = (data ?? []).map((row) => row.role as AdminRole);
  const role = (["admin","reviewer","editor"] as AdminRole[]).find((item) => roles.includes(item));
  if (!role || !allowed.includes(role)) redirect("/dashboard");
  return { user, role, supabase };
}
