import { describe, expect, it } from "vitest";
import { nextActions, rankWeakTopics } from "@/features/learning/recommendations";

const now = new Date("2026-12-21T12:00:00Z");

describe("rankWeakTopics", () => {
  it("orders by wrong rate, then by wrong count", () => {
    const ranked = rankWeakTopics([
      {
        topicId: "a",
        title: "A",
        subjectId: "s",
        subjectName: "S",
        correctCount: 3,
        wrongCount: 1,
      },
      {
        topicId: "b",
        title: "B",
        subjectId: "s",
        subjectName: "S",
        correctCount: 1,
        wrongCount: 3,
      },
      {
        topicId: "c",
        title: "C",
        subjectId: "s",
        subjectName: "S",
        correctCount: 0,
        wrongCount: 3,
      },
      {
        topicId: "d",
        title: "D",
        subjectId: "s",
        subjectName: "S",
        correctCount: 4,
        wrongCount: 0,
      },
    ]);

    expect(ranked.map((topic) => topic.topicId)).toEqual(["c", "b", "a"]);
  });
});

describe("nextActions", () => {
  it("asks for subjects when none are chosen", () => {
    const actions = nextActions({
      subjectCount: 0,
      completedAttempts: 0,
      completedMocks: 0,
      openRevisionCount: 0,
      weakTopics: [],
      lastMockAt: null,
      now,
    });
    expect(actions[0].kind).toBe("onboarding");
  });

  it("asks for the diagnostic before anything else when there are no attempts", () => {
    const actions = nextActions({
      subjectCount: 4,
      completedAttempts: 0,
      completedMocks: 0,
      openRevisionCount: 0,
      weakTopics: [],
      lastMockAt: null,
      now,
    });
    expect(actions).toHaveLength(1);
    expect(actions[0].kind).toBe("diagnostic");
  });

  it("puts review of mistakes before new practice", () => {
    const actions = nextActions({
      subjectCount: 4,
      completedAttempts: 2,
      completedMocks: 0,
      openRevisionCount: 3,
      weakTopics: [
        {
          topicId: "t",
          title: "Algebra",
          subjectId: "s",
          subjectName: "Mathematics",
          correctCount: 1,
          wrongCount: 2,
        },
      ],
      lastMockAt: null,
      now,
    });
    expect(actions[0].kind).toBe("review_mistakes");
    expect(actions.some((action) => action.kind === "practice_topic")).toBe(true);
    expect(actions.some((action) => action.kind === "take_mock")).toBe(true);
  });

  it("suggests a mock again after seven days", () => {
    const recent = nextActions({
      subjectCount: 4,
      completedAttempts: 1,
      completedMocks: 1,
      openRevisionCount: 0,
      weakTopics: [],
      lastMockAt: new Date("2026-12-19T12:00:00Z"),
      now,
    });
    expect(recent.some((action) => action.kind === "take_mock")).toBe(false);

    const old = nextActions({
      subjectCount: 4,
      completedAttempts: 1,
      completedMocks: 1,
      openRevisionCount: 0,
      weakTopics: [],
      lastMockAt: new Date("2026-12-01T12:00:00Z"),
      now,
    });
    expect(old.some((action) => action.kind === "take_mock")).toBe(true);
  });
});
