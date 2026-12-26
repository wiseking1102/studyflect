import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Bookshelf } from "@/components/marketing/bookshelf";
import { HeroBooks } from "@/components/marketing/hero-books";
import { ScrollScene } from "@/components/marketing/scroll-scene";
import { StoryBook } from "@/components/marketing/story-book";
import { SampleQuestionMoment } from "@/components/marketing/sample-question";
import { ExamPreview } from "@/components/marketing/exam-preview";
import { ButtonLink } from "@/components/ui/button";
import { LANDING_SAMPLE } from "@/features/questions/sample";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME, TAGLINE } from "@/config/brand";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
};

export default function LandingPage() {
  return (
    <>
      <section className="overflow-hidden bg-brand-deep">
        <ScrollScene tilt className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 py-12 text-center lg:grid-cols-2 lg:py-24 lg:text-left">
          <div>
            <p className="text-[0.9375rem] font-semibold text-[var(--cover-amber)]">Computer-based UTME practice</p>
            <h1 className="mt-3 text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white">
              Practise like it is exam day.
            </h1>
            <p className="measure mx-auto mt-5 text-[1.125rem] leading-relaxed text-brand-mist lg:mx-0">
              Full mocks on a screen that matches the CBT interface, a review of every option, and a dashboard that tells you what to study next.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start">
              <ButtonLink href="/sign-up" size="lg" variant="accent">Start with a free sample</ButtonLink>
              <Link href="/how-it-works" className="inline-flex min-h-12 items-center text-[1.0625rem] font-medium text-white hover:underline">
                See how a mock runs
                <ChevronRight aria-hidden="true" className="ml-0.5 size-4" />
              </Link>
            </div>
            <p className="mt-5 text-[0.8125rem] text-brand-mist">No NIN, no registration details, no promises about scores.</p>
          </div>
          <HeroBooks />
        </ScrollScene>
      </section>

      <StoryBook />

      <section className="bg-surface px-5 pb-4">
        <div className="rise mx-auto max-w-6xl"><ExamPreview /></div>
      </section>

      <SampleQuestionMoment question={LANDING_SAMPLE} />

      <Bookshelf />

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
