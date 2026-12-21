-- 0006 grants and row level security.

alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.user_subjects enable row level security;
alter table public.exam_boards enable row level security;
alter table public.exam_cycles enable row level security;
alter table public.exam_templates enable row level security;
alter table public.subject_catalogue enable row level security;
alter table public.syllabus_versions enable row level security;
alter table public.topics enable row level security;
alter table public.passages enable row level security;
alter table public.questions enable row level security;
alter table public.question_versions enable row level security;
alter table public.question_options enable row level security;
alter table public.answer_keys enable row level security;
alter table public.option_rationales enable row level security;
alter table public.question_topics enable row level security;
alter table public.content_sources enable row level security;
alter table public.rights_records enable row level security;
alter table public.content_assets enable row level security;
alter table public.review_events enable row level security;
alter table public.question_reports enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_items enable row level security;
alter table public.attempt_responses enable row level security;
alter table public.attempt_events enable row level security;
alter table public.attempt_results enable row level security;
alter table public.bookmarks enable row level security;
alter table public.revision_items enable row level security;
alter table public.topic_mastery enable row level security;
alter table public.recommendations enable row level security;

-- Private tables: no access for app roles. The server uses the secret key.
revoke all on public.answer_keys from anon, authenticated;
revoke all on public.option_rationales from anon, authenticated;
revoke all on public.rights_records from anon, authenticated;
revoke all on public.review_events from anon, authenticated;
revoke all on public.content_sources from anon, authenticated;
revoke all on public.content_assets from anon, authenticated;
revoke all on public.admin_roles from anon;

-- Append-only event log.
revoke update, delete on public.attempt_events from anon, authenticated;

-- Profiles.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid());

create policy admin_roles_select_own on public.admin_roles
  for select to authenticated using (user_id = auth.uid());

-- Chosen subjects.
create policy user_subjects_select_own on public.user_subjects
  for select to authenticated using (user_id = auth.uid());
create policy user_subjects_insert_own on public.user_subjects
  for insert to authenticated with check (user_id = auth.uid());
create policy user_subjects_delete_own on public.user_subjects
  for delete to authenticated using (user_id = auth.uid());
create policy user_subjects_update_own on public.user_subjects
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Public configuration: readable by everyone.
create policy exam_boards_read on public.exam_boards
  for select to anon, authenticated using (true);
create policy exam_cycles_read on public.exam_cycles
  for select to anon, authenticated using (true);
create policy exam_templates_read on public.exam_templates
  for select to anon, authenticated using (true);
create policy subjects_read on public.subject_catalogue
  for select to anon, authenticated using (true);
create policy syllabus_versions_read on public.syllabus_versions
  for select to anon, authenticated using (true);
create policy topics_read on public.topics
  for select to anon, authenticated using (true);

-- Samples are readable by anyone. Full published content needs an account.
create policy questions_read_sample on public.questions
  for select to anon using (is_sample and status = 'published');
create policy questions_read_published on public.questions
  for select to authenticated using (status = 'published');

create policy versions_read_sample on public.question_versions
  for select to anon using (
    is_sample and exists (
      select 1 from public.questions q
      where q.current_version_id = question_versions.id
        and q.is_sample and q.status = 'published'
    )
  );
create policy versions_read_published on public.question_versions
  for select to authenticated using (
    exists (
      select 1 from public.questions q
      where q.current_version_id = question_versions.id and q.status = 'published'
    )
  );

create policy options_read on public.question_options
  for select to anon, authenticated using (
    exists (
      select 1 from public.questions q
      where q.current_version_id = question_options.version_id and q.status = 'published'
    )
  );

create policy passages_read on public.passages
  for select to anon, authenticated using (true);

create policy question_topics_read on public.question_topics
  for select to anon, authenticated using (true);

-- Reports: a user files their own and reads their own.
create policy reports_insert_own on public.question_reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy reports_select_own on public.question_reports
  for select to authenticated using (reporter_id = auth.uid());

-- Attempts and everything attached to them.
create policy attempts_select_own on public.attempts
  for select to authenticated using (user_id = auth.uid());
create policy attempts_insert_own on public.attempts
  for insert to authenticated with check (user_id = auth.uid());
create policy attempts_update_own on public.attempts
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy items_select_own on public.attempt_items
  for select to authenticated using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_items.attempt_id and a.user_id = auth.uid()
    )
  );

create policy responses_select_own on public.attempt_responses
  for select to authenticated using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_responses.attempt_id and a.user_id = auth.uid()
    )
  );

create policy events_select_own on public.attempt_events
  for select to authenticated using (user_id = auth.uid());

create policy results_select_own on public.attempt_results
  for select to authenticated using (user_id = auth.uid());

-- Learning tables.
create policy bookmarks_all_own on public.bookmarks
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy revision_all_own on public.revision_items
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy mastery_all_own on public.topic_mastery
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy recommendations_all_own on public.recommendations
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
