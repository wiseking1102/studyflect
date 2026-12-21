import type {
  AttemptResult,
  ItemOutcome,
  OptionKey,
  SubjectResult,
} from "./types";

export type ScoringItem = {
  questionId: string;
  subjectId: string;
  subjectName: string;
  topicId: string | null;
  correctOption: OptionKey;
};

export type ScoringResponse = {
  questionId: string;
  selected: OptionKey | null;
};

export type ScoreSummary = {
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  perSubject: SubjectResult[];
  outcomes: {
    questionId: string;
    selected: OptionKey | null;
    correctOption: OptionKey;
    isCorrect: boolean;
  }[];
};

/**
 * Raw count scoring. The template owns the question count, so the denominator
 * is always the set of items in the attempt, never a scaled "exam score".
 */
export function scoreAttempt(
  items: ScoringItem[],
  responses: ScoringResponse[],
): ScoreSummary {
  const byQuestion = new Map(responses.map((r) => [r.questionId, r]));
  const subjects = new Map<string, SubjectResult>();
  const outcomes: ScoreSummary["outcomes"] = [];

  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  for (const item of items) {
    let bucket = subjects.get(item.subjectId);
    if (!bucket) {
      bucket = {
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        correct: 0,
        wrong: 0,
        unanswered: 0,
        total: 0,
      };
      subjects.set(item.subjectId, bucket);
    }
    bucket.total += 1;

    const response = byQuestion.get(item.questionId);
    const selected = response?.selected ?? null;
    const isCorrect = selected !== null && selected === item.correctOption;

    if (selected === null) {
      unanswered += 1;
      bucket.unanswered += 1;
    } else if (isCorrect) {
      correct += 1;
      bucket.correct += 1;
    } else {
      wrong += 1;
      bucket.wrong += 1;
    }

    outcomes.push({
      questionId: item.questionId,
      selected,
      correctOption: item.correctOption,
      isCorrect,
    });
  }

  return {
    correct,
    wrong,
    unanswered,
    total: items.length,
    perSubject: [...subjects.values()],
    outcomes,
  };
}

export function buildAttemptResult(
  attemptId: string,
  mode: AttemptResult["mode"],
  durationSeconds: number,
  summary: ScoreSummary,
  detail: Map<string, Omit<ItemOutcome, "selected" | "correctOption" | "isCorrect">>,
): AttemptResult {
  const items: ItemOutcome[] = [];
  for (const outcome of summary.outcomes) {
    const base = detail.get(outcome.questionId);
    if (!base) continue;
    items.push({
      ...base,
      selected: outcome.selected,
      correctOption: outcome.correctOption,
      isCorrect: outcome.isCorrect,
    });
  }
  return {
    attemptId,
    mode,
    correct: summary.correct,
    wrong: summary.wrong,
    unanswered: summary.unanswered,
    total: summary.total,
    durationSeconds,
    perSubject: summary.perSubject,
    items,
  };
}
