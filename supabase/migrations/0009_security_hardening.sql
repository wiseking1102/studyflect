-- 0009 security hardening.
-- SECURITY DEFINER RPCs are intentionally exposed only where the app needs them.
-- All functions use an empty search_path and schema-qualified application objects.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated, service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to service_role;

create or replace function public.save_answer(
  p_attempt_id uuid, p_question_id uuid, p_option text, p_client_seq bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt public.attempts;
  v_current_seq bigint;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'unauthenticated');
  end if;
  if p_client_seq is null or p_client_seq < 0 then
    return jsonb_build_object('ok', false, 'reason', 'bad_sequence');
  end if;
  select * into v_attempt
  from public.attempts
  where id = p_attempt_id and user_id = v_uid
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_attempt.status <> 'active' then
    return jsonb_build_object('ok', false, 'reason', 'not_active', 'status', v_attempt.status);
  end if;
  if v_attempt.expires_at is not null and v_attempt.expires_at < now() then
    return jsonb_build_object('ok', false, 'reason', 'expired', 'expires_at', v_attempt.expires_at);
  end if;
  if not exists (
    select 1 from public.attempt_items
    where attempt_id = p_attempt_id and question_id = p_question_id
  ) then
    return jsonb_build_object('ok', false, 'reason', 'question_not_in_attempt');
  end if;
  if p_option is not null and p_option not in ('A', 'B', 'C', 'D') then
    return jsonb_build_object('ok', false, 'reason', 'bad_option');
  end if;
  select client_seq into v_current_seq
  from public.attempt_responses
  where attempt_id = p_attempt_id and question_id = p_question_id;
  if found and v_current_seq >= p_client_seq then
    return jsonb_build_object('ok', true, 'stale', true, 'client_seq', v_current_seq);
  end if;
  insert into public.attempt_responses (attempt_id, question_id, selected_option, client_seq, answered_at)
  values (p_attempt_id, p_question_id, p_option, p_client_seq, now())
  on conflict (attempt_id, question_id) do update
    set selected_option = excluded.selected_option,
        client_seq = excluded.client_seq,
        answered_at = excluded.answered_at;
  insert into public.attempt_events (attempt_id, user_id, event_type, payload)
  values (p_attempt_id, v_uid, 'answer_saved',
    jsonb_build_object('question_id', p_question_id, 'option', p_option, 'client_seq', p_client_seq));
  return jsonb_build_object('ok', true, 'client_seq', p_client_seq, 'answered_at', now());
end;
$$;
revoke all on function public.save_answer(uuid, uuid, text, bigint) from public, anon;
grant execute on function public.save_answer(uuid, uuid, text, bigint) to authenticated, service_role;

create or replace function public.set_flag(
  p_attempt_id uuid, p_question_id uuid, p_flagged boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt public.attempts;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'unauthenticated');
  end if;
  select * into v_attempt
  from public.attempts
  where id = p_attempt_id and user_id = v_uid
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_attempt.status <> 'active' then
    return jsonb_build_object('ok', false, 'reason', 'not_active');
  end if;
  if v_attempt.expires_at is not null and v_attempt.expires_at < now() then
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;
  if not exists (
    select 1 from public.attempt_items
    where attempt_id = p_attempt_id and question_id = p_question_id
  ) then
    return jsonb_build_object('ok', false, 'reason', 'question_not_in_attempt');
  end if;
  update public.attempt_items set flagged = p_flagged
  where attempt_id = p_attempt_id and question_id = p_question_id;
  insert into public.attempt_events (attempt_id, user_id, event_type, payload)
  values (p_attempt_id, v_uid, case when p_flagged then 'flagged' else 'unflagged' end,
    jsonb_build_object('question_id', p_question_id));
  return jsonb_build_object('ok', true, 'flagged', p_flagged);
end;
$$;
revoke all on function public.set_flag(uuid, uuid, boolean) from public, anon;
grant execute on function public.set_flag(uuid, uuid, boolean) to authenticated, service_role;

-- Wrap auth.uid() in a scalar subquery so Postgres evaluates it once per statement.
do $$
declare
  p record;
  roles_sql text;
  qual_sql text;
  check_sql text;
  stmt text;
begin
  for p in
    select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (
        (coalesce(qual, '') like '%auth.uid()%' and coalesce(qual, '') not like '%(select auth.uid())%')
        or
        (coalesce(with_check, '') like '%auth.uid()%' and coalesce(with_check, '') not like '%(select auth.uid())%')
      )
  loop
    roles_sql := array_to_string(p.roles, ', ');
    qual_sql := p.qual;
    check_sql := p.with_check;
    if qual_sql is not null then
      qual_sql := replace(replace(qual_sql, '(select auth.uid())', '__SF_AUTH_UID__'), 'auth.uid()', '(select auth.uid())');
      qual_sql := replace(qual_sql, '__SF_AUTH_UID__', '(select auth.uid())');
    end if;
    if check_sql is not null then
      check_sql := replace(replace(check_sql, '(select auth.uid())', '__SF_AUTH_UID__'), 'auth.uid()', '(select auth.uid())');
      check_sql := replace(check_sql, '__SF_AUTH_UID__', '(select auth.uid())');
    end if;
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    stmt := format('create policy %I on %I.%I as %s for %s to %s',
      p.policyname, p.schemaname, p.tablename, upper(p.permissive), p.cmd, roles_sql);
    if qual_sql is not null then stmt := stmt || format(' using (%s)', qual_sql); end if;
    if check_sql is not null then stmt := stmt || format(' with check (%s)', check_sql); end if;
    execute stmt;
  end loop;
end $$;
