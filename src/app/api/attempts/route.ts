import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { startAttempt } from "@/features/attempts/service";
import { startAttemptSchema } from "@/lib/validation/schemas";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to start an attempt." }, { status: 401 });
  }

  const limit = rateLimit(`attempt-start:${user.id}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts started. Wait a minute, then try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const parsed = startAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the mode, subject and topic values." },
      { status: 400 },
    );
  }

  const result = await startAttempt(user.id, parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const path = result.attemptId
    ? `/mock/${result.attemptId}`
    : "/dashboard";

  return NextResponse.json({
    attemptId: result.attemptId,
    url: parsed.data.mode === "mock" ? path : `/mock/${result.attemptId}`,
  });
}
