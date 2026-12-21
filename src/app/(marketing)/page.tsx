import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MonitorCheck, NotebookPen, Timer } from "lucide-react";
import { SampleQuestionMoment } from "@/components/marketing/sample-question";
import { ExamPreview } from "@/components/marketing/exam-preview";
import { ButtonLink } from "@/components/ui/button";
import { LANDING_SAMPLE } from "@/features/questions/sample";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME, TAGLINE } from "@/config/brand";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
};

const features = [
  {
    icon: MonitorCheck,
    title: "The real exam screen, rehearsed",
    body: "Question map, subject tabs, a server-timed clock and answers that survive a dropped connection. You meet the interface before exam day, not on it.",
  },
  {
    icon: NotebookPen,
    title: "Every mistake becomes a task",
    body: "Each wrong option gets an explanation, the syllabus topic, and one revision task. Your mistakes collect in one list you can work through.",
  },
  {
    icon: Timer,
    title: "Raw scores, honest review",
    body: "You see correct, wrong, unanswered and time used, with the number of questions in each paper. We do not invent a JAMB score.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-16 text-center sm:pb-28 sm:pt-24">
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-primary">
            Computer-based UTME practice
          </p>
          <h1 className="mx-auto mt-3 max-w-4xl text-[clamp(2.5rem,7vw,4.75rem)] font-bold leading-[1.03] tracking-[-0.035em] text-ink">
            Practise like it is exam day.
          </h1>
          <p className="measure mx-auto mt-5 text-[1.1875rem] leading-relaxed text-ink-muted sm:text-[1.3125rem]">
            Full mocks on a screen that matches the CBT interface, a review of
            every option, and a dashboard that tells you what to study next.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            <ButtonLink href="/sign-up" size="lg">
              Start with a free sample
            </ButtonLink>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-11 items-center rounded-full px-2 text-[1.0625rem] font-medium text-primary hover:underline"
            >
              See how a mock runs
              <ChevronRight aria-hidden="true" className="ml-0.5 size-4" />
            </Link>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-[0.8125rem] text-ink-muted">
            No NIN, no registration details, no promises about scores.
          </p>
          <ExamPreview />
        </div>
      </section>

      <SampleQuestionMoment question={LANDING_SAMPLE} />

      <section
        aria-labelledby="what-you-get"
        className="bg-surface"
      >
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[0.9375rem] font-semibold text-primary">
              Built for the day
            </p>
            <h2
              id="what-you-get"
              className="mt-2 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]"
            >
              Everything you need between a wrong answer and the next one.
            </h2>
          </div>
          <dl className="mx-auto mt-14 max-w-4xl space-y-12">
            {features.map((item) => (
              <div
                key={item.title}
                className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8"
              >
                <span className="flex size-14 items-center justify-center rounded-[18px] bg-primary-tint text-primary">
                  <item.icon aria-hidden="true" className="size-7" />
                </span>
                <div>
                  <dt className="text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">
                    {item.title}
                  </dt>
                  <dd className="measure mt-2 text-[1.0625rem] leading-relaxed text-ink-muted">
                    {item.body}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="honesty" className="mx-auto w-full max-w-6xl px-5 py-20 sm:py-28">
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <p className="text-[0.9375rem] font-semibold text-primary">
              Our rules
            </p>
            <h2
              id="honesty"
              className="mt-2 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]"
            >
              What we will not do.
            </h2>
            <p className="measure mt-4 text-ink-muted">
              {TAGLINE} That promise only holds if we are clear about what this
              product is not.
            </p>
          </div>
          <ul className="space-y-4 self-center">
            {[
              "We will not sell predicted, leaked or expo questions.",
              "We will not promise a score, an admission or a rank.",
              "We will not ask for your NIN, biometrics or JAMB profile code.",
              "We will not copy another publisher's question bank. Every item is written for us, and sample items are labelled SAMPLE.",
            ].map((line) => (
              <li
                key={line}
                className="flex items-start gap-3 text-[1.0625rem] leading-relaxed text-ink"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:pb-28">
        <div className="rounded-[28px] bg-inverse-surface px-6 py-14 text-center sm:px-12 sm:py-20">
          <h2 className="text-[2rem] leading-[1.08] tracking-[-0.03em] text-inverse-ink sm:text-[2.75rem]">
            Start with one question.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-inverse-muted">
            The sample is free and needs no account. An account adds four
            subjects, the diagnostic, and a dashboard that tracks your topics.
          </p>
          <div className="mt-8">
            <ButtonLink href="/sign-up" size="lg" variant="inverse">
              Create a free account
            </ButtonLink>
          </div>
          <p className="mx-auto mt-8 max-w-xl text-[0.8125rem] text-inverse-muted">
            {INDEPENDENCE_NOTICE}
          </p>
        </div>
      </section>
    </>
  );
}
