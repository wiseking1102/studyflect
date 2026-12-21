import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase, getCurrentUser } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  questionId: z.string().uuid(),
  bookmarked: z.boolean(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const limit = rateLimit(`bookmark:${user.id}`, 60, 60_000);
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
  if (parsed.data.bookmarked) {
    const { error } = await supabase.from("bookmarks").upsert(
      { user_id: user.id, question_id: parsed.data.questionId },
      { onConflict: "user_id,question_id" },
    );
    if (error) {
      return NextResponse.json({ error: "The bookmark did not save." }, { status: 500 });
    }
  } else {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", user.id)
      .eq("question_id", parsed.data.questionId);
    if (error) {
      return NextResponse.json({ error: "The bookmark did not change." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, bookmarked: parsed.data.bookmarked });
}
