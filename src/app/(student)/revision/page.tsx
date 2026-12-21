import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfileContext } from "@/features/auth/profile";
import {
  loadBookmarkedQuestions,
  loadRevisionItems,
} from "@/features/learning/revision";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { markRevisionDoneAction } from "./actions";

export const metadata: Metadata = { title: "Review" };

export default async function RevisionPage() {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");

  const [openItems, bookmarks] = await Promise.all([
    loadRevisionItems(profile.userId, "open"),
    loadBookmarkedQuestions(profile.userId),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-[1.75rem]">Review your mistakes</h1>
        <p className="measure mt-2 text-ink-muted">
          Every wrong or unanswered question from a finished attempt lands here.
          Read why, then do the task. Mark it done when the task is finished.
        </p>
      </header>

      <section aria-labelledby="open-items">
        <h2 id="open-items" className="text-[1.375rem]">
          Open items ({openItems.length})
        </h2>
        {openItems.length === 0 ? (
          <div className="mt-4">
            <Notice tone="info" title="Nothing open">
              No mistakes to review yet. Finish a practice set or a mock, and
              wrong answers will appear here.
              <div className="mt-3">
                <Link href="/practice" className="text-primary underline">
                  Go to practice
                </Link>
              </div>
            </Notice>
          </div>
        ) : (
          <ol className="mt-4 space-y-8">
            {openItems.map((item) => (
              <li key={item.id} className="border-t border-border pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-ink-muted">
                    {item.topicTitle ? `Topic: ${item.topicTitle}` : "Unmapped topic"}
                  </p>
                  <form action={markRevisionDoneAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <Button type="submit" variant="secondary">
                      Mark done
                    </Button>
                  </form>
                </div>

                <p className="measure mt-2 text-[1.1875rem] leading-[1.6] text-ink">
                  {item.stem}
                </p>

                <ul className="measure mt-3 space-y-2">
                  {item.options.map((option) => (
                    <li
                      key={option.label}
                      className={[
                        "rounded-[8px] border p-3",
                        option.label === item.correctOption
                          ? "border-success bg-surface"
                          : "border-border bg-surface",
                      ].join(" ")}
                    >
                      <p className="text-sm font-medium text-ink">
                        {option.label}. {option.text}
                        {option.label === item.correctOption ? (
                          <span className="ml-2 text-success">Correct option</span>
                        ) : null}
                      </p>
                      {option.rationale ? (
                        <p className="measure mt-1 text-sm text-ink-muted">
                          {option.rationale}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>

                <div className="measure mt-3 space-y-3">
                  <Notice tone="info" title="Why">
                    {item.explanation}
                  </Notice>
                  <Notice tone="success" title="Next revision task">
                    {item.revisionTask}
                  </Notice>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="bookmarks">
        <h2 id="bookmarks" className="text-[1.375rem]">
          Bookmarked questions ({bookmarks.length})
        </h2>
        {bookmarks.length === 0 ? (
          <p className="measure mt-2 text-ink-muted">
            Bookmark a question from a results review and it appears here for a
            second look.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {bookmarks.map((bookmark) => (
              <li key={bookmark.questionId} className="py-3">
                <p className="measure text-ink">{bookmark.stem}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
