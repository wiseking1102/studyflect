# StudyFlect

A mobile-first practice platform for Nigerian UTME candidates: sit timed mocks, review every option, and get a next revision step.

Not affiliated with JAMB. All seed content is original and labelled SAMPLE.

## Stack

Next.js 16 (App Router), React 19, TypeScript 6 (strict), Tailwind CSS 4, Supabase (Postgres + Auth), Vitest, Playwright, k6.

## Quick start

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

See `docs/RUNBOOK.md` for database, seed and deploy steps. See `AGENTS.md` for agent and contributor rules.

## Structure

- `src/app/(marketing)`: landing, how it works, pricing, help, about, privacy, terms, refunds.
- `src/app/(auth)`: sign-in, sign-up, recover.
- `src/app/(student)`: dashboard, practice, mock list, results, revision, profile, onboarding.
- `src/app/(exam)`: exam screen with no site navigation.
- `src/app/api`: attempts, answers, flags, submit, bookmarks.
- `src/features`: server-side domain logic.
- `src/lib`: Supabase clients, validation, exam engine helpers.
- `supabase`: migrations, seed, RLS tests.
- `tests`: unit and end-to-end tests.
- `load`: k6 scripts.
- `docs`: STARTUP, DECISIONS, SECURITY, CONTENT, RUNBOOK, BRAND.
