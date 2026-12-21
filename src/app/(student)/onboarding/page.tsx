import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listSubjects } from "@/features/auth/profile";
import { saveSubjectsAction } from "./actions";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Choose your subjects" };

export default async function OnboardingPage() {
  const subjects = await listSubjects();
  if (subjects.length === 0) {
    redirect("/dashboard");
  }
  return (
    <div className="max-w-2xl">
      <h1 className="text-[1.75rem]">Choose four subjects</h1>
      <p className="measure mt-2 text-ink-muted">
        Pick the four subjects you plan to sit. You can change them later in your
        profile. English is part of every UTME paper, so we add it for you.
      </p>
      <OnboardingForm
        subjects={subjects.map((subject) => ({
          id: subject.id,
          name: subject.name,
          code: subject.code,
        }))}
        action={saveSubjectsAction}
      />
    </div>
  );
}
