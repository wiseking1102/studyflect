import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { submitAttempt } from "@/features/attempts/service";
import { getAttempt } from "@/features/attempts/queries";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  const { attemptId } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit." }, { status: 401 });
  }

  const limit = rateLimit(`submit:${user.id}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submit requests. Wait a minute, then try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const attempt = await getAttempt(attemptId, user.id);
  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  const expired =
    attempt.expires_at !== null && new Date(attempt.expires_at) <= new Date();
  const result = await submitAttempt(
    attemptId,
    user.id,
    expired ? "expired" : "submitted",
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    resultUrl: `/results/${attemptId}`,
    summary: {
      correct: result.result.correct,
      wrong: result.result.wrong,
      unanswered: result.result.unanswered,
      total: result.result.total,
    },
  });
}
