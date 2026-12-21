"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { SampleQuestion } from "@/features/questions/sample";
import { SAMPLE_LABEL } from "@/config/brand";

type OptionKey = SampleQuestion["options"][number]["key"];

export function SampleQuestionMoment({
  question,
}: {
  question: SampleQuestion;
}) {
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  const chosen = question.options.find((option) => option.key === selected);

  return (
    <section
      aria-labelledby="sample-heading"
      className="mx-auto w-full max-w-6xl px-4 py-16"
    >
      <h2 id="sample-heading" className="text-[1.375rem]">
        Try one question now, before you sign up
      </h2>
      <p className="measure mt-2 text-ink-muted">
        This is a sample item written by our team. Answer it, then scroll to see
        how review works.
      </p>

      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
        <div className="signature-sticky md:sticky md:top-24 md:self-start">
          <div className="rounded-[12px] border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink-muted">
                {question.subject}
              </p>
              <span className="rounded-[8px] border border-border px-2 py-0.5 text-[0.8125rem] font-medium text-ink-muted">
                {SAMPLE_LABEL}
              </span>
            </div>
            <p className="mt-4 text-[1.1875rem] leading-[1.6] text-ink">
              {question.stem}
            </p>
            <fieldset className="mt-6">
              <legend className="sr-only">Answer options</legend>
              <div className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showCorrectness = stage >= 2 && Boolean(selected);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelected(option.key);
                        setStage(2);
                      }}
                      className={[
                        "flex min-h-12 w-full items-start gap-3 rounded-[8px] border p-3 text-left text-base",
                        isSelected
                          ? "border-primary bg-primary-tint"
                          : "border-border-strong bg-surface hover:border-primary",
                      ].join(" ")}
                    >
                      <span className="numbers font-medium text-ink-muted">
                        {option.key}
                      </span>
                      <span className="flex-1 text-ink">{option.text}</span>
                      {showCorrectness ? (
                        option.correct ? (
                          <Check
                            aria-label="Correct option"
                            className="size-5 shrink-0 text-success"
                          />
                        ) : isSelected ? (
                          <X
                            aria-label="Your choice, not correct"
                            className="size-5 shrink-0 text-error"
                          />
                        ) : null
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-4 text-sm text-ink-muted">
              {selected
                ? chosen?.correct
                  ? "Correct. Stage 2 explains why each other option fails."
                  : "Not correct. Stage 2 explains why each other option fails."
                : "Pick an option to see how review works."}
            </p>
          </div>
        </div>

        <div className="space-y-10">
          <article className="min-h-[16rem]">
            <h3 className="text-base font-semibold text-ink">1. Answer it</h3>
            <p className="measure mt-2 text-ink-muted">
              Read the stem first, then the options. One tap. No timer, no
              pressure. The exam screen uses the same layout, so nothing
              surprises you later.
            </p>
            <p className="measure mt-2 text-ink-muted">
              Your answer key never reaches the browser before feedback is
              allowed. Every score is calculated on the server.
            </p>
          </article>

          <article className="min-h-[16rem]">
            <h3 className="text-base font-semibold text-ink">
              2. See why each option is right or wrong
            </h3>
            {selected ? (
              <ul className="mt-3 space-y-3">
                {question.options.map((option) => (
                  <li
                    key={option.key}
                    className="rounded-[8px] border border-border bg-surface p-3"
                  >
                    <p className="text-sm font-medium text-ink">
                      {option.key}. {option.correct ? "Correct" : "Not correct"}
                    </p>
                    <p className="measure mt-1 text-sm text-ink-muted">
                      {option.why}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="measure mt-2 text-ink-muted">
                Pick an option above and this stage fills in.
              </p>
            )}
          </article>

          <article className="min-h-[16rem]">
            <h3 className="text-base font-semibold text-ink">
              3. Get the next revision step
            </h3>
            <p className="measure mt-2 text-ink-muted">
              {selected
                ? question.nextStep
                : "After you answer, this stage shows one task, tied to the topic."}
            </p>
            <p className="measure mt-2 text-ink-muted">
              In your account, wrong answers collect in a revision list, and the
              dashboard shows which topics need work first.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
