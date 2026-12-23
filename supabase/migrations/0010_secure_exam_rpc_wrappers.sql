-- 0010 secure exam RPC internals in a non-exposed schema.
-- Public PostgREST endpoints are SECURITY INVOKER wrappers. Privileged logic
-- lives in private and independently checks auth.uid() and attempt ownership.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

create or replace function private.save_answer(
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
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'unauthenticated'); end if;
  if p_client_seq is null or p_client_seq < 0 then return jsonb_build_object('ok', false, 'reason', 'bad_sequence'); end if;
  select * into v_attempt from public.attempts where id = p_attempt_id and user_id = v_uid for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if v_attempt.status <> 'active' then return jsonb_build_object('ok', false, 'reason', 'not_active', 'status', v_attempt.status); end if;
  if v_attempt.expires_at is not null and v_attempt.expires_at < now() then return jsonb_build_object('ok', false, 'reason', 'expired', 'expires_at', v_attempt.expires_at); end if;
  if not exists (select 1 from public.attempt_items where attempt_id = p_attempt_id and question_id = p_question_id) then
    return jsonb_build_object('ok', false, 'reason', 'question_not_in_attempt');
  end if;
  if p_option is not null and p_option not in ('A', 'B', 'C', 'D') then return jsonb_build_object('ok', false, 'reason', 'bad_option'); end if;
  select client_seq into v_current_seq from public.attempt_responses where attempt_id = p_attempt_id and question_id = p_question_id;
  if found and v_current_seq >= p_client_seq then return jsonb_build_object('ok', true, 'stale', true, 'client_seq', v_current_seq); end if;
  insert into public.attempt_responses (attempt_id, question_id, selected_option, client_seq, answered_at)
  values (p_attempt_id, p_question_id, p_option, p_client_seq, now())
  on conflict (attempt_id, question_id) do update
    set selected_option = excluded.selected_option, client_seq = excluded.client_seq, answered_at = excluded.answered_at;
  insert into public.attempt_events (attempt_id, user_id, event_type, payload)
  values (p_attempt_id, v_uid, 'answer_saved', jsonb_build_object('question_id', p_question_id, 'option', p_option, 'client_seq', p_client_seq));
  return jsonb_build_object('ok', true, 'client_seq', p_client_seq, 'answered_at', now());
end;
$$;
revoke all on function private.save_answer(uuid, uuid, text, bigint) from public, anon;
grant execute on function private.save_answer(uuid, uuid, text, bigint) to authenticated, service_role;

create or replace function public.save_answer(p_attempt_id uuid, p_question_id uuid, p_option text, p_client_seq bigint)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.save_answer(p_attempt_id, p_question_id, p_option, p_client_seq); $$;
revoke all on function public.save_answer(uuid, uuid, text, bigint) from public, anon;
grant execute on function public.save_answer(uuid, uuid, text, bigint) to authenticated, service_role;

create or replace function private.set_flag(p_attempt_id uuid, p_question_id uuid, p_flagged boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_attempt public.attempts;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'unauthenticated'); end if;
  select * into v_attempt from public.attempts where id = p_attempt_id and user_id = v_uid for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  if v_attempt.status <> 'active' then return jsonb_build_object('ok', false, 'reason', 'not_active'); end if;
  if v_attempt.expires_at is not null and v_attempt.expires_at < now() then return jsonb_build_object('ok', false, 'reason', 'expired'); end if;
  if not exists (select 1 from public.attempt_items where attempt_id = p_attempt_id and question_id = p_question_id) then
    return jsonb_build_object('ok', false, 'reason', 'question_not_in_attempt');
  end if;
  update public.attempt_items set flagged = p_flagged where attempt_id = p_attempt_id and question_id = p_question_id;
  insert into public.attempt_events (attempt_id, user_id, event_type, payload)
  values (p_attempt_id, v_uid, case when p_flagged then 'flagged' else 'unflagged' end, jsonb_build_object('question_id', p_question_id));
  return jsonb_build_object('ok', true, 'flagged', p_flagged);
end;
$$;
revoke all on function private.set_flag(uuid, uuid, boolean) from public, anon;
grant execute on function private.set_flag(uuid, uuid, boolean) to authenticated, service_role;

create or replace function public.set_flag(p_attempt_id uuid, p_question_id uuid, p_flagged boolean)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.set_flag(p_attempt_id, p_question_id, p_flagged); $$;
revoke all on function public.set_flag(uuid, uuid, boolean) from public, anon;
grant execute on function public.set_flag(uuid, uuid, boolean) to authenticated, service_role;
