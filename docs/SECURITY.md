# SECURITY.md

## What the server owns

- Time: `started_at` and `expires_at` are written on the server when an attempt starts.
- Scores: calculated in `submitAttempt` from private answer keys.
- Question content: loaded by the server with the secret key after an ownership check.
- Prices and entitlements: not built yet. Payments are flagged off.

## Access control

- RLS is enabled on every table in `public`.
- User rows (`profiles`, `user_subjects`, `attempts`, `attempt_responses`, `attempt_events`, `attempt_results`, `bookmarks`, `revision_items`, `topic_mastery`, `recommendations`) are limited to `user_id = auth.uid()`.
- `answer_keys`, `option_rationales`, `rights_records`, `review_events`, `content_sources`, `content_assets` have all grants revoked from `anon` and `authenticated`.
- `attempt_events` is append-only: update and delete are revoked.
- The app reads private tables only through helpers in `src/features/` after `getCurrentUser()` confirms `auth.getClaims()`.

## Answer write path

`save_answer(p_attempt_id, p_question_id, p_option, p_client_seq)` checks, in one statement:

1. the caller is signed in;
2. the attempt belongs to the caller;
3. the status is `active`;
4. the server expiry has not passed;
5. the question is in the attempt;
6. the option is A to D;
7. `client_seq` is higher than the stored value.

## Headers

`next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and a `Content-Security-Policy`. The CSP still allows `'unsafe-inline'` scripts; move to a nonce before any campaign.

## Rate limits

In-memory limits exist for attempt start, answer writes, flags, submit and bookmarks (`src/lib/security/rate-limit.ts`). They protect one server instance only. Supabase Auth has its own limits; test them and set custom SMTP before any campaign.

## Privacy

- Collect: email, password hash (in Supabase Auth), chosen subjects, answers, attempt events.
- Never collect: NIN, biometrics, JAMB profile code, registration credentials.
- No session replay on exam, identity or payment screens.
- Draft notices: `/privacy`, `/terms`, `/refunds`. Counsel review is pending.

## Open items

- Nonce-based CSP.
- Shared rate limiter.
- MFA and audit UI for admin roles (Phase 5).
- Guardian consent flow for minors (counsel).
- Server-side scheduled expiry for closed browsers (Phase 6).
- Bot protection on sign-up.
