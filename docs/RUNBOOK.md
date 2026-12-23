# RUNBOOK.md

## Local setup

1. Node 24 LTS and pnpm 10.30.0.
2. `pnpm install`
3. `cp .env.example .env.local` and fill the existing Supabase project values.
4. `pnpm dev`

## Database

- Local: `supabase start`, then `supabase db reset` (runs migrations and `seed.sql`).
- Remote: `supabase link --project-ref frdzdwvwrxtqexegoetb`, then `supabase db push`.
- Seed a remote database only after review and explicit approval. Do not run the seed twice: inserts use fixed IDs.

## Deploy (Vercel)

1. The GitHub repository is `wiseking1102/studyflect`, default branch `main`.
2. The Vercel project is `studyflect`. Production domain: `https://studyflect.vercel.app`.
3. Set environment variables from `.env.example` for Production and Preview. `NEXT_PUBLIC_SITE_URL` must be `https://studyflect.vercel.app`. Keep the existing Supabase URL and keys.
4. Supabase Auth Site URL and Redirect URLs must include the StudyFlect domain. See `docs/BRAND.md`; the live Auth dashboard allow-list still needs confirmation/update.
5. Set the function region close to the existing database region.

## Legacy URLs and network workaround

The old domains `uniprep-tau.vercel.app`, `uniprep-gold-dylan.vercel.app`, and `uniprep.dbmart.ng` remain attached for compatibility. Do not remove them until redirects and saved links have been checked.

On Windows, `open-studyflect.cmd` opens the current production site in Chrome using the existing network resolver workaround. It still points at the legacy Vercel hostname until the new hostname is tested on the affected network.

## Auth checks after deploy

1. Create an account and complete the confirmation flow.
2. Start a practice set, answer one item, and check the save indicator says Saved.
3. Turn off the network, answer another item, check the indicator says Offline, restore the network and confirm Saved.
4. Submit twice quickly; the second response returns the same result URL.
5. Open another user's attempt ID; the page returns not found.

## Backups and recovery

- Supabase keeps daily backups on paid plans. On the free tier, export with `supabase db dump` before any risky change.
- Restore drill is a Phase 6 item and has not been run.

## Known limits in this build

- Expiry for closed browsers needs a request after the deadline. No scheduled job runs yet.
- Rate limits are in memory per instance.
- Legal pages are drafts.
