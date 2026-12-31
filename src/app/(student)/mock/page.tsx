import type { Metadata } from "next";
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
    <div className="space-y-10">
      <header className="page-band" style={{ "--band": "var(--cover-wine)" } as React.CSSProperties}>
        <p className="text-[0.9375rem] font-semibold text-primary">Exam mode</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
          Full mocks
        </h1>
        <p className="measure mt-3 text-ink-muted">
          A mock runs on the exam screen with a server-timed clock. You see your
          raw counts and a full review after you submit.
        </p>
      </header>

      {templates.length === 0 ? (
        <Notice tone="warn" title="Mock is closed">
          Check back soon. Topic practice is open.
        </Notice>
      ) : (
        <ul className="space-y-5">
          {templates.map((template) => (
            <li key={template.id} className="panel p-7 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[1.5rem] tracking-[-0.025em]">
                  {template.name}
                </h2>
                {template.is_sample ? (
                  <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.04em] text-ink-muted">
                    {SAMPLE_LABEL}
                  </span>
                ) : null}
              </div>
              <p className="numbers mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-ink-muted">
                <span>{template.question_count} questions</span>
                <span>{Math.round(template.duration_seconds / 60)} minutes</span>
                <span>Options A to D</span>
              </p>
              {template.notes ? (
                <p className="measure mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">
                  {template.notes}
                </p>
              ) : null}
              <p className="mt-3 text-sm text-ink-muted">A shorter paper with less time runs while the question bank grows.</p>
              <div className="mt-6">
                <StartAttempt
                  mode="mock"
                  templateId={template.id}
                  label="Start this mock"
                  size="lg"
                />
              </div>
            </li>
          ))}
        </ul>
      )}

    </div>
  );
}
