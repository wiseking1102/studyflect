import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProfileContext, listTopicsWithMastery } from "@/features/auth/profile";
import { StartAttempt } from "@/components/student/start-attempt";
import { Notice } from "@/components/ui/notice";
import { SAMPLE_LABEL } from "@/config/brand";

export const metadata: Metadata = { title: "Practice" };

const COUNTS = [5, 10, 20] as const;

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{
    subject?: string;
    topic?: string;
    mode?: string;
    count?: string;
  }>;
}) {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");
  if (profile.subjects.length === 0) redirect("/onboarding");

  const params = await searchParams;
  const topics = await listTopicsWithMastery(profile.userId);
  const activeSubject = profile.subjects.find(
    (subject) => subject.id === params.subject,
  );
  const requestedCount = Number(params.count);
  const count = COUNTS.includes(requestedCount as (typeof COUNTS)[number])
    ? requestedCount
    : 10;

  const diagnostics = params.mode === "diagnostic";

  function countHref(value: number) {
    const query = new URLSearchParams();
    if (params.subject) query.set("subject", params.subject);
    if (params.topic) query.set("topic", params.topic);
    query.set("count", String(value));
    return `/practice?${query.toString()}`;
  }

  return (
    <div className="space-y-12">
      <header>
        <p className="text-[0.9375rem] font-semibold text-primary">Practice</p>
        <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
          Practise by topic
        </h1>
        <p className="measure mt-3 text-ink-muted">
          Pick a subject, then a topic. Feedback shows after each answer, so a
          mistake never waits until the end. You can choose 5, 10 or 20
          questions.
        </p>
      </header>

      {diagnostics ? (
        <Notice tone="info" title="Short diagnostic">
          Two questions from each of your four subjects. It sets your first
          topic list. You can retake it whenever you like.
          <div className="mt-4">
            <StartAttempt mode="diagnostic" label="Start the diagnostic" />
          </div>
        </Notice>
      ) : null}

      <section aria-labelledby="subjects">
        <h2 id="subjects" className="text-[1.5rem] tracking-[-0.025em]">
          Your subjects
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {profile.subjects.map((subject) => {
            const subjectTopics = topics.filter(
              (topic) => topic.subjectId === subject.id,
            );
            return (
              <li key={subject.id}>
                <div className="panel flex h-full flex-col p-5">
                  <h3 className="text-[1.125rem] font-semibold text-ink">
                    {subject.name}
                  </h3>
                  {subjectTopics.length > 0 ? (
                    <ul className="mt-3 space-y-1.5">
                      {subjectTopics.map((topic) => (
                        <li key={topic.id}>
                          <Link
                            href={`/practice?subject=${subject.id}&topic=${topic.id}`}
                            className="inline-flex min-h-10 items-center gap-1 text-[0.9375rem] text-primary hover:underline"
                          >
                            {topic.title}
                            <ChevronRight aria-hidden="true" className="size-3.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[0.875rem] text-ink-muted">
                      Topics will appear as reviewed syllabus content is added.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="question-count">
        <h2 id="question-count" className="text-[1.5rem] tracking-[-0.025em]">
          Question count
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {COUNTS.map((value) => (
            <Link
              key={value}
              href={countHref(value)}
              aria-current={count === value ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full border px-5 text-[0.9375rem] font-medium transition-colors ${
                count === value
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-ink hover:bg-surface-muted"
              }`}
            >
              {value} questions
            </Link>
          ))}
        </div>
      </section>

      {activeSubject ? (
        <section className="panel p-5">
          <p className="text-[0.9375rem] font-semibold text-primary">
            {activeSubject.name}
          </p>
          <p className="mt-2 text-ink-muted">
            Start a set of {count} questions from this subject.
          </p>
          <div className="mt-4">
            <StartAttempt
              mode="practice"
              subjectId={activeSubject.id}
              topicId={params.topic}
              count={count}
              label={`Start ${count}-question practice`}
            />
          </div>
        </section>
      ) : null}

      <p className="text-[0.8125rem] text-ink-muted">
        Every item in this build is {SAMPLE_LABEL} content written for StudyFlect.
      </p>
    </div>
  );
}
