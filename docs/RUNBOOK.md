# RUNBOOK.md

## Local setup

1. Node 24 LTS and pnpm 10.
2. `pnpm install`
3. `cp .env.example .env.local` and fill the Supabase values.
4. `pnpm dev`

## Database

- Local: `supabase start`, then `supabase db reset` (runs migrations and `seed.sql`).
- Remote: `supabase link --project-ref <ref>`, then `supabase db push`.
- Seed a remote database: run `supabase/seed.sql` against it once (SQL editor or `psql`). Do not run it twice: inserts use fixed ids.

### RLS tests

`supabase/tests/rls.sql` uses pgTAP. Run it locally with `supabase test db` after `supabase db reset`.

## Deploy (Vercel)

1. Import the GitHub repo in Vercel.
2. Set environment variables from `.env.example` for Production and Preview: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. In Supabase Auth, add the Vercel domain to the redirect URLs and enable email confirmation as needed.
4. Set the function region close to the database region.

## If the Vercel URL does not open on a network

The site is live if `vercel inspect uniprep-tau.vercel.app` shows `Ready` and an
HTTP tool from another network returns 200. Some networks block the default
Vercel edge address `216.198.79.195`. Other Vercel edge addresses answer fine
(for example `216.198.79.1`).

On Windows, `open-uniprep.cmd` in the repo root opens Chrome with a resolver
map to a reachable edge address. Another option is a custom domain with an A
record to `216.198.79.1`.

## Auth checks after deploy

1. Create an account, choose four subjects, finish the diagnostic.
2. Start a practice set, answer one item, check the save indicator says Saved.
3. Turn off the network, answer another item, check the indicator says Offline, turn the network back on and confirm Saved.
4. Submit twice quickly; the second response returns the same result URL.
5. Open another user's attempt id; the page returns not found.

## Backups and recovery

- Supabase keeps daily backups on paid plans. On free tier, export with `supabase db dump` before any risky change.
- Restore drill is a Phase 6 item and has not been run.

## Known limits in this build

- Expiry for closed browsers needs a request after the deadline. No scheduled job runs yet.
- Rate limits are in memory per instance.
- Legal pages are drafts.
