# AGENTS.md

Working guide for coding agents on UniPrep. Keep this file under 100 lines.

## Commands

- `pnpm dev`: start the local app.
- `pnpm build`: production build.
- `pnpm lint`: ESLint.
- `pnpm typecheck`: TypeScript, strict, no emit.
- `pnpm test`: Vitest unit tests.
- `pnpm test:e2e`: Playwright end-to-end tests.
- `pnpm check:emoji`: fails if an emoji is found in `src/` or `supabase/`.

## Non-negotiables

- No emojis anywhere: UI, copy, comments, commits, seeds.
- No neon colours, decorative blobs, glassmorphism or gradient washes. Hex values live only in `src/styles/tokens.css`.
- Not affiliated with JAMB. No JAMB logo or official-looking marks. Keep the independence notice in the footer and before payment.
- Never ask for NIN, biometrics, JAMB profile code or registration details.
- Never scrape or copy question banks. Seed content is original, fictional and labelled `SAMPLE`.
- Answer keys and option rationales never reach the browser before feedback is allowed. `answer_keys` and `option_rationales` are private tables.
- The server owns time, scores, prices and entitlements. The client clock is display only.
- Never promise scores, admission, predicted or leaked questions.
- Exam rules (counts, duration, keys, dates) live in the database template, not in components.
- WCAG 2.2 AA. Every feature works by keyboard and touch. Targets at least 48px.
- Read Next.js docs in `node_modules/next/dist/docs/` before using an unfamiliar API. Do not rely on memory.
- Use `proxy.ts`, not `middleware.ts`. On the server, authorise with `supabase.auth.getClaims()`, never `getSession()`.
- Use the product name from `src/config/brand.ts`. Never hard-code it.

## Folder map

- `src/app/`: routes. `(marketing)`, `(auth)`, `(student)`, `(exam)`, `api/`.
- `src/components/`: `ui/`, `marketing/`, `exam/`, `student/`.
- `src/features/`: server-side domain logic: `auth`, `attempts`, `learning`, `questions`.
- `src/lib/`: Supabase clients, validation, exam engine helpers, rate limit.
- `src/config/`: `brand.ts`, `flags.ts`.
- `src/styles/`: `tokens.css`, `motion.css`.
- `supabase/`: `migrations/`, `seed.sql`, `tests/`.
- `tests/`: `unit/`, `e2e/`.
- `load/`: k6 scripts.
- `docs/`: STARTUP, DECISIONS, SECURITY, CONTENT, RUNBOOK.

## Key rules of the exam engine

- Start, answer, flag and submit are server endpoints. `save_answer` is a single SQL function that checks ownership, state, server time and `clientSeq`.
- Unsent answers queue in IndexedDB. "Saved" shows only after the server confirms. The indicator shows Saving, Saved or Offline.
- Submit is idempotent. A late load or submit after `expires_at` marks the attempt expired and scores it once.
- Scoring is raw counts with the paper's question count as denominator. No "JAMB score".

## How to verify a change

Run the smallest check that covers it: `pnpm lint`, `pnpm typecheck`, `pnpm test`, then `pnpm build`.
For schema changes, add or update `supabase/tests/rls.sql` and run it locally against a reset database.

## Links

- `docs/DECISIONS.md`: assumptions, owners and how to verify.
- `docs/SECURITY.md`: threats, controls and open items.
- `docs/CONTENT.md`: content rules and SAMPLE policy.
- `docs/RUNBOOK.md`: deploy, database and recovery steps.
