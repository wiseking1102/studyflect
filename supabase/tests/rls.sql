-- pgTAP tests for row level security.
-- Run with: supabase test db (after supabase db reset).
begin;

select plan(9);

-- Seed two users in auth.users.
insert into auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('11111111-1111-4111-8111-111111111111', 'user-a@example.test', 'x', now(), now(), now()),
  ('22222222-2222-4222-8222-222222222222', 'user-b@example.test', 'x', now(), now(), now());

-- User A starts an attempt.
insert into public.attempts (id, user_id, mode, status, question_count, duration_seconds)
values
  ('33333333-3333-4333-8333-333333333333', '11111111-1111-4111-8111-111111111111',
   'practice', 'active', 1, 600);

-- 1. Anonymous cannot read private answer keys.
set local role anon;
select throws_ok(
  $$ select * from public.answer_keys limit 1 $$,
  '42501',
  null,
  'anon cannot read answer_keys'
);

-- 2. Anonymous cannot read private option rationales.
select throws_ok(
  $$ select * from public.option_rationales limit 1 $$,
  '42501',
  null,
  'anon cannot read option_rationales'
);
reset role;

-- User A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);

-- 3. User A sees their own attempt.
select results_eq(
  $$ select id from public.attempts $$,
  $$ values ('33333333-3333-4333-8333-333333333333'::uuid) $$,
  'user A sees own attempt'
);

-- 4. User A cannot read answer keys even when signed in.
select throws_ok(
  $$ select * from public.answer_keys limit 1 $$,
  '42501',
  null,
  'authenticated user cannot read answer_keys'
);
reset role;

-- User B.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);

-- 5. User B sees no attempts.
select is_empty(
  $$ select id from public.attempts $$,
  'user B sees no attempts'
);

-- 6. User B cannot insert an attempt for user A.
select throws_ok(
  $$ insert into public.attempts (user_id, mode, question_count, duration_seconds)
     values ('11111111-1111-4111-8111-111111111111', 'practice', 1, 600) $$,
  '42501',
  null,
  'user B cannot write for user A'
);

-- 7. User B cannot read user A's attempt items.
select is_empty(
  $$ select id from public.attempt_items $$,
  'user B sees no attempt items'
);
reset role;

-- 8. Attempt events are append-only for authenticated users.
select ok(
  not has_table_privilege('authenticated', 'public.attempt_events', 'UPDATE'),
  'authenticated cannot update attempt_events'
);

-- 9. Anonymous can read public subject configuration.
set local role anon;
select isnt_empty(
  $$ select id from public.subject_catalogue $$,
  'anon can read subjects'
);
reset role;

select * from finish();
rollback;
