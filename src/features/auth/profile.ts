import "server-only";

import { createAdminSupabase, createServerSupabase, getCurrentUser } from "@/lib/supabase/server";

export type ProfileContext = {
  userId: string;
  email: string | null;
  onboardedAt: string | null;
  subjects: { id: string; code: string; name: string }[];
};

export async function getProfileContext(): Promise<ProfileContext | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createServerSupabase();
  const [{ data: profileData }, { data: subjectLinkData }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, onboarded_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_subjects").select("subject_id").eq("user_id", user.id),
  ]);

  const profile = profileData as {
    id: string;
    email: string | null;
    onboarded_at: string | null;
  } | null;

  const subjectIds = ((subjectLinkData ?? []) as { subject_id: string }[]).map(
    (row) => row.subject_id,
  );

  let subjects: { id: string; code: string; name: string }[] = [];
  if (subjectIds.length > 0) {
    const { data: subjectData } = await supabase
      .from("subject_catalogue")
      .select("id, code, name, sort_order")
      .in("id", subjectIds)
      .order("sort_order", { ascending: true });
    subjects = (subjectData ?? []) as { id: string; code: string; name: string }[];
  }

  return {
    userId: user.id,
    email: profile?.email ?? user.email,
    onboardedAt: profile?.onboarded_at ?? null,
    subjects,
  };
}

export async function listSubjects() {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("subject_catalogue")
    .select("id, code, name, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return (data ?? []) as {
    id: string;
    code: string;
    name: string;
    sort_order: number;
  }[];
}

export type TopicWithMastery = {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  correct: number;
  wrong: number;
};

export async function listTopicsWithMastery(userId: string) {
  const admin = createAdminSupabase();
  const { data: chosen } = await admin
    .from("user_subjects")
    .select("subject_id")
    .eq("user_id", userId);
  const subjectIds = ((chosen ?? []) as { subject_id: string }[]).map(
    (row) => row.subject_id,
  );
  if (subjectIds.length === 0) return [] as TopicWithMastery[];

  const [{ data: topicData }, { data: subjectData }, { data: masteryData }] =
    await Promise.all([
      admin
        .from("topics")
        .select("id, title, subject_id")
        .in("subject_id", subjectIds)
        .order("title", { ascending: true }),
      admin.from("subject_catalogue").select("id, name").in("id", subjectIds),
      admin
        .from("topic_mastery")
        .select("topic_id, correct_count, wrong_count")
        .eq("user_id", userId),
    ]);

  const topics = (topicData ?? []) as {
    id: string;
    title: string;
    subject_id: string;
  }[];
  const subjects = (subjectData ?? []) as { id: string; name: string }[];
  const mastery = (masteryData ?? []) as {
    topic_id: string;
    correct_count: number;
    wrong_count: number;
  }[];

  const subjectName = new Map(subjects.map((subject) => [subject.id, subject.name]));
  const masteryByTopic = new Map(mastery.map((row) => [row.topic_id, row]));

  return topics.map((topic) => {
    const row = masteryByTopic.get(topic.id);
    return {
      id: topic.id,
      title: topic.title,
      subjectId: topic.subject_id,
      subjectName: subjectName.get(topic.subject_id) ?? "Subject",
      correct: row?.correct_count ?? 0,
      wrong: row?.wrong_count ?? 0,
    };
  });
}
