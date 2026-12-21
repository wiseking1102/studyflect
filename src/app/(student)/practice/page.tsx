import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfileContext, listTopicsWithMastery } from "@/features/auth/profile";
import { StartAttempt } from "@/components/student/start-attempt";
import { Notice } from "@/components/ui/notice";
import { SAMPLE_LABEL } from "@/config/brand";

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; topic?: string; mode?: string }>;
}) {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");
  if (profile.subjects.length === 0) redirect("/onboarding");

  const params = await searchParams;
  const topics = await listTopicsWithMastery(profile.userId);
  const activeSubject = profile.subjects.find(
    (subject) => subject.id === params.subject,
  );

  const diagnostics = params.mode === "diagnostic";

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[1.75rem]">Practise by topic</h1>
        <p className="measure mt-2 text-ink-muted">
          Practice mode gives feedback after each answer. Pick a subject first,
          then a topic. Ten questions per set.
        </p>
      </header>

      {diagnostics ? (
        <Notice tone="info" title="Short diagnostic">
          Two questions from each of your four subjects. It sets your first
          topic list. You can retake it whenever you like.
          <div className="mt-3">
            <StartAttempt mode="diagnostic" label="Start the diagnostic" />
          </div>
        </Notice>
      ) : null}

      <section aria-labelledby="subjects">
        <h2 id="subjects" className="text-[1.375rem]">
          Your subjects
        </h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {profile.subjects.map((subject) => {
            const selected = activeSubject?.id === subject.id;
            return (
              <li key={subject.id}>
                <Link
                  href={`/practice?subject=${subject.id}`}
                  aria-current={selected ? "true" : undefined}
                  className={[
                    "flex min-h-14 items-center justify-between rounded-[8px] border px-4 text-base",
                    selected
                      ? "border-primary bg-primary-tint text-ink"
                      : "border-border-strong bg-surface text-ink hover:border-primary",
                  ].join(" ")}
                >
                  {subject.name}
                  <span className="text-sm text-ink-muted">
                    {topics.filter((topic) => topic.subjectId === subject.id).length}{" "}
                    topics
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-4">
          <StartAttempt
            mode="practice"
            subjectId={activeSubject?.id}
            label={
              activeSubject
                ? `Practise ${activeSubject.name}`
                : "Practise a mixed set"
            }
            variant="secondary"
          />
        </div>
      </section>

      {activeSubject ? (
        <section aria-labelledby="topics">
          <h2 id="topics" className="text-[1.375rem]">
            {activeSubject.name} topics
          </h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {topics
              .filter((topic) => topic.subjectId === activeSubject.id)
              .map((topic) => {
                const selected = params.topic === topic.id;
                return (
                  <li
                    key={topic.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-base text-ink">{topic.title}</p>
                      <p className="numbers text-sm text-ink-muted">
                        {topic.correct} correct / {topic.wrong} wrong so far
                      </p>
                    </div>
                    <StartAttempt
                      mode="practice"
                      subjectId={activeSubject.id}
                      topicId={topic.id}
                      label={selected ? "Start this topic" : "Practise this topic"}
                      variant="secondary"
                    />
                  </li>
                );
              })}
          </ul>
          {topics.filter((topic) => topic.subjectId === activeSubject.id).length ===
          0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No topics are mapped to this subject yet.
            </p>
          ) : null}
        </section>
      ) : null}

      <p className="text-[0.8125rem] text-ink-muted">
        Every item in this build is {SAMPLE_LABEL} content written for UniPrep.
      </p>
    </div>
  );
}
