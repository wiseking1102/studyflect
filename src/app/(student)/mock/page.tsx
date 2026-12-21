import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfileContext } from "@/features/auth/profile";
import { createAdminSupabase } from "@/lib/supabase/server";
import { StartAttempt } from "@/components/student/start-attempt";
import { Notice } from "@/components/ui/notice";
import { SAMPLE_LABEL } from "@/config/brand";

export const metadata: Metadata = { title: "Mocks" };

type Template = {
  id: string;
  code: string;
  name: string;
  duration_seconds: number;
  question_count: number;
  is_sample: boolean;
  notes: string | null;
};

export default async function MockPage() {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");
  if (profile.subjects.length === 0) redirect("/onboarding");

  const admin = createAdminSupabase();
  const { data } = await admin
    .from("exam_templates")
    .select("id, code, name, duration_seconds, question_count, is_sample, notes")
    .eq("is_active", true)
    .order("created_at", { ascending: true });
  const templates = ((data ?? []) as Template[]).filter(
    (template) => template.code !== "sample-diagnostic",
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[1.75rem]">Full mocks</h1>
        <p className="measure mt-2 text-ink-muted">
          A mock runs on the exam screen with a server-timed clock. You see your
          raw counts and a full review after you submit.
        </p>
      </header>

      {templates.length === 0 ? (
        <Notice tone="warn" title="No active mock template">
          An administrator needs to seed an exam template before mocks can run.
        </Notice>
      ) : (
        <ul className="space-y-4">
          {templates.map((template) => (
            <li
              key={template.id}
              className="rounded-[12px] border border-border bg-surface p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[1.375rem]">{template.name}</h2>
                {template.is_sample ? (
                  <span className="rounded-[8px] border border-border px-2 py-0.5 text-[0.8125rem] text-ink-muted">
                    {SAMPLE_LABEL}
                  </span>
                ) : null}
              </div>
              <p className="numbers mt-2 text-sm text-ink-muted">
                {template.question_count} questions ·{" "}
                {Math.round(template.duration_seconds / 60)} minutes · options A
                to D
              </p>
              {template.notes ? (
                <p className="measure mt-2 text-sm text-ink-muted">
                  {template.notes}
                </p>
              ) : null}
              <div className="mt-4">
                <StartAttempt
                  mode="mock"
                  templateId={template.id}
                  label="Start this mock"
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="measure text-[0.8125rem] text-ink-muted">
        Exam rules come from the template in the database. The provisional 2026
        manual lists 180 questions and 7,200 seconds. Confirm the 2027 manual
        before you rely on a match.
      </p>

      <p>
        <Link href="/dashboard" className="text-sm text-primary underline">
          Back to dashboard
        </Link>
      </p>
    </div>
  );
}
