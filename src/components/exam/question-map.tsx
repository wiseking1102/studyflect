"use client";

import { Flag } from "lucide-react";
import type { OptionKey } from "@/lib/exam/types";

export type MapQuestion = {
  questionId: string;
  position: number;
  subjectCode: string;
};

export function QuestionMap({
  questions,
  answers,
  flagged,
  currentPosition,
  onJump,
}: {
  questions: MapQuestion[];
  answers: Record<string, OptionKey | null>;
  flagged: Set<string>;
  currentPosition: number;
  onJump: (position: number) => void;
}) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((question) => {
          const answered = Boolean(answers[question.questionId]);
          const isFlagged = flagged.has(question.questionId);
          const isCurrent = question.position === currentPosition;
          return (
            <button
              key={question.questionId}
              type="button"
              onClick={() => onJump(question.position)}
              aria-current={isCurrent ? "true" : undefined}
              aria-label={`Question ${question.position}. ${answered ? "Answered" : "Unanswered"}.${isFlagged ? " Flagged." : ""}`}
              className={[
                "numbers relative flex min-h-11 items-center justify-center rounded-[12px] border text-sm font-medium transition-colors",
                answered
                  ? "border-[#07834b] bg-[#07834b] text-white"
                  : "border-[#d93636] bg-[#d93636] text-white hover:bg-[#b92323]",
                isCurrent ? "border-[#0b5da8] bg-[#0b5da8] text-white outline outline-2 outline-offset-2 outline-[#0b5da8]" : "",
              ].join(" ")}
            >
              {question.position}
              {isFlagged ? (
                <Flag
                  aria-hidden="true"
                  className="absolute right-0.5 top-0.5 size-3 text-ink"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <dl className="mt-4 space-y-2 text-[0.8125rem] text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="inline-block size-4 rounded-[4px] border-2 border-[#0b5da8] bg-[#0b5da8]" />
          <dt>Current question</dt>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block size-4 rounded-[4px] bg-[#07834b]" />
          <dt>Answered</dt>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block size-4 rounded-[4px] border border-[#c62828] bg-[#d93636]" />
          <dt>Unanswered</dt>
        </div>
        <div className="flex items-center gap-2">
          <Flag aria-hidden="true" className="size-4 text-ink" />
          <dt>Flagged for later</dt>
        </div>
      </dl>
    </div>
  );
}
