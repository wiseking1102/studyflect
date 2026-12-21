import "server-only";

import { createAdminSupabase } from "@/lib/supabase/server";
import type { OptionKey } from "@/lib/exam/types";

export type RevisionItem = {
  id: string;
  questionId: string;
  createdAt: string;
  status: "open" | "done" | null;
  topicTitle: string | null;
  stem: string;
  explanation: string;
  revisionTask: string;
  correctOption: OptionKey;
  options: { label: OptionKey; text: string; rationale: string }[];
};

export async function loadRevisionItems(
  userId: string,
  status: "open" | "done" = "open",
): Promise<RevisionItem[]> {
  const admin = createAdminSupabase();

  const { data: itemData } = await admin
    .from("revision_items")
    .select("id, question_id, topic_id, created_at, status")
    .eq("user_id", userId)
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(50);

  const rows = (itemData ?? []) as {
    id: string;
    question_id: string;
    topic_id: string | null;
    created_at: string;
    status: "open" | "done";
  }[];
  if (rows.length === 0) return [];

  const questionIds = rows.map((row) => row.question_id);
  const { data: questionData } = await admin
    .from("questions")
    .select("id, current_version_id")
    .in("id", questionIds);
  const questions = (questionData ?? []) as {
    id: string;
    current_version_id: string | null;
  }[];
  const versionIds = questions
    .map((question) => question.current_version_id)
    .filter((id): id is string => Boolean(id));

  const { data: versionData } = await admin
    .from("question_versions")
    .select(
      "id, stem, explanation, revision_task, question_options(label, text, sort_order), passages(title, body)",
    )
    .in("id", versionIds);
  const versions = (versionData ?? []) as unknown as {
    id: string;
    stem: string;
    explanation: string;
    revision_task: string;
    question_options: { label: OptionKey; text: string; sort_order: number }[];
  }[];

  const { data: keyData } = await admin
    .from("answer_keys")
    .select("version_id, correct_option")
    .in("version_id", versionIds);
  const keys = (keyData ?? []) as {
    version_id: string;
    correct_option: OptionKey;
  }[];

  const { data: rationaleData } = await admin
    .from("option_rationales")
    .select("version_id, option_label, rationale")
    .in("version_id", versionIds);
  const rationales = (rationaleData ?? []) as {
    version_id: string;
    option_label: OptionKey;
    rationale: string;
  }[];

  const topicIds = rows
    .map((row) => row.topic_id)
    .filter((id): id is string => Boolean(id));
  const topicData = topicIds.length
    ? (
        await admin
          .from("topics")
          .select("id, title")
          .in("id", topicIds)
      ).data
    : [];
  const topics = (topicData ?? []) as { id: string; title: string }[];

  const versionByQuestion = new Map<string, string>();
  for (const question of questions) {
    if (question.current_version_id) {
      versionByQuestion.set(question.id, question.current_version_id);
    }
  }
  const versionById = new Map(versions.map((version) => [version.id, version]));
  const keyByVersion = new Map(keys.map((key) => [key.version_id, key.correct_option]));
  const topicById = new Map(topics.map((topic) => [topic.id, topic.title]));
  const rationaleByVersion = new Map<string, Map<OptionKey, string>>();
  for (const row of rationales) {
    const bucket = rationaleByVersion.get(row.version_id) ?? new Map();
    bucket.set(row.option_label, row.rationale);
    rationaleByVersion.set(row.version_id, bucket);
  }

  const items: RevisionItem[] = [];
  for (const row of rows) {
    const versionId = versionByQuestion.get(row.question_id);
    if (!versionId) continue;
    const version = versionById.get(versionId);
    const correctOption = keyByVersion.get(versionId);
    if (!version || !correctOption) continue;
    const rationaleMap = rationaleByVersion.get(versionId);
    items.push({
      id: row.id,
      questionId: row.question_id,
      createdAt: row.created_at,
      status: row.status,
      topicTitle: row.topic_id ? (topicById.get(row.topic_id) ?? null) : null,
      stem: version.stem,
      explanation: version.explanation,
      revisionTask: version.revision_task,
      correctOption,
      options: version.question_options
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((option) => ({
          label: option.label,
          text: option.text,
          rationale: rationaleMap?.get(option.label) ?? "",
        })),
    });
  }

  return items;
}

export async function loadBookmarkedQuestionIds(
  userId: string,
): Promise<string[]> {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("bookmarks")
    .select("question_id")
    .eq("user_id", userId);
  return ((data ?? []) as { question_id: string }[]).map((row) => row.question_id);
}

export async function loadBookmarkedQuestions(userId: string) {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("bookmarks")
    .select("question_id, created_at, questions(stem)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  const rows = (data ?? []) as unknown as {
    question_id: string;
    created_at: string;
    questions: { stem: string } | { stem: string }[] | null;
  }[];
  return rows.map((row) => {
    const question = Array.isArray(row.questions)
      ? row.questions[0]
      : row.questions;
    return {
      questionId: row.question_id,
      createdAt: row.created_at,
      stem: question?.stem ?? "Question unavailable",
    };
  });
}
