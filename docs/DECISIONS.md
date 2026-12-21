# DECISIONS.md

Every assumption made while building, with a reason, an owner and a way to verify it.

| # | Decision | Reason | Owner | How to verify |
|---|---|---|---|---|
| 1 | Product name is "UniPrep" (`src/config/brand.ts`) | User chose it; the brief leaves the name open. | User | Change `PRODUCT_NAME`; every surface reads it. |
| 2 | Scope of this build is Phases 1 to 4 (foundation, design, engine, learning) | User selected "Core product" scope. Payments and Record Mode stay off. | User | `src/config/flags.ts`: `payments` and `recordMode` are false. |
| 3 | UI primitives are hand-written in `src/components/ui/` instead of the shadcn CLI | The build machine had no disk space to run the CLI. Components follow the same six controls: button, input/label, dialog, tabs, skeleton, notice. | Dev | Run `pnpm dlx shadcn@latest add ...` later and replace one component at a time. |
| 4 | No external UI runtime (`@base-ui/react`) yet | Same disk limit. Native `dialog` and buttons give focus handling and keyboard control. | Dev | Add the package when disk and network allow; re-run axe and keyboard checks. |
| 5 | `react-hook-form` and `@hookform/resolvers` are not installed yet | Auth forms use Server Actions and `useActionState`; no client form library is needed for this scope. | Dev | Add when longer forms arrive (Phase 5 parent link). |
| 6 | `next.config.ts` sets a strict CSP that allows `'unsafe-inline'` scripts | Next.js inline bootstrap and the font preload need it until a nonce strategy is added. | Dev | Replace with a nonce in a later security pass. |
| 7 | Table is named `subject_catalogue`, not `subjects` | Keeps the word "subjects" free for user-facing code. | Dev | `supabase/migrations/0002_syllabus_and_content.sql`. |
| 8 | Mock template is 16 questions, 600 seconds, 4 subjects of 4, labelled SAMPLE | The provisional 2026 manual lists 180 questions and 7,200 seconds; that count needs licensed content. Template is DB config, so the real paper is a row change. | Content lead | `exam_templates` row `sample-mock`. Confirm the 2027 manual before changing. |
| 9 | Diagnostic is 2 questions per chosen subject, 480 seconds | Short first pass; rules live in the `sample-diagnostic` template. | Product | `exam_templates` row `sample-diagnostic`. |
| 10 | Practice sets are 10 questions, 90 seconds per question as a server cap | No timer is shown in practice, but the server still enforces a session cap. | Product | `startAttempt` in `src/features/attempts/service.ts`. |
| 11 | Paper content is loaded by the server with the secret key after an ownership check | Answer keys and rationales are in private tables. One loader (`loadPaper`) projects only key-free fields. | Dev | `src/features/attempts/queries.ts`. |
| 12 | Save and flag go through SQL functions `save_answer` and `set_flag` | Single-statement guards for ownership, status, expiry and `clientSeq`. | Dev | `supabase/migrations/0005_exam_functions.sql`. |
| 13 | `clientSeq` is `Date.now() * 10 + counter` (bigint) | A counter that restarts at 0 on reload would be rejected as stale after a refresh. Time-based values stay monotonic across reloads. | Dev | `src/components/exam/exam-client.tsx`. |
| 14 | Expiry is enforced when the page loads, when a save arrives, and on a timer in the client | No cron job in this phase. The first request after expiry scores the paper once with `expired`. | Dev | `src/app/(exam)/mock/[attemptId]/page.tsx`, submit route. |
| 15 | Practice feedback comes back in the answer response | Practice mode teaches after each answer; mocks never include feedback in the response. | Product | `src/app/api/attempts/[attemptId]/answer/route.ts`. |
| 16 | Keyboard key R cancels an accidental S and closes the submit dialog | The research document (section 2.2) defines R as "return from accidental S". | Product | `exam-client.tsx` key handler. |
| 17 | Bookmarks are toggled from the results review only | Scope limit; the list appears on the revision page. | Product | `BookmarkButton` in results page. |
| 18 | Rate limiting is in-memory per server instance | No shared store available without a new service. Limits are generous. | Dev | `src/lib/security/rate-limit.ts`; replace with a shared limiter before a campaign. |
| 19 | Auth uses Supabase email and password with confirmation when enabled in the project | Simplest flow that needs no extra provider account. | Dev | Supabase Auth settings. |
| 20 | Light mode only | The brief says dark mode comes later. Dark tokens are listed in `docs/STARTUP.md`. | Design | Not built yet. |
| 21 | Landing sample question is a static, original SAMPLE item in code | The landing page must render without a database. It is labelled SAMPLE. | Content | `src/features/questions/sample.ts`. |
| 22 | KaTeX is not installed yet | All seeded items are text-only. Adding it before maths content exists adds weight to public routes. | Dev | Add when the first maths item with notation is licensed. |
| 23 | The seed runs with one approval record per reviewer slot and no real reviewer ids | No staff auth users exist in seed. The publish rule (two approvals, one by a non-author) is documented, not yet enforced by a trigger. | Dev | Add an enforcement trigger in the CMS phase. |
| 24 | Legal pages are drafts marked "Draft for legal review" | Counsel review is a human blocker. | Counsel | Replace warning notices after review. |
| 25 | Payments, Record Mode and calculator stay behind flags | Human blockers in section 15 of the brief. | Owner | `src/config/flags.ts`. |
| 26 | No nightly expiry job in this phase | Needs scheduling infrastructure; client-triggered expiry covers active users. | Dev | Add a scheduled function for closed browsers in Phase 6. |
| 27 | Visual system follows Apple-style direction from the user (calm white and soft grey surfaces, near-black type, one blue accent, pill buttons, rounded panels, frosted nav) | User asked for an Apple-style UI after the first build. All colours still come from `src/styles/tokens.css`; semantic token names are unchanged. The research document's tokens are replaced by this palette. | User / Design | `src/styles/tokens.css`, `src/app/globals.css`. Contrast checked for primary on white (4.66:1) and ink on page. |
| 28 | Build matches `jamb-cbt-build-research.docx` where it differs from STARTUP.md: R key, question-count choice in practice, practice feedback after each answer, raw scores with denominator, spec sections 7 to 13 | User asked to follow the research document as well. | Product | Practice page count group; exam key handler; docs/CONTENT.md. |
| 29 | Auth emails redirect to `NEXT_PUBLIC_SITE_URL/sign-in` | Supabase confirmation and recovery links need the deployed origin. The URL must be added to the Supabase Auth redirect allow-list. | Dev | Supabase Dashboard, Authentication, URL Configuration; Vercel env `NEXT_PUBLIC_SITE_URL`. |
