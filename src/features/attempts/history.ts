import "server-only";

import { createAdminSupabase } from "@/lib/supabase/server";

export type AttemptSummary = {
  id: string;
  mode: "practice" | "mock" | "diagnostic";
  status: string;
  submittedAt: string | null;
  correct: number | null;
  wrong: number | null;
  unanswered: number | null;
  total: number | null;
  durationSeconds: number | null;
};

export async function listRecentAttempts(
  userId: string,
  limit = 6,
): Promise<AttemptSummary[]> {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("attempts")
    .select(
      "id, mode, status, submitted_at, attempt_results(correct, wrong, unanswered, total, duration_seconds)",
    )
    .eq("user_id", userId)
    .in("status", ["submitted", "expired"])
    .order("submitted_at", { ascending: false })
    .limit(limit);

  const rows = (data ?? []) as unknown as {
    id: string;
    mode: AttemptSummary["mode"];
    status: string;
    submitted_at: string | null;
    attempt_results:
      | {
          correct: number;
          wrong: number;
          unanswered: number;
          total: number;
          duration_seconds: number;
        }
      | { correct: number }[]
      | null;
  }[];

  return rows.map((row) => {
    const result = Array.isArray(row.attempt_results)
      ? row.attempt_results[0]
      : row.attempt_results;
    return {
      id: row.id,
      mode: row.mode,
      status: row.status,
      submittedAt: row.submitted_at,
      correct: result?.correct ?? null,
      wrong: result?.wrong ?? null,
      unanswered: result?.unanswered ?? null,
      total: result?.total ?? null,
      durationSeconds: result?.duration_seconds ?? null,
    };
  });
}

export async function countCompletedAttempts(
  userId: string,
): Promise<{ total: number; mocks: number; lastMockAt: Date | null }> {
  const admin = createAdminSupabase();
  const { data } = await admin
    .from("attempts")
    .select("mode, submitted_at")
    .eq("user_id", userId)
    .in("status", ["submitted", "expired"]);

  const rows = (data ?? []) as { mode: string; submitted_at: string | null }[];
  const mocks = rows.filter((row) => row.mode === "mock");
  const lastMock = mocks
    .map((row) => row.submitted_at)
    .filter((value): value is string => Boolean(value))
    .sort()
    .pop();

  return {
    total: rows.length,
    mocks: mocks.length,
    lastMockAt: lastMock ? new Date(lastMock) : null,
  };
}

export async function countOpenRevision(userId: string): Promise<number> {
  const admin = createAdminSupabase();
  const { count } = await admin
    .from("revision_items")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "open");
  return count ?? 0;
}
