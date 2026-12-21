import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAttempt, loadPaper } from "@/features/attempts/queries";
import { submitAttempt } from "@/features/attempts/service";
import { ExamClient } from "@/components/exam/exam-client";
import { isTerminal } from "@/lib/exam/state";
import { FLAGS } from "@/config/flags";

export const metadata: Metadata = { title: "Exam" };

export default async function ExamPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/sign-in?next=/mock/${attemptId}`);

  const attempt = await getAttempt(attemptId, user.id);
  if (!attempt) notFound();

  if (isTerminal(attempt.status)) {
    redirect(`/results/${attemptId}`);
  }

  const now = new Date();
  if (
    attempt.status === "active" &&
    attempt.expires_at &&
    new Date(attempt.expires_at) <= now
  ) {
    await submitAttempt(attemptId, user.id, "expired");
    redirect(`/results/${attemptId}`);
  }

  const paper = await loadPaper(attemptId, user.id);
  if (!paper) notFound();

  return <ExamClient paper={paper} shortcuts={FLAGS.examKeyboardShortcuts} />;
}
