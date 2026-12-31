"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";

export function BookmarkButton({
  questionId,
  initiallyBookmarked,
}: {
  questionId: string;
  initiallyBookmarked: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initiallyBookmarked);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    const next = !bookmarked;
    setBusy(true);
    try {
      const response = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, bookmarked: next }),
      });
      if (response.ok) setBookmarked(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={busy}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
      title={bookmarked ? "Remove bookmark" : "Bookmark"}
      className="inline-grid size-12 place-items-center rounded-[12px] border border-border-strong bg-surface text-ink hover:border-primary disabled:opacity-60"
    >
      <Bookmark
        aria-hidden="true"
        className="size-5"
        fill={bookmarked ? "currentColor" : "none"}
      />
    </button>
  );
}
