import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MonitorCheck, NotebookPen, Timer } from "lucide-react";
import { SampleQuestionMoment } from "@/components/marketing/sample-question";
import { ButtonLink } from "@/components/ui/button";
import { LANDING_SAMPLE } from "@/features/questions/sample";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
};

const promises = [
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
      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 sm:pt-20">
          <p className="text-sm font-medium text-primary">
            Computer-based UTME practice
          </p>
          <h1 className="mt-3 max-w-3xl text-[clamp(2.25rem,6vw,4rem)] font-[650] leading-[1.05] text-ink">
            Practise like it is exam day.
          </h1>
          <p className="measure mt-5 text-lg text-ink-muted">
            Full mocks on a screen that matches the CBT interface, a review of
            every option, and a dashboard that tells you what to study next.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/sign-up" size="lg">
              Start with a free sample
            </ButtonLink>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-12 items-center rounded-[8px] px-3 text-base font-medium text-primary hover:bg-primary-tint"
            >
              See how a mock runs
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </Link>
          </div>
          <p className="measure mt-4 text-[0.8125rem] text-ink-muted">
            No NIN, no registration details, no promises about scores.
          </p>
        </div>
      </section>

      <SampleQuestionMoment question={LANDING_SAMPLE} />

      <section
        aria-labelledby="what-you-get"
        className="border-y border-border bg-surface"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <h2 id="what-you-get" className="text-[1.375rem]">
            What you get
          </h2>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {promises.map((item) => (
              <div
                key={item.title}
                className="grid gap-3 py-6 sm:grid-cols-[1fr_2fr] sm:gap-8"
              >
                <dt className="flex items-start gap-3 text-base font-semibold text-ink">
                  <item.icon aria-hidden="true" className="mt-1 size-5 text-primary" />
                  {item.title}
                </dt>
                <dd className="measure text-ink-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="honesty" className="mx-auto w-full max-w-6xl px-4 py-16">
        <h2 id="honesty" className="text-[1.375rem]">
          What we will not do
        </h2>
        <ul className="measure mt-4 space-y-2 text-ink-muted">
          <li>We will not sell predicted, leaked or &quot;expo&quot; questions.</li>
          <li>We will not promise a score, an admission or a rank.</li>
          <li>We will not ask for your NIN, biometrics or JAMB profile code.</li>
          <li>
            We will not copy another publisher&apos;s question bank. Every item
            is written for us, and sample items are labelled SAMPLE.
          </li>
        </ul>
        <p className="measure mt-6 text-sm text-ink-muted">
          {INDEPENDENCE_NOTICE}
        </p>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-14">
          <h2 className="text-[1.75rem]">Start with one question</h2>
          <p className="measure mt-2 text-ink-muted">
            The sample is free and needs no account. An account adds four
            subjects, the diagnostic, and a dashboard that tracks your topics.
          </p>
          <div className="mt-6">
            <ButtonLink href="/sign-up" size="lg">
              Create a free account
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
