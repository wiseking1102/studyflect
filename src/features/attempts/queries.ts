import "server-only";

import { createAdminSupabase } from "@/lib/supabase/server";
import type {
  AttemptStatus,
  OptionKey,
  Paper,
  PaperQuestion,
} from "@/lib/exam/types";

export type AttemptRow = {
  id: string;
  user_id: string;
  mode: "practice" | "mock" | "diagnostic";
  status: AttemptStatus;
  template_id: string | null;
  subject_id: string | null;
  topic_id: string | null;
  question_count: number;
  duration_seconds: number;
  started_at: string | null;
  expires_at: string | null;
  submitted_at: string | null;
};

type ItemRow = {
  question_id: string;
  version_id: string;
  subject_id: string;
  position: number;
  flagged: boolean;
};

export type ItemDetail = {
  questionId: string;
  versionId: string;
  position: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  stem: string;
  isSample: boolean;
  explanation: string;
  revisionTask: string;
  topicId: string | null;
  topicTitle: string | null;
  options: { label: OptionKey; text: string; rationale: string }[];
  correctOption: OptionKey;
};

export async function getAttempt(
  attemptId: string,
  userId: string,
): Promise<AttemptRow | null> {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  return (data as AttemptRow | null) ?? null;
}

/** Loads one attempt with key-free question content for the exam screen. */
export async function loadPaper(
  attemptId: string,
  userId: string,
): Promise<Paper | null> {
  const attempt = await getAttempt(attemptId, userId);
  if (!attempt) return null;

  const admin = createAdminSupabase();

  const [{ data: itemData }, { data: responseData }] = await Promise.all([
    admin
      .from("attempt_items")
      .select("question_id, version_id, subject_id, position, flagged")
      .eq("attempt_id", attemptId)
      .order("position", { ascending: true }),
    admin
      .from("attempt_responses")
      .select("question_id, selected_option")
      .eq("attempt_id", attemptId),
  ]);

  const items = (itemData ?? []) as ItemRow[];
  const responses = (responseData ?? []) as {
    question_id: string;
    selected_option: OptionKey | null;
  }[];

  const versionIds = items.map((item) => item.version_id);
  const subjectIds = [...new Set(items.map((item) => item.subject_id))];
  const questionIds = items.map((item) => item.question_id);

  const [{ data: versionData }, { data: subjectData }, { data: topicLinkData }] =
    await Promise.all([
      admin
        .from("question_versions")
        .select(
          "id, stem, passage_id, is_sample, question_options(label, text, sort_order), passages(title, body)",
        )
        .in("id", versionIds),
      admin
        .from("subject_catalogue")
        .select("id, code, name")
        .in("id", subjectIds),
      admin
        .from("question_topics")
        .select("question_id, is_primary, topics(id, title)")
        .in("question_id", questionIds),
    ]);

  const versions = (versionData ?? []) as unknown as {
    id: string;
    stem: string;
    passage_id: string | null;
    is_sample: boolean;
    question_options: { label: OptionKey; text: string; sort_order: number }[];
    passages: { title: string | null; body: string } | null;
  }[];

  const subjects = (subjectData ?? []) as {
    id: string;
    code: string;
    name: string;
  }[];

  const topicLinks = (topicLinkData ?? []) as unknown as {
    question_id: string;
    is_primary: boolean;
    topics: { id: string; title: string } | null;
  }[];

  const versionById = new Map(versions.map((v) => [v.id, v]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const topicByQuestion = new Map<string, { id: string; title: string }>();
  for (const link of topicLinks) {
    if (link.topics && (!topicByQuestion.has(link.question_id) || link.is_primary)) {
      topicByQuestion.set(link.question_id, link.topics);
    }
  }

  const { data: templateData } = attempt.template_id
    ? await admin
        .from("exam_templates")
        .select("code, name, question_count, duration_seconds, is_sample, notes")
        .eq("id", attempt.template_id)
        .maybeSingle()
    : { data: null };

  const templateRow = templateData as {
    code: string;
    name: string;
    question_count: number;
    duration_seconds: number;
    is_sample: boolean;
    notes: string | null;
  } | null;

  const questions: PaperQuestion[] = items.map((item) => {
    const version = versionById.get(item.version_id);
    const subject = subjectById.get(item.subject_id);
    const options = (version?.question_options ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((option) => ({ label: option.label, text: option.text }));
    return {
      questionId: item.question_id,
      versionId: item.version_id,
      position: item.position,
      subjectId: item.subject_id,
      subjectCode: subject?.code ?? "",
      subjectName: subject?.name ?? "Subject",
      stem: version?.stem ?? "",
      isSample: version?.is_sample ?? true,
      passage: version?.passages ?? null,
      topic: topicByQuestion.get(item.question_id) ?? null,
      options,
    };
  });

  const responseMap: Record<string, OptionKey | null> = {};
  for (const response of responses) {
    responseMap[response.question_id] = response.selected_option;
  }

  return {
    attemptId: attempt.id,
    mode: attempt.mode,
    status: attempt.status,
    questionCount: attempt.question_count,
    durationSeconds: attempt.duration_seconds,
    startedAt: attempt.started_at ?? new Date().toISOString(),
    expiresAt: attempt.expires_at ?? new Date().toISOString(),
    serverNow: new Date().toISOString(),
    template: templateRow
      ? {
          code: templateRow.code,
          name: templateRow.name,
          questionCount: templateRow.question_count,
          durationSeconds: templateRow.duration_seconds,
          isSample: templateRow.is_sample,
          notes: templateRow.notes,
        }
      : null,
    questions,
    responses: responseMap,
    flagged: items.filter((item) => item.flagged).map((item) => item.question_id),
  };
}

/** Full item detail, including private keys. Server only. */
export async function loadItemDetails(
  attemptId: string,
): Promise<{ items: ItemDetail[]; positionById: Map<string, number> }> {
  const admin = createAdminSupabase();

  const { data: itemData } = await admin
    .from("attempt_items")
    .select("question_id, version_id, subject_id, position, flagged")
    .eq("attempt_id", attemptId)
    .order("position", { ascending: true });

  const items = (itemData ?? []) as ItemRow[];
  if (items.length === 0) {
    return { items: [], positionById: new Map() };
  }

  const versionIds = items.map((item) => item.version_id);
  const questionIds = items.map((item) => item.question_id);
  const subjectIds = [...new Set(items.map((item) => item.subject_id))];

  const [
    { data: versionData },
    { data: keyData },
    { data: rationaleData },
    { data: subjectData },
    { data: topicLinkData },
  ] = await Promise.all([
    admin
      .from("question_versions")
      .select(
        "id, stem, explanation, revision_task, is_sample, question_options(label, text, sort_order)",
      )
      .in("id", versionIds),
    admin.from("answer_keys").select("version_id, correct_option").in("version_id", versionIds),
    admin
      .from("option_rationales")
      .select("version_id, option_label, rationale")
      .in("version_id", versionIds),
    admin.from("subject_catalogue").select("id, code, name").in("id", subjectIds),
    admin
      .from("question_topics")
      .select("question_id, is_primary, topics(id, title)")
      .in("question_id", questionIds),
  ]);

  const versions = (versionData ?? []) as unknown as {
    id: string;
    stem: string;
    explanation: string;
    revision_task: string;
    is_sample: boolean;
    question_options: { label: OptionKey; text: string; sort_order: number }[];
  }[];
  const keys = (keyData ?? []) as {
    version_id: string;
    correct_option: OptionKey;
  }[];
  const rationales = (rationaleData ?? []) as {
    version_id: string;
    option_label: OptionKey;
    rationale: string;
  }[];
  const subjects = (subjectData ?? []) as {
    id: string;
    code: string;
    name: string;
  }[];
  const topicLinks = (topicLinkData ?? []) as unknown as {
    question_id: string;
    is_primary: boolean;
    topics: { id: string; title: string } | null;
  }[];

  const versionById = new Map(versions.map((v) => [v.id, v]));
  const keyByVersion = new Map(keys.map((k) => [k.version_id, k.correct_option]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const topicByQuestion = new Map<string, { id: string; title: string }>();
  for (const link of topicLinks) {
    if (link.topics && (!topicByQuestion.has(link.question_id) || link.is_primary)) {
      topicByQuestion.set(link.question_id, link.topics);
    }
  }
  const rationalesByVersion = new Map<string, Map<OptionKey, string>>();
  for (const row of rationales) {
    const bucket = rationalesByVersion.get(row.version_id) ?? new Map();
    bucket.set(row.option_label, row.rationale);
    rationalesByVersion.set(row.version_id, bucket);
  }

  const details: ItemDetail[] = [];
  const positionById = new Map<string, number>();

  for (const item of items) {
    positionById.set(item.question_id, item.position);
    const version = versionById.get(item.version_id);
    const subject = subjectById.get(item.subject_id);
    const correctOption = keyByVersion.get(item.version_id);
    if (!version || !subject || !correctOption) continue;
    const rationaleMap = rationalesByVersion.get(item.version_id);
    const options = version.question_options
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((option) => ({
        label: option.label,
        text: option.text,
        rationale: rationaleMap?.get(option.label) ?? "",
      }));
    details.push({
      questionId: item.question_id,
      versionId: item.version_id,
      position: item.position,
      subjectId: item.subject_id,
      subjectCode: subject.code,
      subjectName: subject.name,
      stem: version.stem,
      isSample: version.is_sample,
      explanation: version.explanation,
      revisionTask: version.revision_task,
      topicId: topicByQuestion.get(item.question_id)?.id ?? null,
      topicTitle: topicByQuestion.get(item.question_id)?.title ?? null,
      options,
      correctOption,
    });
  }

  return { items: details, positionById };
}
