/**
 * Rule-based next-step suggestions. No model, no prediction. Each rule is a
 * plain condition, so a pilot student can explain why the dashboard says what
 * it says.
 */

export type NextAction = {
  kind: "onboarding" | "diagnostic" | "review_mistakes" | "practice_topic" | "take_mock" | "practice_subject";
  title: string;
  description: string;
  href: string;
  reason: string;
};

export type WeakTopic = {
  topicId: string;
  title: string;
  subjectId: string;
  subjectName: string;
  correctCount: number;
  wrongCount: number;
};

export type RecommendationInput = {
  subjectCount: number;
  completedAttempts: number;
  completedMocks: number;
  openRevisionCount: number;
  weakTopics: WeakTopic[];
  lastMockAt: Date | null;
  now: Date;
};

export function rankWeakTopics(topics: WeakTopic[]): WeakTopic[] {
  return topics
    .filter((topic) => topic.wrongCount > 0)
    .sort((a, b) => {
      const rateA = a.wrongCount / Math.max(1, a.wrongCount + a.correctCount);
      const rateB = b.wrongCount / Math.max(1, b.wrongCount + b.correctCount);
      if (rateB !== rateA) return rateB - rateA;
      return b.wrongCount - a.wrongCount;
    });
}

export function nextActions(input: RecommendationInput): NextAction[] {
  const actions: NextAction[] = [];

  if (input.subjectCount === 0) {
    actions.push({
      kind: "onboarding",
      title: "Choose your four subjects",
      description:
        "Pick the four subjects you plan to sit. Practice and mocks use them.",
      href: "/onboarding",
      reason: "No subjects are stored on your profile yet.",
    });
    return actions;
  }

  if (input.completedAttempts === 0) {
    actions.push({
      kind: "diagnostic",
      title: "Take the short diagnostic",
      description:
        "Two questions per subject. It sets your first topic list and takes about eight minutes.",
      href: "/practice?mode=diagnostic",
      reason: "You have not completed an attempt yet.",
    });
    return actions;
  }

  if (input.openRevisionCount > 0) {
    actions.push({
      kind: "review_mistakes",
      title: `Review ${input.openRevisionCount} mistake${input.openRevisionCount === 1 ? "" : "s"}`,
      description:
        "Each item shows why your choice was wrong, why each other option is wrong, and one task.",
      href: "/revision",
      reason: "Your revision list has open items from finished attempts.",
    });
  }

  const weak = rankWeakTopics(input.weakTopics).slice(0, 3);
  for (const topic of weak) {
    actions.push({
      kind: "practice_topic",
      title: `Practise ${topic.title}`,
      description: `${topic.subjectName}. You have ${topic.wrongCount} wrong and ${topic.correctCount} correct in this topic.`,
      href: `/practice?subject=${topic.subjectId}&topic=${topic.topicId}`,
      reason: "This topic has your highest wrong rate.",
    });
  }

  const daysSinceMock = input.lastMockAt
    ? (input.now.getTime() - input.lastMockAt.getTime()) / 86_400_000
    : Number.POSITIVE_INFINITY;

  if (daysSinceMock >= 7) {
    actions.push({
      kind: "take_mock",
      title: "Sit a timed mock",
      description:
        "The exam screen, the server clock and the full review. Use the same device you will revise on.",
      href: "/mock",
      reason: input.lastMockAt
        ? "Your last mock was more than seven days ago."
        : "You have not finished a mock yet.",
    });
  }

  if (actions.length === 0) {
    actions.push({
      kind: "practice_subject",
      title: "Keep practising",
      description:
        "No weak topics stand out yet. Practise a subject to add more data.",
      href: "/practice",
      reason: "Nothing needs attention right now.",
    });
  }

  return actions;
}
