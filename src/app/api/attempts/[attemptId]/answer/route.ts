import { NextResponse } from "next/server";
import { createServerSupabase, getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/server";
import { saveAnswerSchema } from "@/lib/validation/schemas";
import { rateLimit } from "@/lib/security/rate-limit";
import { loadItemDetails } from "@/features/attempts/queries";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  const { attemptId } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save answers." }, { status: 401 });
  }

  const limit = rateLimit(`answer:${user.id}`, 240, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many saves. Answers stay on this device and retry." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const parsed = saveAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the question and option values." },
      { status: 400 },
    );
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("save_answer", {
    p_attempt_id: attemptId,
    p_question_id: parsed.data.questionId,
    p_option: parsed.data.option,
    p_client_seq: parsed.data.clientSeq,
  });

  if (error) {
    return NextResponse.json(
      { error: "The server did not save that answer. It stays queued on this device." },
      { status: 500 },
    );
  }

  const outcome = data as {
    ok: boolean;
    reason?: string;
    status?: string;
    answered_at?: string;
    client_seq?: number;
    stale?: boolean;
  };

  if (!outcome.ok) {
    return NextResponse.json(
      {
        error:
          outcome.reason === "expired"
            ? "Time is up for this paper. Submit to see your result."
            : "This attempt cannot take answers now.",
        reason: outcome.reason,
      },
      { status: 409 },
    );
  }

  // Practice mode may show feedback immediately. Mocks never do.
  const admin = createAdminSupabase();
  const { data: attemptData } = await admin
    .from("attempts")
    .select("mode")
    .eq("id", attemptId)
    .eq("user_id", user.id)
    .maybeSingle();
  const attempt = attemptData as { mode: string } | null;

  let feedback:
    | {
        correctOption: string;
        explanation: string;
        revisionTask: string;
        options: { label: string; text: string; rationale: string }[];
      }
    | undefined = undefined;

  if (attempt?.mode === "practice") {
    const { items } = await loadItemDetails(attemptId);
    const detail = items.find((item) => item.questionId === parsed.data.questionId);
    if (detail) {
      feedback = {
        correctOption: detail.correctOption,
        explanation: detail.explanation,
        revisionTask: detail.revisionTask,
        options: detail.options.map((option) => ({
          label: option.label,
          text: option.text,
          rationale: option.rationale,
        })),
      };
    }
  }

  return NextResponse.json({
    ok: true,
    answeredAt: outcome.answered_at ?? new Date().toISOString(),
    clientSeq: outcome.client_seq,
    stale: outcome.stale ?? false,
    feedback,
  });
}
