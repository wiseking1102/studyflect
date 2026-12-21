export type OptionKey = "A" | "B" | "C" | "D";

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];

export type AttemptMode = "practice" | "mock" | "diagnostic";

export type AttemptStatus =
  | "created"
  | "active"
  | "submitting"
  | "submitted"
  | "expired"
  | "abandoned";

export type PaperOption = {
  label: OptionKey;
  text: string;
};

export type PaperQuestion = {
  questionId: string;
  versionId: string;
  position: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  stem: string;
  isSample: boolean;
  passage: { title: string | null; body: string } | null;
  topic: { id: string; title: string } | null;
  options: PaperOption[];
};

export type Paper = {
  attemptId: string;
  mode: AttemptMode;
  status: AttemptStatus;
  questionCount: number;
  durationSeconds: number;
  startedAt: string;
  expiresAt: string;
  serverNow: string;
  template: {
    code: string;
    name: string;
    questionCount: number;
    durationSeconds: number;
    isSample: boolean;
    notes: string | null;
  } | null;
  questions: PaperQuestion[];
  responses: Record<string, OptionKey | null>;
  flagged: string[];
};

export type ItemOutcome = {
  questionId: string;
  subjectId: string;
  subjectName: string;
  topicId: string | null;
  topicTitle: string | null;
  selected: OptionKey | null;
  correctOption: OptionKey;
  isCorrect: boolean;
  stem: string;
  explanation: string;
  revisionTask: string;
  options: { label: OptionKey; text: string; rationale: string }[];
};

export type SubjectResult = {
  subjectId: string;
  subjectName: string;
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
};

export type AttemptResult = {
  attemptId: string;
  mode: AttemptMode;
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  durationSeconds: number;
  perSubject: SubjectResult[];
  items: ItemOutcome[];
};
