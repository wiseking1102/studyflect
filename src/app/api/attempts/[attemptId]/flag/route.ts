import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase, getCurrentUser } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  questionId: z.string().uuid(),
  flagged: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  const { attemptId } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const limit = rateLimit(`flag:${user.id}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Slow down." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the request." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("set_flag", {
    p_attempt_id: attemptId,
    p_question_id: parsed.data.questionId,
    p_flagged: parsed.data.flagged,
  });

  if (error) {
    return NextResponse.json({ error: "The flag did not save." }, { status: 500 });
  }

  return NextResponse.json(data);
}
