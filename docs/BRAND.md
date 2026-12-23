# StudyFlect brand and deployment notes

## Product identity

- Product name: StudyFlect
- Code constant: `PRODUCT_NAME` in `src/config/brand.ts`
- Legal display name: StudyFlect
- Positioning: a private practice platform for Nigerian UTME candidates.
- Promise: Practise like it is exam day. Learn from every mistake.

Use the central brand constants for user-facing product names. Do not hard-code the product name in components.

## Production domain

- Primary domain: `https://studyflect.vercel.app` (added and verified on the Vercel project).
- Vercel `NEXT_PUBLIC_SITE_URL`: updated for Production and Preview.
- Existing legacy domains remain attached for compatibility: `uniprep-tau.vercel.app`, `uniprep-gold-dylan.vercel.app`, and `uniprep.dbmart.ng`.

## Supabase Auth follow-up

The repository source `supabase/config.toml` now sets the StudyFlect site URL and includes the new redirect pattern while preserving legacy redirects and localhost. The connected Supabase Auth configuration endpoint currently returns Forbidden, so the live dashboard settings have not yet been confirmed or changed.

Before relying on email confirmation, password recovery, or OAuth on the new domain:

1. In Supabase Dashboard, open Authentication → URL Configuration for the existing project.
2. Set Site URL to `https://studyflect.vercel.app`.
3. Add `https://studyflect.vercel.app/**` to Redirect URLs. Keep the legacy URLs during migration.
4. If applying config from the CLI, run `supabase config push` only after reviewing the diff and confirming the linked project is `frdzdwvwrxtqexegoetb`.
5. Test sign-up confirmation, sign-in, and password recovery on the new domain.

The Supabase project reference and API URL are infrastructure identifiers, not brand names. Keep the existing project and keys.
