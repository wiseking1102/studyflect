"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";
import { listSubjects } from "@/features/auth/profile";

export type OnboardingState = { error?: string };

export async function saveSubjectsAction(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/sign-in");

  const chosen = formData
    .getAll("subjectIds")
    .filter((value): value is string => typeof value === "string");

  const subjects = await listSubjects();
  const validIds = new Set(subjects.map((subject) => subject.id));
  const english = subjects.find((subject) => subject.code === "ENG");

  const unique = [...new Set(chosen)].filter((id) => validIds.has(id));
  if (english && !unique.includes(english.id)) {
    unique.unshift(english.id);
  }

  if (unique.length !== 4) {
    return { error: "Choose exactly four subjects. English is already included." };
  }

  const { error: deleteError } = await supabase
    .from("user_subjects")
    .delete()
    .eq("user_id", userId);

  if (deleteError) {
    return { error: "We could not save your subjects. Try again." };
  }

  const { error: insertError } = await supabase.from("user_subjects").insert(
    unique.map((subjectId) => ({ user_id: userId, subject_id: subjectId })),
  );

  if (insertError) {
    return { error: "We could not save your subjects. Try again." };
  }

  await supabase
    .from("profiles")
    .update({ onboarded_at: new Date().toISOString() })
    .eq("id", userId);

  revalidatePath("/dashboard");
  redirect("/dashboard?welcome=1");
}
