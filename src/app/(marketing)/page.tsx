import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, ChevronRight, ClipboardCheck, ListChecks, NotebookPen } from "lucide-react";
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

const FEATURES = [
  { href: "/how-it-works", icon: ClipboardCheck, colour: "--cover-blue", title: "Full mocks", body: "Four subjects, one clock, the same layout as a CBT screen." },
  { href: "/subjects", icon: BookOpen, colour: "--cover-teal", title: "Topic practice", body: "Pick a subject and a topic, and get feedback after each answer." },
  { href: "/how-it-works", icon: ListChecks, colour: "--cover-wine", title: "Every option explained", body: "See why the right answer is right and the others are not." },
  { href: "/how-it-works", icon: NotebookPen, colour: "--cover-plum", title: "Revision list", body: "Your mistakes collect in one place with a next task." },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-deep lg:min-h-[46rem]">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[64%]">
          <Image
            src="/media/hero-exam-v2.jpg"
            alt="A student taking a sample StudyFlect exam on a computer in a test centre"
            fill
            priority
            sizes="(min-width: 1024px) 64vw, 100vw"
            className="object-cover object-[60%_55%]"
          />
          <div aria-hidden="true" className="hero-fade" />
        </div>
        <div className="relative mx-auto flex w-full max-w-6xl flex-col justify-center px-5 pb-12 pt-4 lg:min-h-[46rem] lg:py-24">
          <div className="max-w-xl lg:max-w-[28rem]">
            <p className="text-[0.9375rem] font-semibold text-[var(--cover-amber)]">Computer-based UTME practice</p>
            <h1 className="mt-3 text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white">
              {"Practise like it is exam day.".split(" ").map((word, index) => (
                <Fragment key={index}>
                  <span className="word" style={{ "--i": index } as CSSProperties}>{word}</span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className="measure mt-5 text-[1.125rem] leading-relaxed text-brand-mist">
              Full mocks on a screen that matches the CBT interface, a review of every option, and a dashboard that tells you what to study next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/sign-up" size="lg" variant="accent">Start with a free sample</ButtonLink>
              <Link href="/how-it-works" className="inline-flex min-h-12 items-center text-[1.0625rem] font-medium text-white hover:underline">
                See how a mock runs
                <ChevronRight aria-hidden="true" className="ml-0.5 size-4" />
              </Link>
            </div>
            <p className="mt-5 text-[0.8125rem] text-brand-mist">No NIN, no registration details, no promises about scores.</p>
          </div>
        </div>
      </section>

      <section aria-label="What you can do" className="bg-surface px-5 py-12">
        <ul className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="rise">
              <Link href={feature.href} className="lift flex h-full min-h-40 flex-col gap-3 rounded-[20px] p-6 text-white" style={{ background: `var(${feature.colour})` }}>
                <feature.icon aria-hidden="true" className="size-8 text-[var(--cover-amber)]" />
                <span className="text-[1.25rem] font-bold leading-tight">{feature.title}</span>
                <span className="text-[0.9375rem] leading-relaxed">{feature.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <StoryBook />

      <section className="overflow-x-clip bg-primary-tint px-5 pb-14">
        <div className="rise mx-auto max-w-6xl"><ExamPreview /></div>
      </section>

      <div className="bg-amber-tint">
        <SampleQuestionMoment question={LANDING_SAMPLE} />
      </div>

      <Bookshelf />

      <section aria-labelledby="honesty" className="bg-[var(--tint-teal)] px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-16">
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

      <section className="overflow-hidden bg-brand-deep">
        <ScrollScene tilt className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 text-center lg:grid-cols-2 lg:py-24">
          <HeroBooks />
          <div>
          <h2 className="text-[2rem] leading-[1.08] tracking-[-0.03em] text-white sm:text-[2.75rem]">
            Start with one question.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-brand-mist">
            The sample is free and needs no account. An account adds four
            subjects, the diagnostic, and a dashboard that tracks your topics.
          </p>
          <div className="mt-8">
            <ButtonLink href="/sign-up" size="lg" variant="accent">
              Create a free account
            </ButtonLink>
          </div>
          <p className="mx-auto mt-8 max-w-xl text-[0.8125rem] text-brand-mist">
            {INDEPENDENCE_NOTICE}
          </p>
          </div>
        </ScrollScene>
      </section>
    </>
  );
}
