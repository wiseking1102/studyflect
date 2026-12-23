"use client";

import { useMemo, useState } from "react";
import { BookOpenCheck, Search } from "lucide-react";

type Subject = {
  code: string;
  name: string;
  compulsory: boolean;
  historicalYears: { year: number; status: string }[];
};

export function SubjectExplorer({ subjects }: { subjects: Subject[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return subjects;
    return subjects.filter((subject) =>
      `${subject.code} ${subject.name}`.toLocaleLowerCase().includes(needle),
    );
  }, [query, subjects]);

  return (
    <div>
      <label htmlFor="subject-search" className="sr-only">Search UTME subjects</label>
      <div className="relative mt-6 max-w-xl">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
        <input
          id="subject-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a subject, e.g. Biology or BIO"
          className="min-h-12 w-full rounded-full border border-border bg-surface pl-11 pr-4 text-[0.9375rem] text-ink shadow-[var(--shadow-soft)] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>
      <p className="mt-3 text-[0.8125rem] text-ink-muted" aria-live="polite">
        Showing {filtered.length} of {subjects.length} subjects. Historical-paper availability is tracked separately from the subject list.
      </p>
      {filtered.length ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subject) => {
            const verified = subject.historicalYears.filter((item) => item.status === "verified").length;
            return (
              <li key={subject.code} className="rounded-[18px] border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="numbers text-[0.75rem] font-semibold tracking-[0.08em] text-ink-muted">{subject.code}</p>
                    <h3 className="mt-1 text-[1.0625rem] font-semibold text-ink">{subject.name}</h3>
                  </div>
                  {subject.compulsory ? <span className="rounded-full bg-primary-tint px-2.5 py-1 text-[0.6875rem] font-semibold text-primary">Compulsory</span> : null}
                </div>
                <div className="mt-5 flex items-center gap-2 text-[0.8125rem] text-ink-muted">
                  <BookOpenCheck aria-hidden="true" className="size-4" />
                  Syllabus reference: JAMB IBASS
                </div>
                <div className="mt-4 border-t border-border pt-3">
                  <div className="flex items-center justify-between gap-3 text-[0.75rem]">
                    <span className="font-medium text-ink-muted">2019–2026 historical papers</span>
                    <span className="numbers font-semibold text-ink">{verified}/{subject.historicalYears.length} verified</span>
                  </div>
                  <div className="mt-2 flex gap-1" aria-label={`${verified} of ${subject.historicalYears.length} historical years verified`}>
                    {subject.historicalYears.map((item) => (
                      <span key={item.year} title={`${item.year}: ${item.status === "verified" ? "verified" : "not yet verified"}`} className={`h-1.5 flex-1 rounded-full ${item.status === "verified" ? "bg-success" : "bg-border-strong/40"}`} />
                    ))}
                  </div>
                  <p className="mt-2 text-[0.75rem] text-ink-muted">{verified ? "Verified historical content" : "No historical year published yet"}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-8 rounded-[18px] border border-dashed border-border p-6 text-sm text-ink-muted">No subject matches “{query}”. Try a different name or subject code.</p>
      )}
    </div>
  );
}
