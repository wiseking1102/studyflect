import { describe, expect, it } from "vitest";
import { scoreAttempt } from "@/lib/exam/scoring";

const items = [
  {
    questionId: "q1",
    subjectId: "eng",
    subjectName: "English",
    topicId: "t1",
    correctOption: "B" as const,
  },
  {
    questionId: "q2",
    subjectId: "eng",
    subjectName: "English",
    topicId: "t1",
    correctOption: "A" as const,
  },
  {
    questionId: "q3",
    subjectId: "mth",
    subjectName: "Mathematics",
    topicId: "t2",
    correctOption: "C" as const,
  },
  {
    questionId: "q4",
    subjectId: "mth",
    subjectName: "Mathematics",
    topicId: "t3",
    correctOption: "D" as const,
  },
];

describe("scoreAttempt", () => {
  it("counts correct, wrong and unanswered with the paper as denominator", () => {
    const summary = scoreAttempt(items, [
      { questionId: "q1", selected: "B" },
      { questionId: "q2", selected: "C" },
      { questionId: "q3", selected: null },
    ]);

    expect(summary.correct).toBe(1);
    expect(summary.wrong).toBe(1);
    expect(summary.unanswered).toBe(2);
    expect(summary.total).toBe(4);
    expect(summary.correct + summary.wrong + summary.unanswered).toBe(summary.total);
  });

  it("splits counts by subject", () => {
    const summary = scoreAttempt(items, [
      { questionId: "q1", selected: "B" },
      { questionId: "q2", selected: "A" },
      { questionId: "q4", selected: "A" },
    ]);

    const english = summary.perSubject.find((s) => s.subjectId === "eng");
    const maths = summary.perSubject.find((s) => s.subjectId === "mth");

    expect(english).toMatchObject({ correct: 2, wrong: 0, unanswered: 0, total: 2 });
    expect(maths).toMatchObject({ correct: 0, wrong: 1, unanswered: 1, total: 2 });
  });

  it("treats a missing response as unanswered", () => {
    const summary = scoreAttempt(items, []);
    expect(summary.unanswered).toBe(4);
    expect(summary.correct).toBe(0);
    expect(summary.wrong).toBe(0);
  });

  it("ignores responses for questions outside the attempt", () => {
    const summary = scoreAttempt(items, [
      { questionId: "q99", selected: "A" },
      { questionId: "q1", selected: "B" },
    ]);
    expect(summary.total).toBe(4);
    expect(summary.correct).toBe(1);
  });
});
